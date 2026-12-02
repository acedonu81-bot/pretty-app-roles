import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ROLE_ES } from '@/lib/constants';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { fechaLegible, horarioLegible, servicioCorto } from '@/lib/movimientoReciente';
import { sonarSiHayNovedad } from '@/lib/sonidoNovedad';
import { logEvent } from '@/lib/track';

// 16 nov 2026: el Inicio no enseñaba que en XPEAK pasan cosas. Aquí salen las
// últimas solicitudes y ofertas REALES de los últimos 14 días (servicio, lugar
// y hace cuánto, nunca nombre ni contacto). Sin datos no se pinta nada: nada
// inventado. Los datos vienen de la función actividad_reciente_panel_v2.
// 30 nov 2026: 'contacto' = cliente y profesional ya se han escrito los dos (1 dic: el
// texto dice "ya están hablando", no "contacto cerrado", que sonaba a trato hecho), y
// cada solicitud se abre para ver lo que piden (sin datos del cliente) con la
// invitación a Premium, que recibe las solicitudes de su zona por delante.
type Detalle = { fecha?: string; personas?: string; horario?: string; musica?: string; evento?: string; n?: number; quien?: string };
type Fila = { tipo: 'solicitud' | 'oferta' | 'contacto'; servicio: string | null; lugar: string | null; creado: string; detalle: Detalle | null };

// El servidor devuelve la ciudad solo si es grande ("Madrid") o "Cerca de Castellón
// de la Plana" si es un pueblo, para no identificar a nadie. Con "Cerca de" no va "en".
const enLugar = (lugar: string): string => (/^cerca de /i.test(lugar) ? lugar.charAt(0).toLowerCase() + lugar.slice(1) : `en ${lugar}`);

// 19 nov 2026: pasados dos días el "hace 3 días" resta (parece que no pasa
// nada), así que no se pone tiempo. La fila sigue saliendo, solo sin la hora.
function haceCuanto(iso: string): string {
  const min = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 60) return 'hace un momento';
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  if (h < 48) return 'ayer';
  return '';
}

const DORADO = '#8B6A00';

// 1 dic 2026: una fila por cliente. "Un cliente habla con 3 DJ para un cumpleaños
// (diciembre)" en vez de tres filas iguales de "Cliente y DJ ya están hablando".
export function textoContacto(f: { servicio: string | null; detalle: { n?: number; evento?: string; fecha?: string } | null }): string {
  const n = f.detalle?.n ?? 1;
  const serv = servicioCorto(f.servicio);
  const ev = f.detalle?.evento ? ` para ${articulo(f.detalle.evento)} ${f.detalle.evento.toLowerCase()}` : '';
  const mes = f.detalle?.fecha ? ` (${f.detalle.fecha.replace(/ de \d{4}$/, '')})` : '';
  return n > 1 ? `Un cliente habla con ${n} ${serv === 'DJ' ? 'DJ' : 'profesionales'}${ev}${mes}` : `Cliente y ${serv} ya están hablando${ev}${mes}`;
}

// "una boda", "una comunión", "una fiesta" pero "un cumpleaños", "un bautizo",
// "un evento". Antes se decidía por la vocal inicial y salía "una cumpleaños".
export function articulo(evento: string): 'un' | 'una' {
  const e = evento.trim().toLowerCase().split(/\s+/)[0] ?? '';
  return /(a|ión|ion|ad)$/.test(e) && e !== 'día' && e !== 'dia' ? 'una' : 'un';
}

function TarjetaSolicitud({ fila, onClose }: { fila: Fila; onClose: () => void }) {
  const d = fila.detalle ?? {};
  const servicio = servicioCorto(fila.servicio);
  const titulo = `${servicio}${d.evento ? ` para ${articulo(d.evento)} ${d.evento.toLowerCase()}` : ''}`;
  const celdas = [
    ['Fecha', fechaLegible(d.fecha)],
    ['Horario', horarioLegible(d.horario)],
    ['Invitados', d.personas],
    ['Evento', d.evento],
  ].filter((c): c is [string, string] => !!c[1]);
  const musica = (d.musica ?? '').split(/,\s*(?=[A-ZÁÉÍÓÚ])/).map(s => s.trim()).filter(Boolean);
  const hace = haceCuanto(fila.creado);

  return (
    <Dialog open onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="w-[calc(100%-24px)] max-w-[520px] max-h-[calc(100dvh-24px)] gap-0 overflow-y-auto overscroll-contain rounded-[22px] border-0 p-0"
        style={{ background: '#FFFDF7', boxShadow: '0 30px 80px rgba(10,9,8,.35), 0 0 0 1px rgba(212,175,55,.35)' }}>
        <div className="px-5 pb-4 pt-5 pr-14 sm:px-7 sm:pb-5 sm:pt-6 sm:pr-14" style={{ borderBottom: '1px solid rgba(212,175,55,.25)', background: 'linear-gradient(180deg,#FBF3DD 0%,#FFFDF7 100%)' }}>
          <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[.14em]" style={{ color: DORADO }}>
            <span className="h-2 w-2 rounded-full" style={{ background: '#16a34a' }} />
            Movimiento en XPEAK{hace ? ` · ${hace}` : ''}
          </span>
          <DialogTitle className="mt-2 text-[21px] font-extrabold leading-tight sm:mt-2.5 sm:text-[26px]" style={{ color: '#0a0908' }}>
            {titulo}{fila.lugar ? <><br />{enLugar(fila.lugar)}</> : null}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm" style={{ color: '#6b6458' }}>
            Una solicitud reciente de la plataforma, tal cual la escribió el cliente.
          </DialogDescription>
        </div>

        {celdas.length > 0 && (
          <div className="mx-5 mt-4 grid grid-cols-2 sm:mx-7 sm:mt-5 gap-px overflow-hidden rounded-2xl"
            style={{ background: 'rgba(212,175,55,.22)', border: '1px solid rgba(212,175,55,.22)' }}>
            {celdas.map(([k, v]) => (
              <div key={k} className="min-w-0 px-3 py-2.5 sm:px-4 sm:py-3" style={{ background: '#FFFDF7' }}>
                <div className="mb-1 text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: '#9a917f' }}>{k}</div>
                <div className="break-words text-[14px] font-semibold sm:text-[15px]" style={{ color: '#0a0908' }}>{v}</div>
              </div>
            ))}
          </div>
        )}

        {musica.length > 0 && (
          <div className="mx-5 mt-4 sm:mx-7">
            <div className="text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: '#9a917f' }}>Música</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {musica.map(m => (
                <span key={m} className="rounded-full px-2.5 py-1 text-[12.5px] sm:px-3 sm:text-[13px] font-semibold"
                  style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,.4)', color: '#5c4700' }}>{m}</span>
              ))}
            </div>
          </div>
        )}

        <p className="mx-5 mt-4 flex sm:mx-7 items-start gap-2 text-[12.5px] leading-relaxed" style={{ color: '#7a7264' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={DORADO} strokeWidth="2" className="mt-0.5 flex-shrink-0" aria-hidden>
            <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          {/* 2 dic 2026: un DJ de Madrid creyó que la boda de Castellón era suya y que le ocultaban
              el contacto. El texto explica el reparto (repartoCercania.ts: 150 km y estilo) y dónde
              están las suyas. Neutro: a quien sí está cerca puede haberle llegado. */}
          Las solicitudes se reparten por cercanía al evento (hasta unos 150 km) y por estilo, y los datos del cliente solo los ven los profesionales a los que les llega. Las que son para ti te llegan con aviso a Solicitudes.
        </p>

        <div className="relative mx-3 mb-3 mt-4 overflow-hidden rounded-2xl px-5 py-4 sm:mx-5 sm:mb-5 sm:mt-5 sm:px-6 sm:py-5" style={{ background: '#0a0908', color: '#FFFDF7' }}>
          <div aria-hidden className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(212,175,55,.35), transparent 70%)' }} />
          <div className="relative">
            <div className="mb-1.5 text-[19px] font-extrabold" style={{ fontFamily: 'Syne, sans-serif', color: '#E9C766' }}>Mira lo que piden de verdad</div>
            <p className="mb-3.5 max-w-[400px] text-[13.5px] leading-relaxed" style={{ color: 'rgba(255,253,247,.8)' }}>
              Con Premium ves la solicitud entera y tienes prioridad en las solicitudes de tu zona.
            </p>
            <Link to="/dashboard?view=subscription" onClick={() => { void logEvent('cta_click', location.pathname, 'movimiento premium_cta'); onClose(); }}
              className="block w-full rounded-[10px] px-[18px] py-[11px] text-center text-sm font-extrabold sm:inline-block sm:w-auto"
              style={{ background: 'linear-gradient(135deg,#E9C766,#C9A227)', color: '#0a0908' }}>
              Hazte Premium · 14,99 €
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const MovimientoReciente = () => {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [abierta, setAbierta] = useState<Fila | null>(null);
  const [delMes, setDelMes] = useState(0);
  const [actual, setActual] = useState(0);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const { data } = await (supabase.rpc as any)('actividad_reciente_panel_v2');
        if (vivo && Array.isArray(data)) {
          setFilas(data as Fila[]); sonarSiHayNovedad(data as Fila[]);
          // Sin esto no hay línea base para decidir lo del detalle solo Premium (ficha XDS 30 nov).
          if (data.length) void logEvent('cta_click', location.pathname, 'movimiento vista');
        }
      } catch { /* sin datos no se muestra */ }
      try {
        const { data } = await (supabase.rpc as any)('actividad_reciente_resumen');
        if (vivo && typeof data === 'number') setDelMes(data);
      } catch { /* sin cifra no se muestra */ }
    })();
    return () => { vivo = false; };
  }, []);

  // 2 dic 2026: en el Inicio, una sola fila que rota entre las últimas; el resto, en la
  // página Movimiento (?view=movimiento). Con "reducir movimiento" no rota.
  useEffect(() => {
    if (filas.length < 2) return;
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setActual(i => (i + 1) % filas.length), 5000);
    return () => window.clearInterval(t);
  }, [filas.length]);

  if (!filas.length) return null;
  const visibles = [filas[actual % filas.length]];

  return (
    <section className="mb-6" aria-label="Movimiento reciente en XPEAK">
      <div className="flex items-baseline justify-between gap-3">
      <h2 className="mb-2 text-xs font-bold tracking-widest uppercase" style={{ color: DORADO }}>
        Movimiento reciente
        {delMes >= 3 && (
          <span className="ml-2 font-semibold normal-case tracking-normal" style={{ color: 'rgba(10,9,8,0.6)' }}>
            · {delMes} solicitudes de clientes en el último mes
          </span>
        )}
      </h2>
      <Link to="/dashboard?view=movimiento" onClick={() => { void logEvent('cta_click', location.pathname, 'movimiento ver_todo'); }}
        className="mb-2 inline-flex flex-shrink-0 items-center text-[13px] font-bold hover:underline" style={{ color: DORADO }}>
        Ver todo →
      </Link>
      </div>
      <ul className="flex flex-col gap-1.5">
        {visibles.map((f, i) => {
          const servicio = f.servicio ? (ROLE_ES as Record<string, string>)[f.servicio] ?? f.servicio : 'un profesional';
          const texto = f.tipo === 'oferta'
            ? `Nueva oferta de organizador: ${servicio}`
            : f.tipo === 'contacto'
              ? textoContacto(f)
              : `Nueva solicitud de ${servicioCorto(f.servicio)}${f.detalle?.evento ? ` para ${articulo(f.detalle.evento)} ${f.detalle.evento.toLowerCase()}` : ''}`;
          // La fila de contacto lleva los datos de la solicitud de esa clienta (1 dic 2026,
          // antes salía dos veces): también se abre.
          const d = f.detalle;
          const clicable = (f.tipo === 'solicitud' && !!d) || (f.tipo === 'contacto' && !!(d?.personas || d?.horario || d?.musica));
          const contenido = (
            <>
              <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full motion-safe:[animation:ofertaParpadeo_1.3s_ease-in-out_infinite]" style={{ background: '#16a34a' }} />
              <span className="min-w-0 flex-1 truncate" title={f.detalle?.quien}>
                {texto}{f.lugar ? ` ${enLugar(f.lugar)}` : ''}
                {f.detalle?.quien && <span className="ml-2 text-xs" style={{ color: DORADO }}>({f.detalle.quien})</span>}
              </span>
              {haceCuanto(f.creado) && <span className="flex-shrink-0 text-xs" style={{ color: 'rgba(10,9,8,0.6)' }}>{haceCuanto(f.creado)}</span>}
              {clicable && <span className="flex-shrink-0 text-[13px] font-bold" style={{ color: DORADO }}>Ver qué piden →</span>}
            </>
          );
          const estilo = { background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.35)', color: '#0a0908' };
          return (
            <li key={`${f.tipo}-${f.creado}-${i}`} className="motion-safe:[animation:nuevoFundido_.35s_ease-out]">
              {clicable ? (
                <button type="button" onClick={() => { void logEvent('cta_click', location.pathname, 'movimiento ver_que_piden'); setAbierta(f); }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition hover:brightness-[.98] focus-visible:outline focus-visible:outline-2"
                  style={estilo}>
                  {contenido}
                </button>
              ) : (
                <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm" style={estilo}>{contenido}</div>
              )}
            </li>
          );
        })}
      </ul>
      {abierta && <TarjetaSolicitud fila={abierta} onClose={() => setAbierta(null)} />}
    </section>
  );
};

export default MovimientoReciente;
