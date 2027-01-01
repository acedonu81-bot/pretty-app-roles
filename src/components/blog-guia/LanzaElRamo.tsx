import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Play, RotateCcw } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const SUBIDA = '/sounds/guias/ramo-subida.mp3';
/** Segundo en que entra el golpe de la música y lo que tarda el ramo en llegar a las manos. */
const GOLPE = 6, VUELO = 1;
const ALTO = { left: '23%', top: '20%' };
const vuelo: Keyframe[] = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return { left: `${12 + 43 * t}%`, top: `${41 - 150 * t * (1 - t) + 6 * t}%`, transform: `translate(-50%,-50%) rotate(${t * 400}deg)` }; });
const seg = (s: number) => `${s.toFixed(1).replace('.', ',')} s`;

/** La música sube: lanzas el ramo y tiene que caer justo cuando entra el golpe. */
export default function LanzaElRamo({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'lanza_ramo');
  const [fase, setFase] = useState<'nada' | 'sube' | 'vuela' | 'cae'>('nada');
  const [dif, setDif] = useState<number | null>(null);
  const [luz, setLuz] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const ramo = useRef<HTMLImageElement>(null);
  const anima = useRef<Animation | null>(null);

  useEffect(() => {
    if (fase === 'nada') return;
    const t = setInterval(() => {
      const s = audio.current?.currentTime ?? 0;
      if (s >= GOLPE) setLuz(true);
      if (s > GOLPE + 1.6 && fase === 'sube') { setDif(9); setFase('cae'); }
    }, 50);
    return () => clearInterval(t);
  }, [fase]);

  const empieza = () => { anima.current?.cancel(); setDif(null); setLuz(false); setFase('sube'); audio.current = sonar(SUBIDA); };
  const lanza = () => {
    if (fase !== 'sube' || !audio.current) return;
    const cae = audio.current.currentTime + VUELO - GOLPE;
    setFase('vuela');
    anima.current = ramo.current!.animate(vuelo, { duration: VUELO * 1000, fill: 'forwards' });
    window.setTimeout(() => { setDif(cae); setFase(f => (f === 'vuela' ? 'cae' : f)); }, VUELO * 1000);
  };
  const otra = () => { anima.current?.cancel(); callar(); setDif(null); setLuz(false); setFase('nada'); };
  const r = dif === null ? null : dif === 9 ? 'nunca' : Math.abs(dif) <= 0.15 ? 'clava' : dif < 0 ? 'antes' : 'tarde';
  const texto = {
    nunca: ['Se te ha pasado', 'El golpe ha entrado y el ramo sigue en la mano. Pasa mucho cuando nadie da la señal.'],
    clava: ['Clavado', 'Las manos y el golpe a la vez. Esa es la foto.'],
    antes: [`Cae ${seg(Math.abs(dif ?? 0))} antes`, 'Ya lo tiene una prima y la música todavía está subiendo. Espera un poco más.'],
    tarde: [`Cae ${seg(Math.abs(dif ?? 0))} tarde`, 'Has lanzado con el golpe. Un ramo tarda un segundo en caer: hay que soltarlo antes.'],
  };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#9D174D', color: '#fff' }}>
      <div className="grid lg:grid-cols-[3fr_2fr] lg:items-center max-w-[100rem] mx-auto">
        <div className="relative overflow-hidden" style={{ aspectRatio: '3 / 2' }}>
          <img src="/images/blog/guias/djmur-lanza.jpg" alt="Una novia lanza hacia atrás y cinco amigas esperan con los brazos en alto, de noche" className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-150" style={{ filter: luz ? 'brightness(1.35) saturate(1.2)' : fase === 'nada' ? undefined : 'brightness(.8)' }} />
          <img ref={ramo} src="/images/blog/guias/djmur-ramo.webp" alt="" className="absolute w-[11%]" style={{ ...(fase === 'nada' ? ALTO : { left: '12%', top: '41%' }), transform: 'translate(-50%,-50%)' }} />
        </div>
        <div className="px-4 sm:px-8 lg:px-12 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Lanza el ramo a tiempo</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">La música sube seis segundos y entra el golpe. El ramo tiene que caer justo ahí.</p>
          <div className="mt-5">{fase === 'sube' || fase === 'vuela'
            ? <button type="button" onPointerDown={lanza} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lanza(); } }} disabled={fase === 'vuela'} className="flex items-center justify-center gap-2 w-full sm:w-72 px-6 py-5 text-2xl font-black select-none disabled:opacity-60" style={{ background: '#FFD84D', color: '#161412', touchAction: 'manipulation' }}><ArrowUp aria-hidden /> Lanzar</button>
            : <button type="button" onClick={empieza} className="flex items-center justify-center gap-2 w-full sm:w-72 px-6 py-5 text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{fase === 'cae' ? <><RotateCcw aria-hidden /> Otra vez</> : <><Play aria-hidden /> Que suba</>}</button>}</div>
          <div aria-live="polite" className="min-h-[7.5rem] mt-5">
            <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{r ? texto[r][0] : fase === 'sube' ? 'Escucha cómo sube…' : fase === 'vuela' ? 'En el aire' : 'Todas preparadas'}</p>
            <p className="text-lg leading-snug font-bold mt-1">{r ? texto[r][1] : fase === 'nada' ? 'Dale y ten el dedo listo.' : 'Suéltalo un segundo antes del golpe.'}</p>
          </div>
          {fase === 'cae' && <button type="button" onClick={otra} className="text-base font-bold underline">Parar la música</button>}
          <p className="text-xs leading-relaxed mt-4">Música de {enlace('https://freesound.org/people/Cloud-10/sounds/539524/', 'Cloud-10')} y {enlace('https://freesound.org/people/Disquantic/sounds/528567/', 'Disquantic')}, en Freesound (CC0). Un ramo que sube algo más de un metro tarda cerca de un segundo en volver a las manos. Foto: {enlace('https://www.pexels.com/photo/bride-throwing-a-bouquet-of-flowers-6918167/', 'Pexels')}, con el ramo recortado para que vuele.</p>
        </div>
      </div>
    </section>
  );
}
