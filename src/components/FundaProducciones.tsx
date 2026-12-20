import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronRight, ExternalLink, RotateCcw } from 'lucide-react';
import { detectProductionType, buildProductionEmbedSrc, PRODUCTION_PLATFORM_LABEL, type ProductionType } from '@/lib/productions';
import { parseStreamUrl } from '@/lib/streaming';
import { logEvent } from '@/lib/track';
import { abrirProduccion, cerrarProduccion, useProduccionActiva } from '@/components/ReproductorFicha';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useReproductorConcurso } from '@/components/concurso/ReproductorConcurso';

// Pestaña vertical "MIS PRODUCCIONES" (foil irisado, como la Ficha 3D) en el borde izquierdo de la ficha del
// directorio (18 dic 2026, opción B de Daniel). Al pulsarla, las producciones salen en abanico sobre la foto como
// cartas con su carátula real (YouTube: miniatura; Spotify: oEmbed) y al elegir una se abre el reproductor de la ficha.

const COLOR: Record<ProductionType, string> = {
  spotify: '#1DB954', apple_music: '#FA2D48', youtube: '#FF0000', bandcamp: '#1DA0C3', beatport: '#01FF95', patreon: '#FF424D',
  soundcloud: '#FF5500', mixcloud: '#5000FF', deezer: '#A238FF', traxsource: '#1E73BE',
};

const Logo = ({ tipo }: { tipo: ProductionType }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden className="shrink-0">
    {tipo === 'youtube' ? (<><rect y="3.5" width="24" height="17" rx="5" fill={COLOR.youtube} /><path d="M9.8 8.4v7.2l6.2-3.6z" fill="#fff" /></>)
      : tipo === 'apple_music' ? (<><rect width="24" height="24" rx="5.5" fill={COLOR.apple_music} /><path d="M9 17.2V8l7-1.6v8.6" fill="none" stroke="#fff" strokeWidth="1.6" /><ellipse cx="7.6" cy="17.4" rx="1.9" ry="1.5" fill="#fff" /><ellipse cx="14.7" cy="15.6" rx="1.9" ry="1.5" fill="#fff" /></>)
      : tipo === 'spotify' ? (<><circle cx="12" cy="12" r="12" fill={COLOR.spotify} /><g fill="none" stroke="#111" strokeLinecap="round"><path d="M5.2 8.6c4.4-1.3 9.6-.9 13.6 1.5" strokeWidth="2.2" /><path d="M6 12.2c3.7-1 8-.7 11.4 1.3" strokeWidth="1.9" /><path d="M6.8 15.5c3-.8 6.4-.5 9.2 1" strokeWidth="1.6" /></g></>)
      : tipo === 'beatport' ? (<><circle cx="12" cy="12" r="12" fill={COLOR.beatport} /><path d="M8.5 5.5v13h4.2c2.6 0 4-1.3 4-3.3 0-1.3-.8-2.2-2-2.6 1-.4 1.6-1.2 1.6-2.4 0-1.9-1.4-2.7-3.6-2.7z M10.6 7.6h1.6c1 0 1.5.4 1.5 1.2s-.5 1.2-1.5 1.2h-1.6z M10.6 11.8h1.9c1.1 0 1.7.5 1.7 1.3s-.6 1.3-1.7 1.3h-1.9z" fill="#111" fillRule="evenodd" /></>)
      : tipo === 'bandcamp' || tipo === 'patreon' ? (<><circle cx="12" cy="12" r="12" fill={COLOR[tipo]} /><path d="M6 17.5 10.2 6.5H18L13.8 17.5z" fill="#fff" /></>)
      : (<><circle cx="12" cy="12" r="12" fill={COLOR[tipo]} /><path d="M10 17V7.5l6-1.5v9.2" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><circle cx="8.4" cy="17.2" r="1.9" fill="#fff" /><circle cx="14.4" cy="15.4" r="1.9" fill="#fff" /></>)}
  </svg>
);


const GRADIENTE: Record<ProductionType, string> = {
  youtube: 'linear-gradient(135deg,#ff4b3e,#b3000f)', spotify: 'linear-gradient(135deg,#25e070,#0b7a3a)',
  apple_music: 'linear-gradient(135deg,#fa2d48,#9b1230)', bandcamp: 'linear-gradient(135deg,#1da0c3,#0b5c73)',
  beatport: 'linear-gradient(135deg,#01c775,#006b40)', patreon: 'linear-gradient(135deg,#ff424d,#a3141c)',
  soundcloud: 'linear-gradient(135deg,#ff7a2e,#c23a00)', mixcloud: 'linear-gradient(135deg,#6a2dff,#2a0a8a)',
  deezer: 'linear-gradient(135deg,#b65cff,#5a1ba8)', traxsource: 'linear-gradient(135deg,#2c8de0,#0b3d70)',
};

// Alto del reproductor de cada plataforma (el hueco de la ficha se anima con alto fijo).
const ALTO: Partial<Record<ProductionType, number>> = { spotify: 80, mixcloud: 60, soundcloud: 120, beatport: 162, deezer: 92, apple_music: 165 };

interface Caratula { titulo?: string; img?: string }
const cache = new Map<string, Caratula>();

/** Carátula y título reales: YouTube (miniatura + oEmbed) y Spotify (oEmbed). El resto, degradado de la plataforma. */
const useCaratula = (url: string, tipo: ProductionType): Caratula => {
  const [c, setC] = useState<Caratula>(() => cache.get(url) ?? {});
  useEffect(() => {
    if (cache.has(url) || (tipo !== 'youtube' && tipo !== 'spotify' && tipo !== 'soundcloud')) return;
    let vivo = true;
    const base = tipo === 'youtube' ? 'https://www.youtube.com/oembed?format=json&url='
      : tipo === 'soundcloud' ? 'https://soundcloud.com/oembed?format=json&url=' : 'https://open.spotify.com/oembed?url=';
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


/** Reproductor incrustable de una producción en una ficha, o null si solo se puede abrir su enlace. */
const embedDeFicha = (url: string, tipo: ProductionType): string | null => {
  // Sonará dentro de la ficha si hay reproductor incrustable (streaming.ts o el de cada plataforma en productions.ts).
  // Reproductores propios de cada plataforma primero (compactos); YouTube, Spotify y Mixcloud, los de streaming.ts.
  // Un álbum de Apple Music no cabe en una ficha estrecha (su botón de play queda 300 px más abajo): enlace; las canciones (?i=) suenan.
  const propio = ['soundcloud', 'deezer', 'beatport', 'apple_music'].includes(tipo);
  const appleAlbum = tipo === 'apple_music' && !(() => { try { return new URL(url).searchParams.get('i'); } catch { return null; } })();
  return appleAlbum ? null : propio ? buildProductionEmbedSrc(url, tipo) : (parseStreamUrl(url)?.embedUrl || buildProductionEmbedSrc(url, tipo));
};

interface FilaProps { url: string; n: number; idx: number; desplaza: boolean; djUserId: string; autor: string }

const Fila = ({ url, n, idx, desplaza, djUserId, autor }: FilaProps) => {
  const tipo = detectProductionType(url)!;
  const etiqueta = PRODUCTION_PLATFORM_LABEL[tipo];
  const embedSrc = embedDeFicha(url, tipo);
  const suena = !!embedSrc;
  // Solo se enlaza http(s), aunque el detector ya lo exige: no depende de él.
  const href = (() => { try { const u = new URL(url); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null; } catch { return null; } })();
  const car = useCaratula(url, tipo);
  const titulo = car.titulo || `Producción ${n}`;
  const activa = useProduccionActiva();
  const { cerrar: cerrarBarra } = useReproductorConcurso();
  const sonando = activa?.url === url;
  const aria = `${sonando ? 'Cerrar' : 'Escuchar'} la producción ${n} de ${autor}`;
  const estilo = { '--i': idx, '--sube': desplaza ? '14px' : '0px', '--g': GRADIENTE[tipo], ...(car.img ? { '--img': `url("${car.img}")` } : {}) } as CSSProperties;
  const contenido = (
    <>
      <span className="funda-ic"><Logo tipo={tipo} /></span>
      <span className="funda-nom"><b>{titulo}</b><span>{etiqueta}</span></span>
      {sonando && <span className="funda-eq" aria-hidden><i /><i /><i /></span>}
      {!suena && <ExternalLink size={13} className="funda-ext" aria-hidden />}
    </>
  );
  // La fila entera se pulsa. Abre el reproductor compacto de la ficha (ReproductorFicha), que empuja el contenido
  // hacia abajo; volver a pulsarla lo cierra. Spotify no deja arrancar solo desde fuera: ahí el usuario da al play.
  const alClic = () => {
    if (sonando) { cerrarProduccion(); return; }
    if (!embedSrc) return;
    cerrarBarra(); // nunca suenan dos a la vez
    // Medición de la Ficha XDS de producciones (Death Line 10 ene 2027): cuántos pulsan una producción y de qué plataforma.
    void logEvent('cta_click', location.pathname, `produccion_ficha play plat=${tipo} dj=${djUserId}`);
    abrirProduccion({ djUserId, url, titulo, plataforma: etiqueta, embed: embedSrc.replace('mute=1', 'mute=0'), alto: ALTO[tipo] ?? 112, img: car.img });
  };
  if (suena) {
    return (
      <button type="button" onClick={alClic} aria-label={aria} aria-pressed={sonando}
        data-idx={idx} className={`funda-fila${sonando ? ' funda-fila-on' : ''}${car.img ? ' funda-con-img' : ''}`} style={estilo}>{contenido}</button>
    );
  }
  if (!href) return null;
  return <a data-idx={idx} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Abrir la producción ${n} en ${etiqueta}`} className={`funda-fila${car.img ? ' funda-con-img' : ''}`} style={estilo} onClick={e => e.stopPropagation()}>{contenido}</a>;
};

/** Solo urls reconocidas, máximo 5 (como en la ficha pública). */
export const produccionesDeFicha = (urls: string[] | null | undefined): string[] =>
  (urls ?? []).filter(u => !!detectProductionType(u)).slice(0, 5);

const FundaProducciones = ({ urls, djUserId, autor }: { urls: string[]; djUserId: string; autor: string; foto?: string | null }) => {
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
      <button type="button" className="funda-tab" aria-expanded={abierta} aria-label={`Producciones de ${autor}`} onClick={() => { if (!abierta) void logEvent('cta_click', location.pathname, `produccion_ficha pestana dj=${djUserId}`); setAbierta(a => !a); }}>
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
            {vistas.map((u, i) => <Fila key={u} url={u} n={pagina * POR + i + 1} idx={i} desplaza={activa !== null && i > activa} djUserId={djUserId} autor={autor} />)}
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

/** Fila del panel móvil: carátula, título y, al tocarla, el reproductor a todo el ancho. */
const FilaMovil = ({ url, n, djUserId, abierta, onTocar }: { url: string; n: number; djUserId: string; abierta: boolean; onTocar: () => void }) => {
  const tipo = detectProductionType(url)!;
  const etiqueta = PRODUCTION_PLATFORM_LABEL[tipo];
  const embedSrc = embedDeFicha(url, tipo);
  const car = useCaratula(url, tipo);
  const contenido = (
    <>
      {car.img ? <img src={car.img} alt="" className="pm-caratula" /> : <span className="pm-caratula" style={{ background: GRADIENTE[tipo] }} />}
      <span className="pm-nom"><b>{car.titulo || `Producción ${n}`}</b><span><Logo tipo={tipo} />{etiqueta}</span></span>
      {!embedSrc && <ExternalLink size={16} className="shrink-0" aria-hidden />}
    </>
  );
  if (!embedSrc) return <a href={url} target="_blank" rel="noopener noreferrer" className="pm-fila">{contenido}</a>;
  return (
    <div className={`pm-item${abierta ? ' pm-item-on' : ''}`}>
      <button type="button" className="pm-fila" aria-expanded={abierta} onClick={() => {
        if (!abierta) void logEvent('cta_click', location.pathname, `produccion_ficha play plat=${tipo} dj=${djUserId}`);
        onTocar();
      }}>{contenido}</button>
      {abierta && (
        <iframe title={`Reproductor: ${car.titulo || etiqueta}`} src={embedSrc.replace('mute=1', 'mute=0')} className="pm-frame" style={{ height: tipo === 'spotify' ? 152 : ALTO[tipo] ?? 200 }}
          allow="autoplay *; encrypted-media *; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      )}
    </div>
  );
};

/**
 * En móvil la pestaña lateral y el abanico no caben en tarjetas a dos columnas (20 dic 2026): una tira dentro de
 * la tarjeta abre un panel desde abajo, a todo el ancho. Al cerrarlo deja de sonar.
 */
export const ProduccionesMovil = ({ urls, djUserId, autor }: { urls: string[]; djUserId: string; autor: string }) => {
  const [abierto, setAbierto] = useState(false);
  const [sonando, setSonando] = useState<string | null>(null);
  const { cerrar: cerrarBarra } = useReproductorConcurso();
  if (urls.length === 0) return null;
  return (
    <Sheet open={abierto} onOpenChange={v => { setAbierto(v); if (!v) setSonando(null); }}>
      <button type="button" className="pm-tira sm:hidden" aria-label={`Producciones de ${autor}`} onClick={e => {
        e.stopPropagation();
        cerrarProduccion();
        void logEvent('cta_click', location.pathname, `produccion_ficha pestana dj=${djUserId}`);
        setAbierto(true);
      }}>
        <span>MIS PRODUCCIONES</span>
      </button>
      <SheetContent side="bottom" className="pm-panel">
        <SheetTitle className="pm-titulo">Producciones de {autor}</SheetTitle>
        <div className="pm-lista">
          {urls.map((u, i) => <FilaMovil key={u} url={u} n={i + 1} djUserId={djUserId} abierta={sonando === u}
            onTocar={() => { cerrarBarra(); setSonando(s => (s === u ? null : u)); }} />)}
        </div>
      </SheetContent>
    </Sheet>
  );
};
