import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { CACHES_HUMOR, CASOS_HUMOR, HUMOR } from '@/data/cachesHumor';
import { euros } from '@/data/tarifasDj';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

/** El deslizador va de 200 a 20.000 € y cada paso multiplica: si no, los precios bajos no se podrían elegir. */
const aPrecio = (p: number) => { const n = 200 * 100 ** (p / 100); const r = n < 1000 ? 50 : n < 5000 ? 100 : 500; return Math.round(n / r) * r; };
const dinero = (n: number) => `${euros(Math.round(n))} €`;
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Seis actuaciones reales pagadas con dinero público: dices cuánto y sale lo que pone el contrato. */
export default function CuantoCobro({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'cuanto_cobro');
  const [n, setN] = useState(0);
  const [p, setP] = useState(35);
  const [dicho, setDicho] = useState(false);
  const [cerca, setCerca] = useState(0);
  const fin = n >= CASOS_HUMOR.length;
  const c = CASOS_HUMOR[Math.min(n, CASOS_HUMOR.length - 1)];
  const digo = aPrecio(p), veces = Math.max(digo / c.precio, c.precio / digo);
  const juicio = veces < 1.25 ? '¿Eres su mánager?' : veces < 1.8 ? 'Te has acercado.' : digo > c.precio ? 'Te has pasado de generoso.' : 'Con eso no le pagas ni el viaje.';
  const di = () => { setDicho(true); if (veces < 1.8) setCerca(x => x + 1); sonar('/sounds/guias/remate-bateria.mp3'); };
  const otra = () => { setDicho(false); setP(35); setN(x => x + 1); };
  const deNuevo = () => { setN(0); setCerca(0); setP(35); setDicho(false); };
  return (
    <MarcoPieza zona={zona} color="#5B21B6" foto="humcob-2" alt="Una pareja se ríe a carcajadas durante la cena" pos="45% 40%" titulo="¿Cuánto cobró?"
      sobre={dicho && !fin ? <p className="absolute left-0 bottom-0 px-4 py-2 text-3xl sm:text-5xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{dinero(c.precio)}</p> : undefined}
      creditos={<>Contratos públicos de Cataluña, con IVA: {CASOS_HUMOR.map((x, i) => <span key={x.url + i}>{i ? ', ' : ''}{enlace(x.url, x.donde.split(',')[0])}</span>)}. Remate de batería de {enlace('https://freesound.org/people/FREE_SOUND_ENTERTAINMENT/sounds/561937/', 'FREE_SOUND_ENTERTAINMENT')}, en Freesound (CC BY 3.0). Foto: {enlace('https://www.pexels.com/photo/man-and-woman-laughing-11368690/', 'Pexels')}.</>}>
      {!fin ? <>
        <p className="text-lg sm:text-xl leading-snug mt-3">Son actuaciones de verdad y el precio está en su contrato. Di el tuyo antes de mirar.</p>
        <p className="text-sm font-bold mt-5">{n + 1} de {CASOS_HUMOR.length}</p>
        <p className="text-2xl sm:text-3xl font-black leading-tight" style={{ color: '#FFD84D' }}>{c.que}</p>
        <p className="text-lg font-bold mt-1">{c.donde}, {c.cuando}</p>
        <label className="flex justify-between items-baseline text-base font-bold mt-5" htmlFor="hum-p"><span>Yo digo</span><span className="text-3xl font-black tabular-nums">{dinero(digo)}</span></label>
        <input id="hum-p" type="range" min={0} max={100} value={p} disabled={dicho} aria-valuetext={dinero(digo)} onChange={e => setP(Number(e.target.value))} className="w-full h-9" style={{ accentColor: '#FFD84D' }} />
        <div className="min-h-[9.5rem] mt-3" aria-live="polite">
          {dicho && <><p className="text-2xl font-black">{juicio} Fueron {dinero(c.precio)}</p><p className="text-lg leading-snug font-bold mt-1">{c.dice}</p></>}
        </div>
        <button type="button" onClick={dicho ? otra : di} className="self-start flex items-center gap-2 px-7 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{dicho ? <>{n + 1 < CASOS_HUMOR.length ? 'Otra' : 'Ver cómo ha ido'}<ArrowRight size={20} aria-hidden /></> : 'Ver el contrato'}</button>
      </> : <>
        <p className="text-6xl font-black mt-5" style={{ color: '#FFD84D' }}>{cerca} de {CASOS_HUMOR.length}</p>
        <p className="text-xl font-bold mt-1">{cerca >= 4 ? 'Tienes buen ojo. Ya puedes pedir presupuesto.' : 'Normal: casi nadie sabe lo que cuesta hacer reír.'}</p>
        <p className="text-lg leading-snug mt-4">Miramos {CACHES_HUMOR.length} contratos como estos. La mitad costó menos de {HUMOR.mitad} y la otra mitad, más. Lo que separa al primero del último no es la gracia: es la fama.</p>
        <button type="button" onClick={deNuevo} className="self-start flex items-center gap-2 mt-6 px-7 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}><RotateCcw size={20} aria-hidden />Otra vez</button>
      </>}
    </MarcoPieza>
  );
}
