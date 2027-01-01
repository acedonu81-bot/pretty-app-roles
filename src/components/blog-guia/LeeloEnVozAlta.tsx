import { useEffect, useRef, useState } from 'react';
import { Minus, Play, Plus, Square } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const TEXTO = 'Buenas tardes a todos y gracias por venir. Me llamo Marta y voy a estar con vosotros hasta las nueve. Hoy no venimos a ver gráficos. Venimos a contar qué ha pasado este año, a dar tres premios y a cenar. Por ese orden. Va a hablar primero Andrés, que lleva veinte años en el almacén y nunca ha querido subir a un escenario. Le hemos prometido que son cuatro minutos. Así que os pido una cosa: móviles en silencio, ojos aquí y un aplauso de los que se oyen en la calle.'.split(' ');

/** Un teleprónter de verdad: lees en alto, ajustas la velocidad y sabes cuántas palabras te caben. */
export default function LeeloEnVozAlta({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'leelo_alto');
  const [ppm, setPpm] = useState(140);
  const [n, setN] = useState(-1);
  const [lee, setLee] = useState(false);
  const caja = useRef<HTMLDivElement>(null), va = useRef<HTMLSpanElement>(null);
  const fin = n >= TEXTO.length;

  useEffect(() => {
    if (!lee) return;
    const fuera = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setLee(false); });
    if (caja.current) fuera.observe(caja.current);
    const punto = n >= 0 && /[.:]$/.test(TEXTO[n] ?? '');
    const id = setTimeout(() => { if (n + 1 >= TEXTO.length) { setLee(false); setN(TEXTO.length); sonar('/sounds/guias/aplauso-corto.mp3'); } else setN(n + 1); }, 60000 / ppm * (punto ? 1.8 : .93));
    return () => { clearTimeout(id); fuera.disconnect(); };
  }, [lee, n, ppm, sonar]);
  useEffect(() => { const c = caja.current, s = va.current; if (c && s) c.scrollTop = s.offsetTop - c.clientHeight * .38; }, [n]);

  const empieza = () => { medir(); if (lee) { setLee(false); return; } if (fin) setN(-1); setLee(true); };
  const cambia = (d: number) => { medir(); setPpm(p => Math.min(200, Math.max(90, p + d))); };
  const dice = ppm < 115 ? ['Muy despacio', 'Para una frase importante va bien. Cinco minutos así se hacen largos.'] : ppm < 155 ? ['Se te entiende', 'Aquí está casi toda la gente que habla bien en público.'] : ppm < 175 ? ['Vas rápido', 'El fondo de la sala empieza a perderse. Haz pausas.'] : ['Anuncio de la radio', 'Nadie se va a acordar de nada. Quita frases, no corras.'];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#1E3A8A" titulo="Léelo en voz alta" pegada
      figura={
        <div className="relative w-full h-64 sm:h-[30rem] lg:h-[40rem] overflow-hidden">
          <img src="/images/blog/guias/presen-escena.jpg" alt="Un hombre habla con un micrófono en un escenario" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 15%' }} />
          <div ref={caja} tabIndex={0} aria-label="Texto para leer" className="absolute inset-x-3 sm:inset-x-10 bottom-3 sm:bottom-10 h-[10.5rem] sm:h-72 overflow-hidden px-4 sm:px-6" style={{ background: 'rgba(255,255,255,.95)', color: '#1E3A8A', overflow: 'hidden' }}>
            <p className="text-2xl sm:text-4xl font-black leading-snug py-4 sm:py-6">{TEXTO.map((p, i) => <span key={i} ref={i === n ? va : undefined} style={i === n ? { background: '#FFD84D' } : { opacity: i < n ? .3 : 1 }}>{p} </span>)}</p>
          </div>
        </div>}
      creditos={<>El texto es nuestro. Entre 130 y 150 palabras por minuto es lo que suele recomendarse para un discurso, según {enlace('https://www.omnicalculator.com/es/vida-cotidiana/calculadora-palabras-por-minuto', 'Omni Calculator')}. Aplauso de {enlace('https://freesound.org/people/Sclolex/sounds/261617/', 'Sclolex')} (CC0). Foto: {enlace('https://www.pexels.com/photo/man-speaking-in-front-of-an-audience-with-microphone-29708270/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Dale y sigue la palabra amarilla, hablando como si hubiera doscientas personas.</p>
      <div className="flex flex-wrap items-center gap-3 mt-5">
        <button type="button" onClick={empieza} className="flex items-center gap-2 px-6 py-5 text-xl font-black" style={am}>{lee ? <><Square aria-hidden /> Parar</> : <><Play aria-hidden /> {n > 0 && !fin ? 'Seguir' : 'Empezar'}</>}</button>
        <button type="button" onClick={() => cambia(-10)} aria-label="Más despacio" className="p-5" style={{ background: '#fff', color: '#1E3A8A' }}><Minus aria-hidden /></button>
        <button type="button" onClick={() => cambia(10)} aria-label="Más deprisa" className="p-5" style={{ background: '#fff', color: '#1E3A8A' }}><Plus aria-hidden /></button>
      </div>
      <p className="text-5xl sm:text-7xl font-black mt-5 leading-none tabular-nums" style={{ color: '#FFD84D' }}>{ppm} <span className="text-lg sm:text-2xl">palabras por minuto</span></p>
      <div aria-live="polite" className="min-h-[8rem] mt-3">
        <p className="text-2xl sm:text-3xl font-black">{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
        <p className="text-lg leading-snug font-bold mt-2">A este paso, un discurso de cinco minutos son {ppm * 5} palabras.</p>
      </div>
    </MarcoLibre>
  );
}
