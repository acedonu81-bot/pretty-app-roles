import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, MapPin, Users, Sparkles, Eye, Check, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { oficiosDe } from '@/lib/ventajasPlan';
import { useProfile } from '@/hooks/useProfile';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { useVerComo } from '@/hooks/useVerComo';
import { logEvent } from '@/lib/track';
import { fechaLegible, horarioLegible, servicioCorto } from '@/lib/movimientoReciente';
import { bloqueApunte, ctaDe, esNuevaHoy, filtrar, oficiosDeFilas, textoPlazas, textoSi, type Apunte, type FilaPagina, type Nivel } from '@/lib/movimientoPagina';
import { articulo, textoContacto } from './MovimientoReciente';

// Página de Movimiento reciente (2 dic 2026). Lo que el plan no ve NO llega del servidor
// (movimiento_reciente_pagina): aquí lo oculto se pinta con un relleno fijo, nunca con el dato.

const DORADO = '#8B6A00';
const VERDE = '#16a34a';
const AZUL = '#2563eb';

// Las RPC nuevas aún no están en types.ts.
const rpc = (fn: string, args?: Record<string, unknown>) =>
  (supabase.rpc as unknown as (f: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error?: unknown }>)(fn, args);

// Lo que contesta movimiento_apuntarme cuando no deja apuntarse.
const MOTIVO_APUNTE: Record<string, string> = {
  sin_plazas: 'Ya se han apuntado 3 profesionales a esta solicitud.',
  cerrada: 'Esta solicitud ya tiene suficientes respuestas.',
};
const ERROR_APUNTE = 'No se ha podido apuntarte. Inténtalo de nuevo en un momento.';

type Resumen = { solicitudes?: number; conversaciones?: number; zonas?: number };

const NOMBRE_OCULTO: Record<string, string> = { personas: 'invitados', horario: 'horario', musica: 'música', n: 'cuántos ya están hablando' };

function listaY(xs: string[]): string {
  return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`;
}

const cap = (t: string) => t.replace(/^./, c => c.toUpperCase());

// Cada dato oculto dice qué plan lo desbloquea: invitados y horario con Profesional; el resto, con Premium.
const DE_PROFESIONAL = new Set(['personas', 'horario']);
function textoCandado(oculto: string[]): string {
  const pro = oculto.filter(k => DE_PROFESIONAL.has(k)).map(k => NOMBRE_OCULTO[k]);
  const prem = oculto.filter(k => !DE_PROFESIONAL.has(k)).map(k => NOMBRE_OCULTO[k]).filter(Boolean);
  return [pro.length ? `${cap(listaY(pro))}: con Profesional.` : '', prem.length ? `${cap(listaY(prem))}: con Premium` : '']
    .filter(Boolean).join(' ');
}

function haceCuanto(iso: string): string {
  const min = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 60) return 'hace un momento';
  const h = Math.floor(min / 60);
  if (h < 24) return `hace ${h} h`;
  if (h < 48) return 'ayer';
  return `hace ${Math.floor(h / 24)} días`;
}

const enLugar = (l: string) => (/^cerca de /i.test(l) ? l.charAt(0).toLowerCase() + l.slice(1) : `en ${l}`);

function tituloDe(f: FilaPagina): string {
  const d = (f.detalle ?? {}) as { evento?: string; n?: number; fecha?: string };
  // Sin la cifra (oculta para su plan) sale la frase neutra de un solo profesional: no revela cuántos.
  if (f.tipo === 'contacto') return textoContacto({ servicio: f.servicio, detalle: { ...d, n: typeof d.n === 'number' ? d.n : 1 } });
  if (f.tipo === 'oferta') return `Oferta de organizador: ${servicioCorto(f.servicio)}`;
  return `${servicioCorto(f.servicio).replace(/^./, c => c.toUpperCase())}${d.evento ? ` para ${articulo(d.evento)} ${d.evento.toLowerCase()}` : ''}`;
}

const Relleno = ({ ancho = 90 }: { ancho?: number }) => (
  <span aria-hidden className="inline-block select-none rounded" style={{ width: ancho, height: 14, background: 'linear-gradient(90deg,#E9DFC4,#F3EBD6)', filter: 'blur(3px)' }} />
);

export function Tarjeta({ f, nivel }: { f: FilaPagina; nivel: Nivel }) {
  const d = (f.detalle ?? {}) as Record<string, string | number | undefined>;
  const oculto = new Set(f.oculto);
  const celdas: Array<[string, string | undefined, string]> = [
    ['Fecha', fechaLegible(d.fecha as string | undefined), 'fecha'],
    ['Horario', horarioLegible(d.horario as string | undefined), 'horario'],
    ['Invitados', d.personas as string | undefined, 'personas'],
    ['Evento', d.evento as string | undefined, 'evento'],
  ];
  const visibles = celdas.filter(([, v, k]) => v || oculto.has(k));
  const musica = String(d.musica ?? '').split(/,\s*(?=[A-ZÁÉÍÓÚ])/).map(s => s.trim()).filter(Boolean);
  const nombresOcultos = f.oculto.map(k => NOMBRE_OCULTO[k]).filter(Boolean);
  const nueva = esNuevaHoy(f.creado);
  // 5 dic 2026: la conversación que avanza no es una oferta nueva; se marca como actualizada.
  const actualizado = f.tipo === 'contacto' && typeof d.actualizado === 'string' && new Date(d.actualizado).getTime() > new Date(f.creado).getTime() ? d.actualizado : null;
  const hablan = typeof d.n === 'number' ? d.n : null;
  const [apunte, setApunte] = useState<Apunte | null | undefined>(f.apunte);
  const [errorApunte, setErrorApunte] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const bloque = bloqueApunte(apunte, nivel);

  const apuntarme = async () => {
    if (!apunte?.clave || enviando) return;
    setEnviando(true);
    setErrorApunte(null);
    void logEvent('cta_click', location.pathname, 'movimiento apuntarme');
    try {
      const { data, error } = await rpc('movimiento_apuntarme', { p_clave: apunte.clave, p_servicio: f.servicio });
      const r = (data ?? {}) as { ok?: boolean; motivo?: string };
      if (!error && (r.ok || r.motivo === 'ya_apuntado')) {
        setApunte({ ...apunte, puede: false, apuntado: true, clave: undefined });
        void logEvent('cta_click', location.pathname, 'movimiento apuntarme_ok');
      } else {
        setErrorApunte(MOTIVO_APUNTE[r.motivo ?? ''] ?? ERROR_APUNTE);
      }
    } catch {
      setErrorApunte(ERROR_APUNTE);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-[20px] transition hover:-translate-y-0.5"
      style={{ background: '#FFFDF7', boxShadow: '0 14px 40px rgba(10,9,8,.08), 0 0 0 1px rgba(212,175,55,.32)' }}>
      <div className="px-5 pb-4 pt-4 sm:px-6" style={{ background: 'linear-gradient(180deg,#FBF3DD 0%,#FFFDF7 100%)', borderBottom: '1px solid rgba(212,175,55,.22)' }}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[.12em]"
            style={{ color: '#15803d', background: 'rgba(22,163,74,.1)' }}>
            <span className="h-2 w-2 rounded-full motion-safe:[animation:ofertaParpadeo_1.3s_ease-in-out_infinite]" style={{ background: VERDE }} />
            {haceCuanto(f.creado)}
          </span>
          {nueva && (
            <span className="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[.1em]"
              style={{ background: '#00E85C', color: '#032310', boxShadow: '0 0 12px rgba(0,232,92,.45)' }}>Nueva hoy</span>
          )}
          {actualizado && (
            <span className="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[.1em]"
              style={{ color: '#1d4ed8', background: 'rgba(37,99,235,.08)' }}>Actualizado {haceCuanto(actualizado)}</span>
          )}
          {(bloque === 'apuntarse' || bloque === 'candado') && (
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[.1em]"
              style={{ background: '#0a0908', color: '#E9C766' }}>
              <Clock size={12} aria-hidden /> Abierta a Premium
            </span>
          )}
          {f.muestra && (
            <span className="rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[.1em]"
              style={{ background: '#E4EEF5', color: '#2f5b78', border: '1px solid #A8C5DA' }}>Muestra de hoy: entera</span>
          )}
        </div>
        <h3 className="mt-2.5 text-[20px] font-extrabold leading-tight sm:text-[22px]" style={{ color: '#0a0908' }}>{tituloDe(f)}</h3>
        {f.lugar && (
          <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold" style={{ color: '#6b6458' }}>
            <MapPin size={14} aria-hidden /> {enLugar(f.lugar).replace(/^en /, '').replace(/^./, c => c.toUpperCase())}
          </p>
        )}
      </div>

      {visibles.length > 0 && (
        <div className="mx-5 mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-2xl sm:mx-6"
          style={{ background: 'rgba(212,175,55,.22)', border: '1px solid rgba(212,175,55,.22)' }}>
          {visibles.map(([k, v, clave], i) => (
            <div key={k} className={`min-w-0 px-3.5 py-2.5${i === visibles.length - 1 && visibles.length % 2 ? ' col-span-2' : ''}`} style={{ background: '#FFFDF7' }}>
              <div className="mb-1 text-[10.5px] font-bold uppercase tracking-[.1em]" style={{ color: '#9a917f' }}>{k}</div>
              <div className="break-words text-[14px] font-semibold" style={{ color: '#0a0908' }}>
                {oculto.has(clave) ? <Relleno ancho={clave === 'horario' ? 96 : 60} /> : v}
              </div>
            </div>
          ))}
        </div>
      )}

      {(musica.length > 0 || oculto.has('musica')) && (
        <div className="mx-5 mt-3.5 sm:mx-6">
          <div className="text-[10.5px] font-bold uppercase tracking-[.1em]" style={{ color: '#9a917f' }}>Música</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {oculto.has('musica')
              ? [70, 54, 82].map(w => (
                  <span key={w} aria-hidden className="rounded-full px-3 py-1.5" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,.35)' }}><Relleno ancho={w} /></span>
                ))
              : musica.map(m => (
                  <span key={m} className="rounded-full px-3 py-1 text-[12.5px] font-semibold"
                    style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,.4)', color: '#5c4700' }}>{m}</span>
                ))}
          </div>
        </div>
      )}

      {f.tipo === 'contacto' && (
        <div className="mx-5 mt-3.5 flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-bold sm:mx-6"
          style={{ color: '#1d4ed8', background: 'rgba(37,99,235,.08)', border: '1px solid rgba(37,99,235,.2)' }}>
          <Users size={15} aria-hidden style={{ color: AZUL }} />
          {oculto.has('n') || hablan === null
            ? <>{oculto.has('n') && <Relleno ancho={24} />} profesionales ya están hablando con este cliente</>
            : `${hablan} ${hablan === 1 ? 'profesional ya está hablando' : 'profesionales ya están hablando'} con este cliente`}
        </div>
      )}

      {nombresOcultos.length > 0 ? (
        <p className={`mx-5 mt-3.5 flex items-center gap-1.5 text-[12.5px] sm:mx-6${bloque ? '' : ' mb-4'}`} style={{ color: '#7a7264' }}>
          <Lock size={13} aria-hidden style={{ color: DORADO }} />
          {textoCandado(f.oculto)}
        </p>
      ) : !bloque && <div className="h-4" />}

      {bloque === 'apuntarse' && (
        <div className="mx-5 mb-5 mt-4 rounded-2xl p-4 sm:mx-6" style={{ background: '#0a0908', color: '#FFFDF7' }}>
          <p className="text-[15px] font-extrabold" style={{ color: '#E9C766' }}>{textoSi(apunte?.si ?? 0)}</p>
          <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'rgba(255,253,247,.82)' }}>
            El cliente aún tiene sitio para más opciones. Como eres Premium y estás en su zona, puedes apuntarte: te llega a Solicitudes y, cuando digas que puedes con tu precio, el cliente lo recibe.
          </p>
          {errorApunte ? (
            <p role="alert" className="mt-3 rounded-[11px] px-3 py-2.5 text-[13px] font-semibold" style={{ background: 'rgba(255,253,247,.1)', color: '#FFFDF7' }}>{errorApunte}</p>
          ) : (
            <>
              <button type="button" onClick={apuntarme} disabled={enviando}
                className="mt-3 block w-full rounded-[11px] px-4 py-3 text-center text-sm font-extrabold transition hover:brightness-105 disabled:opacity-70"
                style={{ background: 'linear-gradient(135deg,#E9C766,#C9A227)', color: '#0a0908' }}>
                {enviando ? 'Apuntándote…' : 'Me apunto'}
              </button>
              <p className="mt-2 text-center text-[12px]" style={{ color: 'rgba(255,253,247,.6)' }}>{textoPlazas(apunte?.plazas ?? 0)}</p>
            </>
          )}
        </div>
      )}

      {bloque === 'apuntado' && (
        <div className="mx-5 mb-5 mt-4 rounded-2xl p-4 sm:mx-6" style={{ background: 'rgba(22,163,74,.08)', border: '1px solid rgba(22,163,74,.3)' }}>
          <p className="inline-flex items-center gap-2 text-[15px] font-extrabold" style={{ color: '#14532d' }}><Check size={16} aria-hidden /> Te has apuntado</p>
          <p className="mt-1 text-[13px] leading-relaxed" style={{ color: '#14532d' }}>
            La tienes en Solicitudes. Dile que puedes con tu precio desde y el cliente lo recibirá junto a los demás.
          </p>
          <Link to="/dashboard?view=flashbooking&tab=solicitudes"
            className="mt-3 block w-full rounded-[11px] px-4 py-3 text-center text-sm font-extrabold"
            style={{ background: '#0a0908', color: '#E9C766' }}>
            Ver en Solicitudes
          </Link>
        </div>
      )}

      {bloque === 'candado' && (
        <div className="mx-5 mb-5 mt-4 rounded-2xl p-4 sm:mx-6" style={{ background: '#FBF3DD', border: '1px solid rgba(212,175,55,.45)' }}>
          <p className="text-[15px] font-extrabold" style={{ color: '#0a0908' }}>Esta solicitud tiene pocas respuestas</p>
          <p className="mt-1 flex items-start gap-1.5 text-[13px] leading-relaxed" style={{ color: '#6b6458' }}>
            <Lock size={13} aria-hidden className="mt-0.5 shrink-0" style={{ color: DORADO }} />
            Con Premium podrías apuntarte a esta solicitud y a las de tu zona que tengan pocas respuestas.
          </p>
          <Link to="/dashboard?view=subscription"
            onClick={() => { void logEvent('cta_click', location.pathname, `movimiento apuntarme_premium_cta ${nivel}`); }}
            className="mt-3 block w-full rounded-[11px] px-4 py-3 text-center text-sm font-extrabold transition hover:brightness-105"
            style={{ background: 'linear-gradient(135deg,#E9C766,#C9A227)', color: '#0a0908' }}>
            Sube a Premium · 14,99 €
          </Link>
        </div>
      )}
    </article>
  );
}

function BloquePlan({ nivel, necesitaPlan }: { nivel: Nivel; necesitaPlan: boolean }) {
  const cta = ctaDe(nivel, necesitaPlan);
  const profesional = nivel === 'base' && necesitaPlan;
  if (!cta) {
    return (
      <div className="rounded-[20px] p-5" style={{ background: 'rgba(22,163,74,.08)', border: '1px solid rgba(22,163,74,.3)' }}>
        <div className="mb-1 flex items-center gap-2 text-[15px] font-extrabold" style={{ color: '#14532d' }}>
          <Sparkles size={16} aria-hidden /> Eres Premium
        </div>
        <p className="text-[13.5px] leading-relaxed" style={{ color: '#14532d' }}>Ves cada solicitud entera y tienes prioridad en las solicitudes de tu zona. Si una solicitud de tu zona tiene pocas respuestas, puedes apuntarte.</p>
      </div>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-[20px] p-5 sm:p-6" style={{ background: '#0a0908', color: '#FFFDF7' }}>
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(212,175,55,.38), transparent 70%)' }} />
      <div className="relative">
        <span className="mb-2 inline-block rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[.12em]"
          style={profesional ? { background: '#E4EEF5', color: '#2f5b78' } : { background: 'rgba(212,175,55,.18)', color: '#E9C766' }}>
          {profesional ? 'Plan Profesional' : 'Plan Premium'}
        </span>
        <div className="mb-1.5 text-[20px] font-extrabold leading-tight" style={{ fontFamily: 'Syne, sans-serif', color: '#E9C766' }}>{cta.titulo}</div>
        <p className="mb-4 text-[13.5px] leading-relaxed" style={{ color: 'rgba(255,253,247,.82)' }}>{cta.texto}</p>
        <Link to="/dashboard?view=subscription" onClick={() => { void logEvent('cta_click', location.pathname, `movimiento plan_cta ${nivel}`); }}
          className="block w-full rounded-[11px] px-4 py-3 text-center text-sm font-extrabold transition hover:brightness-105"
          style={{ background: 'linear-gradient(135deg,#E9C766,#C9A227)', color: '#0a0908' }}>
          {cta.boton}
        </Link>
      </div>
    </div>
  );
}

const Chip = ({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" onClick={onClick} aria-pressed={activo}
    className="rounded-full px-3.5 py-1.5 text-[13px] font-bold transition focus-visible:outline focus-visible:outline-2"
    style={activo
      ? { background: '#0a0908', color: '#E9C766' }
      : { background: '#FFFDF7', color: '#5c4700', border: '1px solid rgba(212,175,55,.45)' }}>
    {children}
  </button>
);

export default function MovimientoView() {
  const { zone, role, roles } = useProfile() as { zone?: string | null; role?: string | null; roles?: string[] | null };
  const mios = oficiosDe([role, ...(roles ?? [])]);
  const necesitaPlan = mios.necesitaPlan || !mios.profesional;
  // null mientras no se sabe: no se pinta el bloque del plan (a un Premium no se le ofrece Profesional).
  const [nivel, setNivel] = useState<Nivel | null>(null);
  const [filas, setFilas] = useState<FilaPagina[] | null>(null);
  const [resumen, setResumen] = useState<Resumen>({});
  const [ambito, setAmbito] = useState<'cerca' | 'todo'>('todo');
  const [oficio, setOficio] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  // Solo admin: si está simulando otro nivel (Panel admin > Ver como), un aviso fijo lo recuerda.
  const { isAdmin } = useIsAdmin();
  const { nivel: simulado, cambiar: cambiarSimulado } = useVerComo(isAdmin);

  // Al día sin recargar (3 dic 2026): al volver a la pestaña y cada 2 minutos
  // con ella delante. Antes solo cargaba al abrirla y un cliente que empezaba a
  // hablar con otro DJ no subía el "ya están hablando" hasta recargar a mano.
  // La visita a la página se cuenta solo en la primera carga.
  const autoRef = useRef(false);
  useEffect(() => {
    const refrescar = () => {
      if (document.visibilityState !== 'visible') return;
      autoRef.current = true;
      setRecarga(n => n + 1);
    };
    const id = window.setInterval(refrescar, 120_000);
    document.addEventListener('visibilitychange', refrescar);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', refrescar); };
  }, []);

  useEffect(() => {
    let vivo = true;
    const automatica = autoRef.current;
    autoRef.current = false;
    (async () => {
      let n: Nivel = 'base';
      try {
        const { data } = await rpc('movimiento_nivel');
        if (data === 'premium' || data === 'profesional') n = data;
      } catch { /* cerrado por defecto: base */ }
      if (vivo) setNivel(n);
      try {
        const { data } = await rpc('movimiento_reciente_pagina');
        if (vivo) setFilas(Array.isArray(data) ? (data as FilaPagina[]).map(f => ({ ...f, oculto: f.oculto ?? [], muestra: !!f.muestra })) : []);
      } catch { if (vivo) setFilas([]); }
      try {
        const { data } = await rpc('movimiento_resumen');
        if (vivo && data && typeof data === 'object') setResumen(data as Resumen);
      } catch { /* sin cifras no se pintan */ }
      if (vivo && !automatica) { void logEvent('cta_click', location.pathname, `movimiento pagina_vista ${n}`); }
    })();
    return () => { vivo = false; };
  }, [recarga]);

  const lista = useMemo(() => filtrar(filas ?? [], { ambito, ciudad: zone ?? null, oficio }), [filas, ambito, zone, oficio]);
  const oficios = useMemo(() => oficiosDeFilas(filas ?? []), [filas]);
  const cifras = ([
    [resumen.solicitudes, 'solicitudes', 'solicitud'],
    [resumen.conversaciones, 'clientes ya hablando', 'cliente ya hablando'],
    [resumen.zonas, 'zonas', 'zona'],
  ] as const).filter(([v]) => typeof v === 'number' && v > 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-1 pb-10 sm:px-2">
      {simulado && (
        <div role="status" className="sticky top-0 z-20 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold"
          style={{ background: '#1d4ed8', color: '#fff', boxShadow: '0 8px 24px rgba(29,78,216,.3)' }}>
          <span className="inline-flex items-center gap-2"><Eye size={15} aria-hidden /> Estás viendo como: {simulado === 'base' ? 'Nivel base' : 'Profesional'}</span>
          <button type="button" className="rounded-lg bg-white px-3 py-1 text-[12.5px] font-extrabold" style={{ color: '#1d4ed8' }}
            onClick={async () => { if (await cambiarSimulado('premium')) { setFilas(null); setRecarga(n => n + 1); } }}>
            Volver a Premium
          </button>
        </div>
      )}
      <header className="relative mb-6 overflow-hidden rounded-[24px] px-6 py-7 sm:px-8 sm:py-9"
        style={{ background: 'linear-gradient(135deg,#FFFDF7 0%,#FBF3DD 60%,#F5E6BC 100%)', boxShadow: '0 0 0 1px rgba(212,175,55,.35), 0 20px 60px rgba(10,9,8,.06)' }}>
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(37,99,235,.10), transparent 65%)' }} />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(22,163,74,.10), transparent 65%)' }} />
        <span className="relative inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[.14em]"
          style={{ color: '#15803d', background: 'rgba(22,163,74,.12)' }}>
          <span className="h-2.5 w-2.5 rounded-full motion-safe:[animation:ofertaParpadeo_1.3s_ease-in-out_infinite]" style={{ background: VERDE }} />
          En vivo
        </span>
        <h1 className="relative mt-3 text-[30px] font-extrabold leading-[1.05] sm:text-[40px]" style={{ fontFamily: 'Syne, sans-serif', color: '#0a0908' }}>
          Lo que piden los clientes
        </h1>
        <p className="relative mt-2 max-w-xl text-[15px]" style={{ color: '#6b6458' }}>
          Solicitudes reales de los últimos 30 días en XPEAK. Sin datos de nadie: solo lo que piden.
        </p>
        {cifras.length > 0 && (
          <div className="relative mt-5 flex flex-wrap gap-2.5">
            {cifras.map(([v, plural, singular]) => (
              <div key={plural} className="rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5" style={{ background: 'rgba(255,253,247,.85)', border: '1px solid rgba(212,175,55,.35)' }}>
                <span className="text-[18px] font-extrabold sm:text-[22px]" style={{ fontFamily: 'Syne, sans-serif', color: '#0a0908' }}>{v}</span>
                <span className="ml-1.5 text-[13px] font-semibold" style={{ color: DORADO }}>{v === 1 ? singular : plural}</span>
              </div>
            ))}
          </div>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Chip activo={ambito === 'todo'} onClick={() => setAmbito('todo')}>Toda España</Chip>
            {zone && <Chip activo={ambito === 'cerca'} onClick={() => setAmbito('cerca')}>Cerca de mí</Chip>}
            {oficios.length > 1 && <span aria-hidden className="mx-1 h-5 w-px" style={{ background: 'rgba(212,175,55,.5)' }} />}
            {oficios.length > 1 && oficios.map(o => (
              <Chip key={o} activo={oficio === o} onClick={() => setOficio(oficio === o ? null : o)}>{servicioCorto(o).replace(/^./, c => c.toUpperCase())}</Chip>
            ))}
          </div>

          {filas === null ? (
            <div className="space-y-4" aria-busy>
              {[0, 1, 2].map(i => <div key={i} className="h-48 animate-pulse rounded-[20px]" style={{ background: '#F4ECDD' }} />)}
            </div>
          ) : lista.length === 0 ? (
            <div className="rounded-[20px] px-6 py-10 text-center" style={{ background: '#FFFDF7', border: '1px dashed rgba(212,175,55,.5)' }}>
              <p className="text-[17px] font-extrabold" style={{ color: '#0a0908' }}>Ahora mismo no hay solicitudes nuevas</p>
              <p className="mt-1 text-sm" style={{ color: '#6b6458' }}>
                {filas.length > 0 ? 'Prueba con Toda España o quita el filtro de oficio.' : 'Cuando un cliente pida algo, aparecerá aquí.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {lista.map((f, i) => (
                <div key={`${f.tipo}-${f.creado}-${i}`} className="space-y-4">
                  <Tarjeta f={f} nivel={nivel ?? 'base'} />
                  {/* En móvil el bloque del plan va tras la primera tarjeta: al final no lo vería nadie. */}
                  {i === 0 && nivel && <div className="lg:hidden"><BloquePlan nivel={nivel} necesitaPlan={necesitaPlan} /></div>}
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          {nivel && <div className={lista.length ? 'hidden lg:block' : ''}><BloquePlan nivel={nivel} necesitaPlan={necesitaPlan} /></div>}
          <p className="px-1 text-[12.5px] leading-relaxed" style={{ color: '#7a7264' }}>
            Las solicitudes se reparten por cercanía al evento (hasta unos 150 km) y por estilo, y los datos del cliente solo los ven los profesionales a los que les llega. Las que son para ti te llegan con aviso a Solicitudes.
          </p>
        </aside>
      </div>
    </div>
  );
}
