import { useCallback, useEffect, useRef, useState } from 'react';
import { useSonidos } from './useSonidos';

const PLANOS = [
  { id: 'peinado', nombre: 'La peinan', mix: '40592' },
  { id: 'gemelos', nombre: 'Se abrocha', mix: '40587' },
  { id: 'ramo', nombre: 'Sale con el ramo', mix: '40591' },
  { id: 'mirada', nombre: 'Se ven', mix: '40599' },
  { id: 'abrazo', nombre: 'Se ríen', mix: '40593' },
  { id: 'sol', nombre: 'El sol detrás', mix: '40601' },
] as const;
const CABEN = 4;
const DURA = 2600;
type Modo = 'montada' | 'bruto';

/** Seis planos reales de una misma boda: eliges cuatro, en tu orden, y la película se ve al momento. */
export default function MontaLaPelicula({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'monta_pelicula');
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});
  const turno = useRef<number>();
  const [orden, setOrden] = useState<string[]>([]);
  const [actual, setActual] = useState(-1);
  const [modo, setModo] = useState<Modo>('montada');
  const [vista, setVista] = useState(false);

  const cortar = useCallback(() => { window.clearTimeout(turno.current); Object.values(videos.current).forEach(v => v?.pause()); setActual(-1); }, []);
  useEffect(() => {
    const el = zona.current;
    const obs = new IntersectionObserver(([e]) => { if (!e.isIntersecting) cortar(); });
    if (el) obs.observe(el);
    return () => { obs.disconnect(); window.clearTimeout(turno.current); };
  }, [cortar, zona]);

  const ver = (lista: string[], m: Modo) => {
    window.clearTimeout(turno.current);
    setModo(m); setVista(true);
    if (m === 'montada') sonar('/sounds/guias/pelicula.mp3', { volumen: 0.9 }); else sonar('/sounds/guias/boda-charla.mp3', { volumen: 0.45 });
    const paso = (i: number) => {
      Object.values(videos.current).forEach(v => v?.pause());
      if (i >= lista.length) { setActual(-1); if (m === 'bruto') callar(); return; }
      const v = videos.current[lista[i]];
      if (v) { v.currentTime = 0; void v.play().catch(() => { /* se queda la foto del plano */ }); }
      setActual(i);
      turno.current = window.setTimeout(() => paso(i + 1), DURA);
    };
    paso(0);
  };
  const tocar = (id: string) => {
    if (orden.length === CABEN) return;
    if (orden.includes(id)) { setOrden(o => o.filter(x => x !== id)); return; }
    const v = videos.current[id];
    if (v) { v.preload = 'auto'; v.load(); }
    const lista = [...orden, id];
    setOrden(lista);
    if (lista.length === CABEN) ver(lista, 'montada');
  };
  const otra = () => { cortar(); callar(); setOrden([]); setVista(false); };

  const enPantalla = actual >= 0 ? orden[actual] : orden[orden.length - 1];
  const fin = vista && actual < 0;
  const titular = !vista ? `Elige ${CABEN - orden.length} ${orden.length === CABEN - 1 ? 'plano más' : 'planos'}, en el orden que quieras.`
    : actual >= 0 ? (modo === 'montada' ? 'Con música y color.' : 'Tal como sale de la cámara.')
      : modo === 'montada' ? 'Diez segundos, y has dejado dos planos fuera.' : 'La misma boda. Lo que falta es el montaje.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#BFDBFE', color: '#161412' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-14">
        <div className="lg:flex items-end justify-between gap-10 mb-4 lg:mb-7">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Monta tú la película</h2>
          <p className="text-lg sm:text-2xl font-bold leading-snug mt-1 lg:text-right" aria-live="polite">{titular}</p>
        </div>
        <div className="grid lg:grid-cols-[1fr_22rem] gap-4 lg:gap-8">
          <div>
            <div className="relative aspect-video overflow-hidden" style={{ background: '#1E293B' }}>
              {PLANOS.map(p => (
                <video key={p.id} ref={v => { videos.current[p.id] = v; }} src={`/videos/guias/plano-${p.id}.mp4`} poster={`/images/blog/guias/v-plano-${p.id}.jpg`} muted playsInline preload="none" aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover" style={{ opacity: enPantalla === p.id ? 1 : 0, filter: vista && modo === 'bruto' ? 'saturate(.3) contrast(.68) brightness(1.18)' : 'none' }} />))}
              {!orden.length && <p className="absolute inset-0 grid place-items-center text-center px-8 text-xl sm:text-3xl font-black" style={{ color: '#fff' }}>La pantalla está vacía</p>}
              {actual >= 0 && <div key={`${actual}${modo}`} aria-hidden className="absolute left-0 bottom-0 h-1.5" style={{ width: `${((actual + 1) / CABEN) * 100}%`, background: '#FFD84D' }} />}
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3 mt-3 empty:hidden lg:empty:block lg:min-h-[3rem]">
              {vista && <>
                <button type="button" onClick={() => ver(orden, 'bruto')} className="px-3.5 sm:px-6 py-3 font-black text-base sm:text-lg" style={{ background: fin && modo === 'montada' ? '#FFD84D' : '#fff' }}>Sin montar</button>
                <button type="button" onClick={() => ver(orden, 'montada')} className="px-3.5 sm:px-6 py-3 font-black text-base sm:text-lg" style={{ background: '#fff' }}>Montada</button>
                <button type="button" onClick={otra} className="px-1 sm:px-4 py-3 font-black text-base sm:text-lg underline underline-offset-4">Hacer otra</button>
              </>}
            </div>
          </div>
          <div className="grid grid-cols-3 lg:grid-cols-2 gap-2 lg:gap-3 content-start">
            {PLANOS.map(p => {
              const n = orden.indexOf(p.id);
              return (
                <button key={p.id} type="button" aria-pressed={n >= 0} aria-label={`Plano: ${p.nombre}`} disabled={vista && n < 0} onClick={() => tocar(p.id)} className="relative text-left disabled:opacity-40">
                  <img src={`/images/blog/guias/v-plano-${p.id}.jpg`} alt="" loading="lazy" className="block w-full aspect-video object-cover" style={{ outline: n >= 0 ? '4px solid #1D4ED8' : 'none' }} />
                  <span className="block text-sm sm:text-base font-bold mt-1 leading-tight">{p.nombre}</span>
                  {n >= 0 && <span className="absolute left-0 top-0 w-8 h-8 grid place-items-center text-lg font-black" style={{ background: '#1D4ED8', color: '#fff' }}>{n + 1}</span>}
                </button>);
            })}
          </div>
        </div>
        <p className="text-xs leading-relaxed mt-5 max-w-4xl">Los seis planos son de la misma boda, de <a className="underline" href="https://mixkit.co/free-stock-video/wedding/" target="_blank" rel="noopener noreferrer">Mixkit</a>. El color apagado de «sin montar» lo hemos imitado nosotros: muchas cámaras graban así para corregirlo después. Piano de <a className="underline" href="https://freesound.org/s/560599/" target="_blank" rel="noopener noreferrer">Bigvegie</a> (CC0).</p>
      </div>
    </section>
  );
}
