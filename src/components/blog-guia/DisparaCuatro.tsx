import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const POSES = 8, CAMBIO = 90;
/** Cada pose es un recorte de la misma hoja de 4 por 2. */
const recorte = (i: number) => ({ backgroundImage: 'url(/images/blog/guias/fotoma-poses.jpg)', backgroundSize: '400% 200%', backgroundPosition: `${((i % 4) / 3) * 100}% ${i > 3 ? 100 : 0}%` });
const DESCRIBE = ['gafas y labios de cartón', 'copa de cartón y pajarita', 'copa en alto', 'sombrero de copa', 'botella de cartón', 'mirada de galán', 'gafas y cara seria', 'gafas y bigote'];

/** Un fotomatón de verdad: la gente cambia de pose y tú disparas cuatro veces. */
export default function DisparaCuatro({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'dispara_cuatro');
  const [pose, setPose] = useState(0);
  const [tira, setTira] = useState<number[]>([]);
  const [segs, setSegs] = useState(0);
  const [flash, setFlash] = useState(0);
  const inicio = useRef(0);
  const llena = tira.length === 4;

  useEffect(() => {
    if (llena) return;
    const t = setInterval(() => setPose(p => (p + 1) % POSES), 750);
    return () => clearInterval(t);
  }, [llena]);

  const dispara = () => {
    if (llena) return;
    sonar('/sounds/guias/fotomaton-clic.mp3');
    if (!tira.length) inicio.current = Date.now();
    if (tira.length === 3) setSegs(Math.max(1, Math.round((Date.now() - inicio.current) / 1000)));
    setTira([...tira, pose]); setFlash(f => f + 1);
  };
  const grupos = Math.floor(10800 / (segs + CAMBIO));
  const repes = 4 - new Set(tira).size;
  return (
    <MarcoPieza zona={zona} color="#86198F" foto="fotoma-3" alt="Dos amigos ponen caras con pipas y una botella de cartón delante de una cortina dorada" pos="40% 40%" titulo="Cuatro disparos y a la tira"
      creditos={<>Obturador de {enlace('https://freesound.org/people/artem_uanety/sounds/745483/', 'artem_uanety')}, en Freesound (CC0). La cuenta de grupos usa tu tiempo y {CAMBIO} segundos para que salgan unos, elijan gafas y entren otros. Fotos: {enlace('https://www.pexels.com/photo/candid-men-using-photobooth-props-6519361/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">No paran de cambiar de postura. Dispara cuando te guste lo que ves.</p>
      <div className="flex items-start gap-4 mt-5">
        <div className="relative w-44 sm:w-60 shrink-0" style={{ aspectRatio: '4 / 5', ...recorte(llena ? tira[3] : pose) }} role="img" aria-label={`En la cabina: ${DESCRIBE[llena ? tira[3] : pose]}`}>
          {flash > 0 && <div key={flash} className="absolute inset-0 bg-white pointer-events-none" style={{ animation: 'dc-flash .35s ease-out forwards' }} />}
        </div>
        <div className="grid gap-1.5 p-1.5 pb-5 w-[4.6rem] sm:w-[5.8rem]" style={{ background: '#fff' }} aria-label={`Tu tira: ${tira.length} de 4 fotos`} role="img">
          {[0, 1, 2, 3].map(i => <div key={i} style={{ aspectRatio: '1', backgroundColor: '#E9D5EC', ...(tira[i] === undefined ? {} : recorte(tira[i])), ...(tira[i] === undefined ? {} : { backgroundPosition: `${((tira[i] % 4) / 3) * 100}% ${tira[i] > 3 ? 92 : 4}%` }) }} />)}
        </div>
      </div>
      <style>{'@keyframes dc-flash{from{opacity:.95}to{opacity:0}}'}</style>
      <div className="flex flex-wrap gap-2 mt-5">
        <button type="button" onClick={dispara} disabled={llena} className="flex items-center gap-2 px-6 py-3 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}><Camera aria-hidden /> Disparar</button>
        {tira.length > 0 && <button type="button" onClick={() => { setTira([]); setSegs(0); }} className="flex items-center gap-2 px-4 py-3 text-base font-black" style={{ border: '2px solid #fff' }}><RotateCcw aria-hidden /> Otra tira</button>}
      </div>
      <div aria-live="polite" className="min-h-[8.5rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{!llena ? (tira.length ? (tira.length === 3 ? 'Te queda 1' : `Te quedan ${4 - tira.length}`) : 'La cortina está abierta') : `Tira hecha en ${segs} ${segs === 1 ? 'segundo' : 'segundos'}`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{!llena ? 'En una boda nadie avisa. La cabina dispara sola y sale lo que sale.' : `${repes ? 'Has repetido gente, que también pasa. ' : ''}A este ritmo, en 3 horas entran ${grupos} grupos. Si cada uno pide una copia por persona, no alquiles por número de fotos.`}</p>
      </div>
    </MarcoPieza>
  );
}
