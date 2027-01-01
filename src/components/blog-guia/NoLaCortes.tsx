import { useEffect, useRef, useState } from 'react';
import { Play, Zap } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Segundos de la grabación: las tres coplas y los respiros que hay entre ellas. */
const COPLAS = [[3.6, 16.5], [17.1, 30], [30.6, 39]] as const;
const FIN = 39, TOTAL = 41.5, MARGEN = 1.1;
type Final = '' | 'copla' | 'respiro' | 'ole' | 'tarde';

/** Suenan unas palmas por sevillanas y tienes que meter el reguetón justo cuando acaban. */
export default function NoLaCortes({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'sevillana');
  const audio = useRef<HTMLAudioElement | null>(null);
  const [suena, setSuena] = useState(false);
  const [final, setFinal] = useState<Final>('');
  const [cuando, setCuando] = useState(0);
  useEffect(() => () => { if (audio.current) audio.current.onended = null; }, []);
  const empieza = () => {
    setFinal(''); setSuena(true);
    const a = sonar('/sounds/guias/sevillanas.mp3'); audio.current = a;
    a.onended = () => { setSuena(false); setCuando(TOTAL); setFinal('tarde'); };
    a.onpause = () => { if (!a.ended) setSuena(false); };
  };
  const corta = () => {
    const t = audio.current?.currentTime ?? 0;
    setCuando(t); setSuena(false);
    setFinal(t >= FIN - 0.25 ? 'ole' : COPLAS.some(([, f]) => t >= f - 0.2 && t < f + MARGEN) ? 'respiro' : 'copla');
    sonar('/sounds/guias/vecino-regueton.mp3', { volumen: 0.85 });
  };
  const n = COPLAS.filter(([ini]) => cuando >= ini).length || 1;
  return (
    <MarcoPieza zona={zona} color="#9A3412" foto="djsev-1" alt="Una bailaora de flamenco baila en la plaza de España de Sevilla rodeada de gente" pos="50% 30%" titulo="No la cortes a la mitad"
      creditos={<>Palmas por sevillanas de {enlace('https://commons.wikimedia.org/wiki/File:Palmas_sevillanas_(flamenco_clapping),_160_BPM.ogg', 'Santiago Sánchez Cifuentes')}, en Wikimedia Commons (CC0), recortadas. Foto: {enlace('https://www.pexels.com/photo/woman-dancing-in-front-of-a-crowd-27110973/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">La pista está bailando sevillanas y te toca poner reguetón. Mételo justo cuando acabe la sevillana, ni antes ni después.</p>
      <div className="flex flex-wrap gap-2 mt-5">
        <button type="button" onClick={empieza} disabled={suena} className="flex items-center gap-2 px-5 py-3 text-lg font-black disabled:opacity-50" style={{ background: '#fff', color: '#161412' }}><Play aria-hidden /> {suena ? 'Están bailando' : final ? 'Otra sevillana' : 'Que suenen las palmas'}</button>
        <button type="button" onClick={corta} disabled={!suena} className="flex items-center gap-2 px-6 py-3 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}><Zap aria-hidden /> Meter el reguetón</button>
      </div>
      <div className="mt-6" style={{ visibility: final ? 'visible' : 'hidden' }} aria-hidden={!final}>
        <div className="relative h-12" style={{ background: 'rgba(255,255,255,.18)' }}>
          {COPLAS.map(([a, b], i) => <span key={a} className="absolute inset-y-0 flex items-center justify-center text-sm font-black" style={{ left: `${(a / TOTAL) * 100}%`, width: `${((b - a) / TOTAL) * 100}%`, background: '#FED7AA', color: '#161412' }}>{i + 1}.ª copla</span>)}
          <span className="absolute -inset-y-2 w-1.5" style={{ left: `calc(${Math.min(99, (cuando / TOTAL) * 100)}% - 3px)`, background: '#FFD84D', outline: '2px solid #161412' }} />
        </div>
        <p className="text-sm mt-3">La raya amarilla es cuando la cortaste.</p>
      </div>
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{final === 'ole' ? 'Olé. Nadie ha perdido el paso' : final === 'respiro' ? `Era un respiro, quedaban ${3 - n === 1 ? 'una copla' : 'dos coplas'}` : final === 'copla' ? 'Los has dejado con el brazo en alto' : final === 'tarde' ? 'Se han ido a la barra' : suena ? 'Escucha y cuenta' : 'Una sevillana son tres coplas'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{final === 'ole' ? 'Y encima el corte seco del final te hace de entrada para el siguiente tema.' : final === 'respiro' ? 'Entre copla y copla las palmas paran medio segundo. Ahí se dan la vuelta y siguen.' : final === 'copla' ? `Ibas por la ${n}.ª. Quien baila sabe cuántas le quedan, y te va a mirar mal.` : final === 'tarde' ? 'Después del remate tienes un par de segundos. Si no entra nada, la pista se vacía.' : 'Entre una y otra hay un respiro muy corto que engaña. El final de verdad es más largo.'}</p>
      </div>
    </MarcoPieza>
  );
}
