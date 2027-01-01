import { useRef, useState } from 'react';
import { Footprints, Minus, Plus, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const PASOS = 10, PASO_M = .55;
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;

/** Marcas diez pasos a tu ritmo y te dice cuánto tardas en cruzar tu pasillo y en qué segundo hay que cortar la canción. */
export default function CaminaPorElPasillo({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'camina_pasillo');
  const [metros, setMetros] = useState(15);
  const [n, setN] = useState(0);
  const [ritmo, setRitmo] = useState(0);
  const t0 = useRef(0), acabo = useRef(0);
  const fin = n >= PASOS;

  const pisa = () => {
    const ahora = performance.now();
    if (fin) return;
    if (n === 0) { t0.current = ahora; sonar('/sounds/guias/boda-piano.mp3', { bucle: true, volumen: .7 }); }
    sonar('/sounds/guias/paso-uno.mp3', { solo: false });
    if (n > 0) setRitmo((ahora - t0.current) / n / 1000);
    setN(n + 1);
    acabo.current = ahora;
    if (n + 1 === PASOS) sonar('/sounds/guias/aplauso-corto.mp3', { solo: false, volumen: .7 });
  };
  // El que lleva el ritmo suele dar un toque de más: ese no borra el resultado.
  const otra = () => { if (performance.now() - acabo.current < 1500) return; callar(); setN(0); setRitmo(0); };
  const pasos = Math.round(metros / PASO_M), total = pasos * ritmo;
  const dice = !fin ? '' : ritmo < .55 ? 'Vas a paso de metro. Nadie ha podido sacar el móvil. Repite más despacio.' : ritmo < .95 ? 'Un paso normal. Con los nervios se acelera siempre: cuenta con cinco segundos menos.' : ritmo < 1.7 ? 'Tranquilo y bonito. Da tiempo a mirar a los lados.' : 'Muy despacio. Queda solemne, pero en un pasillo largo se hace eterno.';
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#3F6212" titulo="Camina por el pasillo" pegada
      figura={
        <div className="relative w-full overflow-hidden h-64 sm:h-[32rem] lg:h-[46rem]" style={{ overflow: 'hidden' }}>
          <img src="/images/blog/guias/djciv-pasillo.jpg" alt="Pasillo de una boda al aire libre, con sillas y flores a los lados y un altar al fondo" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 45%', transformOrigin: '49% 38%', transform: `scale(${1 + n * .13})`, transition: 'transform .45s ease-out' }} />
          <div className="absolute inset-x-0 bottom-0 flex h-4" aria-hidden>{Array.from({ length: PASOS }, (_, i) => <span key={i} className="flex-1" style={{ background: i < n ? '#FFD84D' : 'rgba(255,255,255,.6)', marginRight: 2 }} />)}</div>
        </div>}
      creditos={<>Contamos {String(PASO_M).replace('.', ',')} metros por paso, que es corto: así se anda con vestido largo. Foto: {enlace('https://www.pexels.com/photo/enchanting-outdoor-wedding-aisle-with-floral-decor-39293732/', 'Pexels')}. En Freesound (CC0): piano de {enlace('https://freesound.org/s/560599/', 'Bigvegie')}, pasos de {enlace('https://freesound.org/people/jedg/sounds/505831/', 'jedg')} y aplauso de {enlace('https://freesound.org/people/Sclolex/sounds/261617/', 'Sclolex')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Toca el botón una vez por paso, al ritmo al que vais a entrar. Son diez.</p>
      {!fin ? <button type="button" onClick={pisa} className="flex items-center justify-center gap-3 py-7 mt-4 text-3xl font-black select-none touch-manipulation" style={am}><Footprints aria-hidden /> {n === 0 ? 'Primer paso' : `Paso ${n + 1}`}</button>
        : <button type="button" onClick={otra} className="flex items-center justify-center gap-3 py-5 mt-4 text-2xl font-black" style={am}><RotateCcw aria-hidden /> Otra vez</button>}
      <div className="flex items-center gap-3 mt-4">
        <button type="button" aria-label="Pasillo más corto" onClick={() => setMetros(m => Math.max(5, m - 1))} className="p-4" style={{ background: '#fff', color: '#3F6212' }}><Minus aria-hidden /></button>
        <p className="text-2xl sm:text-3xl font-black tabular-nums">{metros} metros</p>
        <button type="button" aria-label="Pasillo más largo" onClick={() => setMetros(m => Math.min(60, m + 1))} className="p-4" style={{ background: '#fff', color: '#3F6212' }}><Plus aria-hidden /></button>
      </div>
      <div aria-live="polite" className="min-h-[11rem] mt-4">
        {fin ? <>
          <p className="text-2xl font-black">Tardas</p>
          <p className="text-6xl sm:text-8xl font-black leading-none tabular-nums" style={{ color: '#FFD84D' }}>{mmss(total)}</p>
          <p className="text-lg leading-snug font-bold mt-2">{pasos} pasos. {total < 40 ? `La canción dura tres o cuatro minutos, así que pídele al DJ que empiece por el trozo que os gusta y baje en el ${mmss(total + 5)}.` : `Dile al DJ que baje la música en el ${mmss(total + 5)}.`}</p>
          <p className="text-lg leading-snug mt-2">{dice}</p>
        </> : <p className="text-xl font-bold leading-snug">{n === 0 ? 'Pon también los metros. Si no los sabes, cuenta las filas de sillas: cada una ocupa un metro, más o menos.' : 'Sigue, sin correr.'}</p>}
      </div>
    </MarcoLibre>
  );
}
