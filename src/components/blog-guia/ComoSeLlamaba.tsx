import { useEffect, useState } from 'react';
import { Eye, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Dónde está cada cara en la foto, en %, y cómo se llama en el juego. */
const CARAS = [{ x: 21, y: 44 }, { x: 33, y: 36 }, { x: 50, y: 37 }, { x: 67, y: 29 }, { x: 80, y: 37 }];
const MUJER = ['Empar', 'Greta', 'Nieves', 'Olga'], HOMBRE = ['Vicent', 'Marcos', 'Samuel', 'Joan', 'Rubén', 'Tomás'];
const baraja = <T,>(xs: T[]) => xs.map(x => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const SEG = 7;
type Fase = 'nada' | 'mira' | 'pregunta' | 'fin';

/** Cinco personas se presentan, tapas los nombres y tienes que recibirlas por el suyo. */
export default function ComoSeLlamaba({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'como_se_llamaba');
  const [fase, setFase] = useState<Fase>('nada');
  const [nombres, setNombres] = useState<string[]>([]);
  const [orden, setOrden] = useState<number[]>([]);
  const [dichos, setDichos] = useState<(string | null)[]>([null, null, null, null, null]);
  const [quedan, setQuedan] = useState(SEG);

  useEffect(() => {
    if (fase !== 'mira') return;
    if (quedan <= 0) { setFase('pregunta'); return; }
    const id = setTimeout(() => setQuedan(q => q - 1), 1000);
    return () => clearTimeout(id);
  }, [fase, quedan]);

  const empieza = () => {
    medir(); const m = baraja(MUJER), h = baraja(HOMBRE);
    setNombres([m[0], m[1], h[0], h[1], h[2]]); setOrden(baraja([0, 1, 2, 3, 4])); setDichos([null, null, null, null, null]); setQuedan(SEG); setFase('mira'); zona.current?.scrollIntoView({ block: 'start' });
  };
  const toca = orden[dichos.filter(Boolean).length], bien = dichos.filter((d, i) => d && d === nombres[i]).length;
  const dice = (n: string) => {
    const d = [...dichos]; d[toca] = n; setDichos(d); sonar(n === nombres[toca] ? '/sounds/guias/mensaje-llega.mp3' : '/sounds/guias/movil-vibra.mp3');
    if (d.every(Boolean)) setFase('fin');
  };
  const quedanNombres = [...nombres].sort().filter(n => !dichos.includes(n));
  const am = { background: '#FFD84D', color: '#161412' };
  const cartel = fase === 'nada' ? ['Cinco invitados', `Tienes ${SEG} segundos para aprenderte sus nombres.`] : fase === 'mira' ? [`Míralos: ${quedan}`, 'Busca algo de cada uno: las gafas, la barba, el jersey.'] : fase === 'pregunta' ? ['¿Quién es?', 'La persona del círculo amarillo acaba de entrar.']
    : bien === 5 ? ['Los cinco', 'Te llamarán para el año que viene. Casi nadie hace esto.'] : bien >= 3 ? [`${bien} de 5`, 'Bien. Para los de rojo, una lista con foto al lado del ordenador.'] : [`${bien} de 5`, 'Es difícil de verdad. Por eso se pide la lista con cargos y fotos la víspera.'];
  return (
    <MarcoLibre zona={zona} color="#9A3412" titulo="¿Cómo se llamaba?" pegada
      figura={
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '1300 / 754' }}>
          <img src="/images/blog/guias/azali-caras.jpg" alt="Cinco personas de una empresa alrededor de una mesa" className="absolute inset-0 w-full h-full object-cover" />
          {fase !== 'nada' && CARAS.map((c, i) => {
            const d = dichos[i], aqui = fase === 'pregunta' && toca === i;
            return <span key={i} aria-hidden={!aqui} className="absolute -translate-x-1/2 text-center" style={{ left: `${c.x}%`, top: `${c.y}%` }}>
              {aqui && <span className="block mx-auto w-14 h-14 sm:w-28 sm:h-28 rounded-full -translate-y-1/4" style={{ border: '5px solid #FFD84D' }} />}
              {(fase === 'mira' || d) && <span className="block mt-8 sm:mt-24 px-1.5 sm:px-3 py-0.5 sm:py-1 text-sm sm:text-2xl font-black whitespace-nowrap" style={fase === 'mira' ? am : d === nombres[i] ? { background: '#166534', color: '#fff' } : { background: '#fff', color: '#B91C1C' }}>{nombres[i]}</span>}
            </span>;
          })}
        </div>}
      creditos={<>Los nombres son inventados y cambian cada vez. Foto: {enlace('https://www.pexels.com/photo/men-and-women-at-the-office-7794093/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">En un acto de empresa, que te reciban por tu nombre se recuerda más que el canapé.</p>
      <div aria-live="polite" className="min-h-[6.5rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{cartel[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{cartel[1]}</p>
      </div>
      <div className="min-h-[9rem] mt-2">
        {fase === 'pregunta' ? <div className="flex flex-wrap gap-2">{quedanNombres.map(n => <button key={n} type="button" onClick={() => dice(n)} className="px-5 py-4 text-xl font-black" style={{ background: '#fff', color: '#9A3412' }}>{n}</button>)}</div>
          : fase !== 'mira' && <button type="button" onClick={empieza} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={am}>{fase === 'nada' ? <><Eye aria-hidden /> Que se presenten</> : <><RotateCcw aria-hidden /> Otros cinco</>}</button>}
      </div>
    </MarcoLibre>
  );
}
