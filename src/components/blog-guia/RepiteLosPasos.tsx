import { useEffect, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const POSES = [
  { id: 'a', n: 'Brazo arriba', f: '6160465' }, { id: 'b', n: 'Rodilla', f: '6160468' },
  { id: 'c', n: 'Brazos abiertos', f: 'portrait-of-woman-wearing-baggy-pants-6160480' }, { id: 'd', n: 'Puños al pecho', f: '6160484' },
];
const otro = (antes?: number): number => { const n = Math.floor(Math.random() * 4); return n === antes ? otro(antes) : n; };
const MAX = 8;
type Fase = 'nada' | 'mira' | 'baila' | 'mal' | 'bien';

/** La bailarina enseña unos pasos al ritmo y los repites; cada vuelta añade uno. */
export default function RepiteLosPasos({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena, golpe } = useMezcla(articulo, 'repite_pasos');
  const [fase, setFase] = useState<Fase>('nada');
  const [serie, setSerie] = useState<number[]>([]);
  const [i, setI] = useState(0);
  const [pose, setPose] = useState(0);

  useEffect(() => {
    if (fase !== 'mira') return;
    if (i >= serie.length) { const id = setTimeout(() => { setI(0); setFase('baila'); }, 700); return () => clearTimeout(id); }
    const id = setTimeout(() => { setPose(serie[i]); setI(k => k + 1); }, i ? 750 : 1000);
    return () => clearTimeout(id);
  }, [fase, i, serie]);
  useEffect(() => { if (!suena && (fase === 'mira' || fase === 'baila')) setFase('nada'); }, [suena, fase]);

  const empieza = async () => {
    const s: number[] = []; for (let k = 0; k < 3; k++) s.push(otro(s[k - 1]));
    await poner([{ id: 'base', src: '/sounds/guias/salsa-base.mp3', volumen: .7 }]);
    setSerie(s); setI(0); setFase('mira'); zona.current?.scrollIntoView({ block: 'start' });
  };
  const baila = (k: number) => {
    setPose(k);
    if (k !== serie[i]) { setFase('mal'); callar(); zona.current?.scrollIntoView({ block: 'start' }); return; }
    if (i + 1 < serie.length) { setI(i + 1); return; }
    if (serie.length >= MAX) { setFase('bien'); void golpe('/sounds/guias/gente-vitorea.mp3', .9); return; }
    setSerie([...serie, otro(serie[serie.length - 1])]); setI(0); setFase('mira');
  };
  const hechos = serie.length - 1;
  const dice = fase === 'nada' ? ['Tres pasos para empezar', 'Míralos y repítelos. Cada vuelta añade uno.'] : fase === 'mira' ? ['Mira', i ? `Paso ${i} de ${serie.length}` : 'Va el primero.'] : fase === 'baila' ? ['Te toca', `Van ${i} de ${serie.length}.`]
    : fase === 'mal' ? [hechos < 3 ? 'A la primera no sale' : `Te has quedado en ${hechos}`, `Tocaba «${POSES[serie[i]].n.toLowerCase()}». Un número de tres minutos tiene decenas, con cinco personas a la vez. Eso son los ensayos.`] : [`${MAX} seguidos`, 'Ya puedes ponerte en la segunda fila. Falta hacerlo sonriendo y con tacones.'];
  const am = { background: '#FFD84D', color: '#161412' }, parado = fase === 'nada' || fase === 'mal' || fase === 'bien';
  return (
    <MarcoLibre zona={zona} color="#6B21A8" titulo="Repite los pasos" pegada
      figura={
        <div className="relative w-full overflow-hidden h-72 sm:h-[34rem] lg:h-[46rem]" style={{ background: '#E4E2DE', overflow: 'hidden' }}>
          {POSES.map((p, k) => <img key={p.id} src={`/images/blog/guias/bailev-${p.id}.jpg`} alt={pose === k ? `Una bailarina en la postura «${p.n.toLowerCase()}»` : ''} className="absolute inset-0 w-full h-full object-contain" style={{ opacity: pose === k ? 1 : 0 }} />)}
          {(fase === 'mira' && i > 0 || fase === 'baila') && <p className="absolute left-3 top-3 sm:left-6 sm:top-6 px-4 py-1 text-3xl sm:text-6xl font-black" style={fase === 'mira' ? am : { background: '#6B21A8', color: '#fff' }}>{fase === 'mira' ? i : `${i}/${serie.length}`}</p>}
        </div>}
      creditos={<>Fotos de Pexels ({POSES.map((p, k) => <span key={p.id}>{k > 0 && ', '}{enlace(`https://www.pexels.com/photo/${p.f}/`, String(k + 1))}</span>)}). Ritmo con bongós de {enlace('https://freesound.org/people/KJose/sounds/610356/', 'KJose')} y claves de {enlace('https://freesound.org/people/sgossner/sounds/373405/', 'sgossner')}, en Freesound (CC0); bajo y piano, programados.</>}>
      <div aria-live="polite" className="min-h-[7rem] mt-3">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-1">{dice[1]}</p>
      </div>
      {parado ? <button type="button" onClick={() => void empieza()} className="self-start flex items-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={am}>{fase === 'nada' ? <><Play aria-hidden /> Con música</> : <><RotateCcw aria-hidden /> Otra vez</>}</button>
        : <div className="grid grid-cols-4 gap-2 mt-2">{POSES.map((p, k) => (
          <button key={p.id} type="button" aria-label={p.n} disabled={fase !== 'baila'} onClick={() => baila(k)} className="disabled:opacity-50" style={{ background: '#E4E2DE', border: '4px solid #FFD84D' }}>
            <img src={`/images/blog/guias/bailev-${p.id}.jpg`} alt="" className="w-full h-28 sm:h-44 object-cover" style={{ objectPosition: '50% 30%' }} />
          </button>))}</div>}
    </MarcoLibre>
  );
}
