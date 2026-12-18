import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ChevronRight, ExternalLink, Play, RotateCcw } from 'lucide-react';
import { detectProductionType, PRODUCTION_PLATFORM_LABEL, type ProductionType } from '@/lib/productions';
import { parseStreamUrl } from '@/lib/streaming';
import { useSesionFicha } from '@/hooks/useSesionFicha';

// Pestaña vertical "MIS PRODUCCIONES" (foil irisado, como la Ficha 3D) en el borde izquierdo de la ficha del
// directorio (18 dic 2026, opción B de Daniel). Al pulsarla, las producciones salen en abanico sobre la foto como
// cartas con su carátula real (YouTube: miniatura; Spotify: oEmbed) y suenan en la barra de abajo, como las sesiones.

const COLOR: Record<ProductionType, string> = {
  spotify: '#1DB954', apple_music: '#FA2D48', youtube: '#FF0000', bandcamp: '#1DA0C3', beatport: '#01FF95', patreon: '#FF424D',
};

const Logo = ({ tipo }: { tipo: ProductionType }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden className="shrink-0">
    {tipo === 'youtube' ? (<><rect y="3.5" width="24" height="17" rx="5" fill={COLOR.youtube} /><path d="M9.8 8.4v7.2l6.2-3.6z" fill="#fff" /></>)
      : tipo === 'apple_music' ? (<><rect width="24" height="24" rx="5.5" fill={COLOR.apple_music} /><path d="M9 17.2V8l7-1.6v8.6" fill="none" stroke="#fff" strokeWidth="1.6" /><ellipse cx="7.6" cy="17.4" rx="1.9" ry="1.5" fill="#fff" /><ellipse cx="14.7" cy="15.6" rx="1.9" ry="1.5" fill="#fff" /></>)
      : tipo === 'spotify' ? (<><circle cx="12" cy="12" r="12" fill={COLOR.spotify} /><g fill="none" stroke="#111" strokeLinecap="round"><path d="M5.2 8.6c4.4-1.3 9.6-.9 13.6 1.5" strokeWidth="2.2" /><path d="M6 12.2c3.7-1 8-.7 11.4 1.3" strokeWidth="1.9" /><path d="M6.8 15.5c3-.8 6.4-.5 9.2 1" strokeWidth="1.6" /></g></>)
      : tipo === 'beatport' ? (<><circle cx="12" cy="12" r="12" fill={COLOR.beatport} /><path d="M8.5 5.5v13h4.2c2.6 0 4-1.3 4-3.3 0-1.3-.8-2.2-2-2.6 1-.4 1.6-1.2 1.6-2.4 0-1.9-1.4-2.7-3.6-2.7z M10.6 7.6h1.6c1 0 1.5.4 1.5 1.2s-.5 1.2-1.5 1.2h-1.6z M10.6 11.8h1.9c1.1 0 1.7.5 1.7 1.3s-.6 1.3-1.7 1.3h-1.9z" fill="#111" fillRule="evenodd" /></>)
      : (<><circle cx="12" cy="12" r="12" fill={COLOR[tipo]} /><path d="M6 17.5 10.2 6.5H18L13.8 17.5z" fill="#fff" /></>)}
  </svg>
);


const GRADIENTE: Record<ProductionType, string> = {
  youtube: 'linear-gradient(135deg,#ff4b3e,#b3000f)', spotify: 'linear-gradient(135deg,#25e070,#0b7a3a)',
  apple_music: 'linear-gradient(135deg,#fa2d48,#9b1230)', bandcamp: 'linear-gradient(135deg,#1da0c3,#0b5c73)',
  beatport: 'linear-gradient(135deg,#01c775,#006b40)', patreon: 'linear-gradient(135deg,#ff424d,#a3141c)',
};

interface Caratula { titulo?: string; img?: string }
const cache = new Map<string, Caratula>();

/** Carátula y título reales: YouTube (miniatura + oEmbed) y Spotify (oEmbed). El resto, degradado de la plataforma. */
const useCaratula = (url: string, tipo: ProductionType): Caratula => {
  const [c, setC] = useState<Caratula>(() => cache.get(url) ?? {});
  useEffect(() => {
    if (cache.has(url) || (tipo !== 'youtube' && tipo !== 'spotify')) return;
    let vivo = true;
    const base = tipo === 'youtube' ? 'https://www.youtube.com/oembed?format=json&url=' : 'https://open.spotify.com/oembed?url=';
    fetch(base + encodeURIComponent(url))
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then((j: { title?: string; thumbnail_url?: string }) => {
        const nuevo: Caratula = { titulo: j.title, img: typeof j.thumbnail_url === 'string' && j.thumbnail_url.startsWith('https://') ? j.thumbnail_url : undefined };
        cache.set(url, nuevo);
        if (vivo) setC(nuevo);
      })
      .catch(() => { cache.set(url, {}); });
    return () => { vivo = false; };
  }, [url, tipo]);
  return c;
};

interface FilaProps { url: string; n: number; idx: number; desplaza: boolean; djUserId: string; autor: string; foto?: string | null }

const Fila = ({ url, n, idx, desplaza, djUserId, autor, foto }: FilaProps) => {
  const tipo = detectProductionType(url)!;
  const etiqueta = PRODUCTION_PLATFORM_LABEL[tipo];
  const suena = !!parseStreamUrl(url);
  // Solo se enlaza http(s), aunque el detector ya lo exige: no depende de él.
  const href = (() => { try { const u = new URL(url); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null; } catch { return null; } })();
  const car = useCaratula(url, tipo);
  const titulo = car.titulo || `Producción ${n}`;
  const { sonando, etiqueta: aria, alPulsar } = useSesionFicha({ url, djUserId, autor, titulo, foto });
  const estilo = { '--i': idx, '--sube': desplaza ? '30px' : '0px', '--g': GRADIENTE[tipo], ...(car.img ? { '--img': `url("${car.img}")` } : {}) } as CSSProperties;
  const contenido = (
    <>
      <span className="funda-ic"><Logo tipo={tipo} /></span>
      <span className="funda-nom"><b>{titulo}</b><span>{etiqueta}</span></span>
      {sonando && <span className="funda-eq" aria-hidden><i /><i /><i /></span>}
      {!suena && <ExternalLink size={13} className="funda-ext" aria-hidden />}
    </>
  );
  // Sin botón de play en cada fila (18 dic 2026, "mucho play"): la fila entera se pulsa. Y se puede COGER con el
  // ratón y soltar en la zona de abajo para que suene (idea de Daniel). En táctil se toca (el arrastre chocaría con el scroll).
  const [arrastre, setArrastre] = useState<{ x: number; y: number; sobre: boolean; cx: number; cy: number } | null>(null);
  const [cae, setCae] = useState<{ x: number; y: number; cx: number; cy: number } | null>(null);
  const movido = useRef(false);
  const sonandoRef = useRef(sonando); sonandoRef.current = sonando;
  const pulsarRef = useRef(alPulsar); pulsarRef.current = alPulsar;
  const empezar = (e: RPointerEvent) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const x0 = e.clientX, y0 = e.clientY;
    const ficha = (e.currentTarget as HTMLElement).closest('.funda') as HTMLElement | null;
    // Diana: el sitio del play del artista, abajo a la izquierda de su propia foto.
    const diana = () => { const r = ficha?.getBoundingClientRect(); return r ? { cx: r.left + 28, cy: r.bottom - 28 } : { cx: 40, cy: window.innerHeight - 40 }; };
    const encima = (x: number, y: number) => { const d = diana(); return Math.hypot(x - d.cx, y - d.cy) < 70; };
    movido.current = false;
    const mover = (ev: PointerEvent) => {
      if (!movido.current && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
      movido.current = true;
      setArrastre({ x: ev.clientX, y: ev.clientY, sobre: encima(ev.clientX, ev.clientY), ...diana() });
    };
    const fin = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', fin);
      window.removeEventListener('pointercancel', fin);
      if (movido.current && ev.type === 'pointerup' && encima(ev.clientX, ev.clientY) && !sonandoRef.current) {
        // La carta baja al play del artista, rebota al llegar y suena (idea de Daniel).
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pulsarRef.current(); }
        else { setCae({ x: ev.clientX, y: ev.clientY, ...diana() }); window.setTimeout(() => pulsarRef.current(), 480); window.setTimeout(() => setCae(null), 1100); }
      }
      setArrastre(null);
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', fin);
    window.addEventListener('pointercancel', fin);
  };
  if (suena) {
    return (
      <>
        <button type="button" onPointerDown={empezar} onClick={() => { if (movido.current) { movido.current = false; return; } alPulsar(); }}
          aria-label={aria.replace('la sesión', `la producción ${n}`)} aria-pressed={sonando}
          data-idx={idx} className={`funda-fila funda-coger${sonando ? ' funda-fila-on' : ''}${car.img ? ' funda-con-img' : ''}${arrastre ? ' funda-cogida' : ''}`} style={estilo}>{contenido}</button>
        {cae && createPortal(
          <div className={`funda-fila funda-fantasma funda-cae${car.img ? ' funda-con-img' : ''}`} aria-hidden
            style={{ ...estilo, left: cae.x - 60, top: cae.y - 22, '--dx': `${cae.cx - 135 - (cae.x - 60)}px`, '--dy': `${cae.cy - 24 - (cae.y - 22)}px`, '--esc': 0.22 } as CSSProperties}>{contenido}</div>, document.body)}
        {arrastre && createPortal(
          <>
            <div className={`funda-diana${arrastre.sobre ? ' funda-diana-on' : ''}`} aria-hidden style={{ left: arrastre.cx - 26, top: arrastre.cy - 26 }}><Play size={20} fill="currentColor" /></div>
            <div className={`funda-fila funda-fantasma${car.img ? ' funda-con-img' : ''}`} aria-hidden style={{ ...estilo, left: arrastre.x - 60, top: arrastre.y - 22 }}>{contenido}</div>
          </>, document.body)}
      </>
    );
  }
  if (!href) return null;
  return <a data-idx={idx} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Abrir la producción ${n} en ${etiqueta}`} className={`funda-fila${car.img ? ' funda-con-img' : ''}`} style={estilo} onClick={e => e.stopPropagation()}>{contenido}</a>;
};

/** Solo urls reconocidas, máximo 5 (como en la ficha pública). */
export const produccionesDeFicha = (urls: string[] | null | undefined): string[] =>
  (urls ?? []).filter(u => !!detectProductionType(u)).slice(0, 5);

const FundaProducciones = ({ urls, djUserId, autor, foto }: { urls: string[]; djUserId: string; autor: string; foto?: string | null }) => {
  const [abierta, setAbierta] = useState(false);
  const [pagina, setPagina] = useState(0);
  const [activa, setActiva] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierta) return;
    const fuera = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setAbierta(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierta(false); };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierta]);
  if (urls.length === 0) return null;
  return (
    <div ref={ref} className={`funda${abierta ? ' funda-abierta' : ''}`}>
      <button type="button" className="funda-tab" aria-expanded={abierta} aria-label={`Producciones de ${autor}`} onClick={() => setAbierta(a => !a)}>
        <span className="funda-tx">MIS PRODUCCIONES</span>
      </button>
      {abierta && (() => {
        // Como mucho 3 cartas en el abanico; si hay más, una carta "Ver más" pasa a las siguientes.
        const POR = 3;
        const paginas = Math.ceil(urls.length / POR);
        const vistas = urls.slice(pagina * POR, pagina * POR + POR);
        const resto = urls.length - (pagina * POR + vistas.length);
        const hayMas = paginas > 1;
        return (
          <div className="funda-panel" role="region" aria-label={`Producciones de ${autor}`} style={{ '--n': vistas.length, '--extra': hayMas ? '38px' : '0px' } as CSSProperties}
            onPointerOver={e => { const f = (e.target as HTMLElement).closest('[data-idx]'); if (f) setActiva(Number(f.getAttribute('data-idx'))); }} onPointerLeave={() => setActiva(null)}>
            <span className="funda-pista" aria-hidden>Arrástrala al play <ArrowDown size={12} strokeWidth={3} /></span>
            {vistas.map((u, i) => <Fila key={u} url={u} n={pagina * POR + i + 1} idx={i} desplaza={activa !== null && i > activa} djUserId={djUserId} autor={autor} foto={foto} />)}
            {hayMas && (
              <button type="button" className="funda-fila funda-mas" 
                onClick={() => setPagina(p => (resto > 0 ? p + 1 : 0))} aria-label={resto > 0 ? `Ver ${resto} producciones más` : 'Volver a las primeras producciones'}>
                <span className="funda-ic">{resto > 0 ? <ChevronRight size={18} strokeWidth={3} /> : <RotateCcw size={16} strokeWidth={3} />}</span>
                <span className="funda-nom"><b>{resto > 0 ? `Ver ${resto} más` : 'Volver al principio'}</b></span>
              </button>
            )}
          </div>
        );
      })()}
    </div>
  );
};

export default FundaProducciones;
