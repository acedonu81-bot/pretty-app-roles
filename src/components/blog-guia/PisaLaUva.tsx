import { useRef, useState } from 'react';
import { Footprints, RotateCcw } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const PASOS = 12;
const QUE: [number, string, string][] = [
  [84, 'Paso de baile lento', 'A este ritmo va el primer baile y poco más. Para empezar la pista, sube.'],
  [104, 'Paso de reguetón', 'Aquí viven el reguetón y mucha rumba. Se baila sin sudar y con la copa en la mano.'],
  [119, 'Paso de funk y de pop', 'El ritmo que levanta a los de cincuenta. Buen sitio para abrir la fiesta.'],
  [132, 'Paso de house', 'Pista llena y chaquetas en las sillas. Para la una de la madrugada, no para el café.'],
  [999, 'Paso de correr el encierro', 'Así no aguanta nadie tres canciones seguidas. Guárdalo para el final y para uno solo.'],
];

/** Pisas la uva alternando los pies y tu paso marca a qué velocidad suena la música. */
export default function PisaLaUva({ articulo }: { articulo: string }) {
  const { zona, poner, callar } = useMezcla(articulo, 'pisa_uva');
  const pisada = useSonidos(articulo, 'pisa_uva_pie');
  const [n, setN] = useState(0);
  const [pie, setPie] = useState<'izq' | 'der' | ''>('');
  const [bpm, setBpm] = useState(0);
  const tiempos = useRef<number[]>([]);
  const fin = n >= PASOS;

  const pisa = (p: 'izq' | 'der') => {
    if (fin || p === pie) return;
    pisada.sonar(`/sounds/guias/uva-${p}.mp3`);
    tiempos.current.push(performance.now());
    const t = tiempos.current.slice(-9), k = n + 1;
    const b = t.length > 1 ? Math.round(60000 / ((t[t.length - 1] - t[0]) / (t.length - 1))) : 0;
    setPie(p); setN(k); setBpm(b);
    if (k === PASOS) void poner([{ id: 'm', src: '/sounds/guias/funk-110.mp3', volumen: .8, ritmo: Math.min(1.6, Math.max(.55, b / 110)) }]);
  };
  const otra = () => { callar(); tiempos.current = []; setN(0); setPie(''); setBpm(0); };
  const [, nombre, consejo] = QUE.find(q => bpm <= q[0])!;
  const boton = (p: 'izq' | 'der', t: string) => (
    <button type="button" onClick={() => pisa(p)} aria-label={t} className="flex flex-col items-center gap-1 py-6 text-lg sm:text-xl font-black touch-manipulation select-none transition-transform active:translate-y-1"
      style={{ background: pie === p ? '#D8B4D8' : '#FFD84D', color: '#161412' }}><Footprints aria-hidden size={32} style={{ transform: p === 'izq' ? 'scaleX(-1)' : undefined }} /> {t}</button>
  );
  return (
    <MarcoPieza zona={zona} color="#4A1942" foto="djlog-uva" alt="Unos pies descalzos pisando uva negra dentro de un cubo" pos="50% 48%" titulo="Pisa la uva"
      sobre={<div className="absolute inset-x-0 bottom-0 transition-[height] duration-300 pointer-events-none" style={{ height: `${n / PASOS * 62}%`, background: 'linear-gradient(rgba(104,16,62,.35), rgba(74,8,48,.94) 45%)' }}>
        {n > 0 && <span className="absolute left-4 bottom-3 text-lg font-black">Mosto: {n} de {PASOS}</span>}
      </div>}
      creditos={<>Pisadas de {enlace('https://freesound.org/people/JelloApocalypse/sounds/802616/', 'JelloApocalypse')}; música con bucles de {enlace('https://freesound.org/people/josefpres/sounds/483627/', 'josefpres')} y {enlace('https://freesound.org/people/CVLTIV8R/sounds/687974/', 'CVLTIV8R')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/a-person-stomping-on-the-grapes-in-the-basket-3842607/', 'Pexels')}. La franja de ritmos es orientativa.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Un pie y luego el otro, doce veces. Tu paso decide a qué velocidad suena la música.</p>
      {fin ? <button type="button" onClick={otra} className="self-start flex items-center gap-2 mt-5 px-6 py-5 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><RotateCcw aria-hidden /> Pisar otra vez</button>
        : <div className="grid grid-cols-2 gap-3 mt-5 sm:max-w-md">{boton('izq', 'Izquierdo')}{boton('der', 'Derecho')}</div>}
      <p className="text-6xl sm:text-7xl font-black mt-5 tabular-nums leading-none" style={{ color: '#FFD84D' }}>{bpm || '0'} <span className="text-xl sm:text-2xl">golpes por minuto</span></p>
      <div aria-live="polite" className="min-h-[7rem] mt-3">
        <p className="text-2xl sm:text-3xl font-black">{fin ? nombre : n ? 'Sigue, sin parar' : 'Empieza con el que quieras'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fin ? consejo : n ? 'Mantén el paso: cuenta la media.' : 'Pisa al ritmo al que te gustaría bailar.'}</p>
      </div>
    </MarcoPieza>
  );
}
