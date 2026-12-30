import { useEffect, useState, type CSSProperties } from 'react';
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

// 23 dic 2026 (Daniel): la solicitud u oferta más reciente va la primera, con la etiqueta
// NUEVA, y se queda 5 s más que las demás. 30 dic 2026: dura un día (antes 48 h) y el banner
// va en verde salvia, sin aro ni amarillo ni rosa; pasado el día, azul como el resto.
const esDeHoy = (iso: string): boolean => Date.now() - new Date(iso).getTime() < 24 * 3_600_000;
const CADA_MS = 5000;
const NUEVA_MS = 10_000;

export function ordenarFilas<T extends { tipo: string; creado: string }>(todas: T[]): { filas: T[]; hayNueva: boolean } {
  const nueva = todas.find(f => f.tipo !== 'contacto' && esDeHoy(f.creado));
  if (!nueva) return { filas: todas.slice(0, 5), hayNueva: false };
  return { filas: [nueva, ...todas.filter(f => f !== nueva)].slice(0, 5), hayNueva: true };
}

const DORADO = '#8B6A00';

// 11 dic 2026: la fila plana pasa a banner azul (subrayado, círculo a mano y Xpeaky).
const MUSICA = ['dj', 'grupo-musical', 'disco-movil'];

/** Lo que dice Xpeaky en el bocadillo según lo que pidan. */
export function fraseXpeaky(f: { tipo: string; servicio: string | null; creado: string; detalle: { evento?: string } | null }): string {
  if (f.tipo === 'contacto') return '¡Ya están hablando!';
  if (!haceCuanto(f.creado)) return 'Mira lo que andan pidiendo.';
  if (f.tipo === 'oferta') return esDeHoy(f.creado) ? '¡Hay oferta nueva!' : 'Mira esta oferta.';
  const s = (f.servicio ?? '').toLowerCase();
  if (s === 'mago') return '¡Se busca magia! ¿Quién saca el as?';
  if (s === 'animador') return '¡Hace falta alguien que anime esto!';
  const e = (f.detalle?.evento ?? '').toLowerCase();
  const musica = MUSICA.includes(s);
  if (e.includes('cumple')) return musica ? '¡Que alguien cumple años y quiere bailar!' : '¡Que alguien cumple años!';
  if (e.includes('boda')) return musica ? '¡Que se casan! ¿Quién pone la música?' : '¡Que se casan!';
  if (e.includes('comuni')) return '¡Hay comunión a la vista!';
  if (e.includes('en casa')) return '¡Fiesta en casa! ¿Quién se apunta?';
  return '¡Eh, mira! Un cliente buscando.';
}

/** "Alguien en Madrid busca"; pasadas 48 h, "pidió": no se da por abierta una solicitud vieja. */
export function quienBusca(lugar: string | null, creado: string): string {
  return `Alguien${lugar ? ` ${enLugar(lugar)}` : ''} ${haceCuanto(creado) ? 'busca' : 'pidió'}`;
}

// Safari e iPhone necesitan el vídeo HEVC para respetar la transparencia.
function esWebKit(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
  return ios || /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(ua);
}

const reducirMovimiento = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Xpeaky = ({ frase, rota, turno }: { frase: string; rota: boolean; turno: number }) => {
  const [enMarcha, setEnMarcha] = useState(false);
  return (
    <div className="mov-x" aria-hidden="true">
      <div key={`${turno}-${frase}`} className={`mov-globo${rota ? ' mov-cambia' : ''}`}>{frase}</div>
      <div className="mov-muneco">
        <img src="/xpeaky/xpeaky.png" alt="" width={120} height={120} style={{ opacity: enMarcha ? 0 : 1 }} />
        {!reducirMovimiento() && (
          <video src={esWebKit() ? '/xpeaky/xpeaky-saludo-hevc.mov' : '/xpeaky/xpeaky-saludo.webm'}
            autoPlay muted loop playsInline onPlaying={() => setEnMarcha(true)} style={{ opacity: enMarcha ? 1 : 0 }} />
        )}
      </div>
    </div>
  );
};

const Aro = ({ texto }: { texto: string }) => (
  <span className="mov-aro">
    {texto}
    <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M178 12C140-2 40 0 12 18-8 36 30 57 108 56c70-1 100-18 84-36C182 8 130 3 70 7" />
    </svg>
  </span>
);

const CSS = `
.mov-banner{position:relative;display:flex;align-items:center;gap:16px;background:#024aee;color:#fff;border-radius:20px;padding:14px 16px 14px 26px;min-height:148px;overflow:hidden}
.mov-banner{transition:background-color .9s ease,box-shadow .9s ease}
.mov-nueva{display:flex;align-items:center;gap:7px;margin-bottom:2px;color:#35573F;font-size:11px;font-weight:700;letter-spacing:.2em;line-height:1.4}
.mov-nueva i{width:6px;height:6px;border-radius:50%;background:#5E8069}
.mov-lista{flex:1;min-width:0}
.mov-fila{display:block;color:inherit;border-radius:10px}
.mov-fila:focus-visible{outline:3px solid #FFD84D;outline-offset:3px}
.mov-titular{display:block;font:800 22px/1.65 'Syne',sans-serif}
.mov-marca{background:linear-gradient(#FFD84D,#FFD84D) no-repeat 0 50%/100% 100%;color:#0a0908;padding:0 8px;-webkit-box-decoration-break:clone;box-decoration-break:clone;animation:movMarca .6s ease-out}
.mov-aro{position:relative;display:inline-block;font:italic 400 33px/1 'Instrument Serif',serif;color:#FFD84D;padding:2px 13px;margin:0 2px;white-space:nowrap}
.mov-aro svg{position:absolute;left:-4px;top:-4px;width:calc(100% + 8px);height:calc(100% + 8px);overflow:visible}
.mov-aro path{fill:none;stroke:#FF6FA5;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:700;animation:movTraza .9s .35s ease-out backwards}
.mov-pie{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin-top:8px;font-size:13px;font-weight:600}
.mov-boton{background:#fff;color:#024aee;border-radius:999px;padding:7px 17px;font-size:14px;font-weight:800}
.mov-punto{display:inline-block;width:10px;height:10px;border-radius:50%;background:#22c55e;margin-right:8px}
.mov-quien{color:#FFD84D}
.mov-banner-nueva{background:#D9E2D3;color:#1C2B22;box-shadow:inset 0 0 0 1px #B9C9B4,0 14px 34px -20px rgba(60,45,15,.55)}
.mov-banner-nueva .mov-fila:focus-visible{outline-color:#1F3A2B}
.mov-banner-nueva .mov-titular{font-weight:700}
.mov-banner-nueva .mov-marca{background:linear-gradient(#5E8069,#5E8069) no-repeat 0 92%/100% 2px;color:inherit;padding:0 1px;animation-name:movLinea}
.mov-banner-nueva .mov-aro,.mov-banner-nueva .mov-quien{color:#35573F}
.mov-banner-nueva .mov-aro path{stroke:#5E8069;stroke-width:1.6}
.mov-banner-nueva .mov-boton{background:#1F3A2B;color:#F3F7F0;font-weight:700}
.mov-banner-nueva .mov-pie{font-weight:500}
.mov-banner-nueva .mov-globo{background:#FAFCF7;color:#1C2B22}
.mov-banner-nueva .mov-globo::after{border-left-color:#FAFCF7}
.mov-x{display:flex;flex:none;align-items:center;gap:10px}
.mov-globo{position:relative;display:flex;align-items:center;justify-content:center;width:210px;min-height:62px;padding:9px 14px;background:#fff;color:#0a0908;border-radius:18px;text-align:center;font:700 22px/1.1 'Caveat',cursive;animation:movGlobo .6s ease-out}
.mov-globo.mov-cambia{animation:movGloboEntra .7s ease-in-out both,movGloboSale .7s ease-in-out calc(var(--mov-dura,5s) - .7s) forwards}
.mov-pasa{animation:movEntra .7s ease-in-out both,movSale .7s ease-in-out calc(var(--mov-dura,5s) - .7s) forwards}
.mov-globo::after{content:"";position:absolute;right:-10px;top:50%;margin-top:-10px;border:10px solid transparent;border-right:0;border-left-color:#fff}
.mov-muneco{position:relative;width:120px;height:120px}
.mov-muneco img,.mov-muneco video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
@keyframes movMarca{from{background-size:0 100%}}
@keyframes movLinea{from{background-size:0 2px}}
@keyframes movTraza{from{stroke-dashoffset:700}}
@keyframes movGlobo{from{opacity:0;transform:scale(.85)}}
@keyframes movEntra{from{opacity:0;transform:translateX(36px)}to{opacity:1;transform:none}}
@keyframes movSale{from{opacity:1;transform:none}to{opacity:0;transform:translateX(-36px)}}
@keyframes movGloboEntra{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
@keyframes movGloboSale{from{opacity:1;transform:none}to{opacity:0;transform:scale(.85)}}
@media(max-width:760px){
.mov-banner{flex-direction:column;align-items:stretch;gap:6px;padding:16px}
.mov-titular{font-size:18px}.mov-aro{font-size:27px}
.mov-x{justify-content:flex-end}.mov-muneco{width:80px;height:80px}.mov-globo{font-size:19px;min-height:48px}
}
@media(prefers-reduced-motion:reduce){.mov-marca,.mov-aro path,.mov-globo,.mov-globo.mov-cambia,.mov-pasa{animation:none}}
`;

// 11 dic 2026: la fila sigue, pero ya no se llama "Nueva" (30 dic: pasadas 24 h, antes 48).
export function titulo(que: 'solicitud' | 'oferta', creado: string): string {
  if (!esDeHoy(creado)) return que === 'oferta' ? 'Oferta' : 'Solicitud';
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
  const [hayNueva, setHayNueva] = useState(false);
  const [delMes, setDelMes] = useState(0);
  const [actual, setActual] = useState(0);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const { data } = await (supabase.rpc as any)('movimiento_reciente_pagina');
        if (vivo && Array.isArray(data)) {
          const { filas: ultimas, hayNueva } = ordenarFilas(data as Fila[]);
          setFilas(ultimas); setHayNueva(hayNueva); sonarSiHayNovedad(ultimas);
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

  const esNueva = hayNueva && actual === 0;
  const dura = esNueva ? NUEVA_MS : CADA_MS;

  // 2 dic 2026: en el Inicio, una sola fila que rota entre las últimas; el resto, en la
  // página Movimiento (?view=movimiento). Con "reducir movimiento" no rota.
  useEffect(() => {
    if (filas.length < 2) return;
    if (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => setActual(i => (i + 1) % filas.length), dura);
    return () => window.clearTimeout(t);
  }, [filas.length, actual, dura]);

  if (!filas.length) return null;
  const visibles = [filas[actual % filas.length]];

  const f = visibles[0];
  const servicio = f.servicio ? (ROLE_ES as Record<string, string>)[f.servicio] ?? f.servicio : 'un profesional';
  const evento = f.detalle?.evento?.toLowerCase();
  const lugar = f.lugar ? ` ${enLugar(f.lugar)}` : '';
  const texto = f.tipo === 'oferta'
    ? `${titulo('oferta', f.creado)} de organizador: ${servicio}${lugar}`
    : f.tipo === 'contacto'
      ? `${textoContacto(f)}${lugar}`
      : `${quienBusca(f.lugar, f.creado)} ${servicioCorto(f.servicio)}${evento ? ` para ${articulo(evento)} ${evento}` : ''}`;
  // La fila de contacto lleva los datos de la solicitud de esa clienta (1 dic 2026,
  // antes salía dos veces): también se abre.
  const clicable = f.tipo !== 'oferta';
  // 5 dic 2026: en un contacto manda la última novedad, dicha como actualización, no como oferta nueva.
  const cuando = f.tipo === 'contacto' && f.detalle?.actualizado && haceCuanto(f.detalle.actualizado)
    ? `actualizado ${haceCuanto(f.detalle.actualizado)}`
    : haceCuanto(f.creado);

  const contenido = (
    <>
      {esNueva && <span className="mov-nueva"><i aria-hidden="true" />NUEVA</span>}
      <span className="mov-titular" title={f.detalle?.quien}>
        {f.tipo === 'solicitud' ? (
          <>
            {quienBusca(f.lugar, f.creado)}{' '}
            <span className="mov-marca">{servicioCorto(f.servicio)}</span>
            {evento && (
              <>
                {` para ${articulo(evento)} `}
                <Aro texto={evento} />
              </>
            )}
          </>
        ) : texto}
      </span>
      <span className="mov-pie">
        {clicable && <span className="mov-boton">Ver qué piden</span>}
        {delMes >= 3 && <span><span className="mov-punto" />{delMes} solicitudes de clientes en el último mes</span>}
        {cuando && <span style={{ opacity: 0.85 }}>{cuando}</span>}
        {f.detalle?.quien && <span className="mov-quien">({f.detalle.quien})</span>}
      </span>
    </>
  );

  return (
    <section className="mb-6" aria-label="Movimiento reciente en XPEAK">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Instrument+Serif:ital@1&display=swap" />
      <style>{CSS}</style>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="mb-2 text-xs font-bold tracking-widest uppercase" style={{ color: DORADO }}>Movimiento reciente</h2>
        <Link to="/dashboard?view=movimiento" onClick={() => { void logEvent('cta_click', location.pathname, 'movimiento ver_todo'); }}
          className="mb-2 inline-flex flex-shrink-0 items-center text-[13px] font-bold hover:underline" style={{ color: DORADO }}>
          Ver todo →
        </Link>
      </div>
      <div className={`mov-banner${esNueva ? ' mov-banner-nueva' : ''}`} style={{ '--mov-dura': `${dura}ms` } as CSSProperties}>
        <ul className="mov-lista">
          <li key={`${f.tipo}-${f.creado}-${actual}`} className={filas.length > 1 ? 'mov-pasa' : undefined}>
            {clicable ? (
              <Link to="/dashboard?view=movimiento" onClick={() => { void logEvent('cta_click', location.pathname, 'movimiento ver_que_piden'); }}
                className="mov-fila" aria-label={`${esNueva ? 'Nueva. ' : ''}Ver qué piden: ${texto}`}>
                {contenido}
              </Link>
            ) : (
              <div className="mov-fila">{contenido}</div>
            )}
          </li>
        </ul>
        <Xpeaky frase={fraseXpeaky(f)} rota={filas.length > 1} turno={actual} />
      </div>
    </section>
  );
};

export default MovimientoReciente;
