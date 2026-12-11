import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ROLE_ES } from '@/lib/constants';
import { servicioCorto } from '@/lib/movimientoReciente';
import { sonarSiHayNovedad } from '@/lib/sonidoNovedad';
import { logEvent } from '@/lib/track';

// 16 nov 2026: el Inicio no enseñaba que en XPEAK pasan cosas. Aquí salen las
// últimas solicitudes y ofertas REALES de los últimos 14 días (servicio, lugar
// y hace cuánto, nunca nombre ni contacto). Sin datos no se pinta nada: nada
// inventado. Desde el 2 dic 2026 los datos vienen de movimiento_reciente_pagina, que ya
// quita lo que el plan de quien mira no ve (antes v2 mandaba todo a todos).
// 30 nov 2026: 'contacto' = cliente y profesional ya se han escrito los dos (1 dic: el
// texto dice "ya están hablando", no "contacto cerrado", que sonaba a trato hecho), y
// cada solicitud se abre para ver lo que piden (sin datos del cliente) con la
// invitación a Premium, que recibe las solicitudes de su zona por delante.
type Detalle = { actualizado?: string; fecha?: string; personas?: string; horario?: string; musica?: string; evento?: string; n?: number; quien?: string };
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

// 11 dic 2026: pasadas 48 h la fila sigue, pero ya no se llama "Nueva".
export function titulo(que: 'solicitud' | 'oferta', creado: string): string {
  if (!haceCuanto(creado)) return que === 'oferta' ? 'Oferta' : 'Solicitud';
  return `Nueva ${que}`;
}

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

const MovimientoReciente = () => {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [delMes, setDelMes] = useState(0);
  const [actual, setActual] = useState(0);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const { data } = await (supabase.rpc as any)('movimiento_reciente_pagina');
        if (vivo && Array.isArray(data)) {
          const ultimas = data.slice(0, 5) as Fila[];
          setFilas(ultimas); sonarSiHayNovedad(ultimas);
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
            ? `${titulo('oferta', f.creado)} de organizador: ${servicio}`
            : f.tipo === 'contacto'
              ? textoContacto(f)
              : `${titulo('solicitud', f.creado)} de ${servicioCorto(f.servicio)}${f.detalle?.evento ? ` para ${articulo(f.detalle.evento)} ${f.detalle.evento.toLowerCase()}` : ''}`;
          // La fila de contacto lleva los datos de la solicitud de esa clienta (1 dic 2026,
          // antes salía dos veces): también se abre.
          const clicable = f.tipo !== 'oferta';
          const contenido = (
            <>
              <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full motion-safe:[animation:ofertaParpadeo_1.3s_ease-in-out_infinite]" style={{ background: '#16a34a' }} />
              <span className="min-w-0 flex-1 truncate" title={f.detalle?.quien}>
                {texto}{f.lugar ? ` ${enLugar(f.lugar)}` : ''}
                {f.detalle?.quien && <span className="ml-2 text-xs" style={{ color: DORADO }}>({f.detalle.quien})</span>}
              </span>
              {/* 5 dic 2026: en un contacto manda la última novedad, dicha como actualización, no como oferta nueva. */}
              {f.tipo === 'contacto' && f.detalle?.actualizado && haceCuanto(f.detalle.actualizado)
                ? <span className="flex-shrink-0 text-xs" style={{ color: '#1d4ed8' }}>actualizado {haceCuanto(f.detalle.actualizado)}</span>
                : haceCuanto(f.creado) && <span className="flex-shrink-0 text-xs" style={{ color: 'rgba(10,9,8,0.6)' }}>{haceCuanto(f.creado)}</span>}
              {clicable && <span className="flex-shrink-0 text-[13px] font-bold" style={{ color: DORADO }}>Ver qué piden →</span>}
            </>
          );
          const estilo = { background: '#FBF3DD', border: '1px solid rgba(212,175,55,0.35)', color: '#0a0908' };
          return (
            <li key={`${f.tipo}-${f.creado}-${i}`} className="motion-safe:[animation:nuevoFundido_.35s_ease-out]">
              {clicable ? (
                <Link to="/dashboard?view=movimiento" onClick={() => { void logEvent('cta_click', location.pathname, 'movimiento ver_que_piden'); }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition hover:brightness-[.98] focus-visible:outline focus-visible:outline-2"
                  style={estilo} aria-label={`Ver qué piden: ${texto}`}>
                  {contenido}
                </Link>
              ) : (
                <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm" style={estilo}>{contenido}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default MovimientoReciente;
