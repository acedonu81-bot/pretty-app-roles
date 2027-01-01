import { useEffect, useState, type MouseEvent } from 'react';
import { Eye, Flag, Play, RefreshCw } from 'lucide-react';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const src = (n: number) => `/images/blog/guias/mago-mesa${n ? `-${n}` : ''}.jpg`;
/** Centro del cambio y radio, en % del ancho y el alto de la foto. */
const RONDAS = [
  { x: 52, y: 51, rx: 10, ry: 13, que: 'Una flor blanca se vuelve rosa', nota: 'Está en el centro de la mesa y es lo más grande que hay.' },
  { x: 27.5, y: 71.5, rx: 7, ry: 10, que: 'Falta una cuchara', nota: 'Estaba sola en medio del mantel. Nadie cuenta las cucharas.' },
  { x: 83.2, y: 37.3, rx: 9, ry: 8, que: 'Falta un cuchillo', nota: 'Brilla, es largo y aun así cuesta. Estabas mirando las copas.' },
  { x: 61.8, y: 49.6, rx: 5, ry: 8, que: 'El 9 de la mesa se convierte en un 6', nota: 'Lo has leído y no te has dado cuenta de que lo leías al revés.' },
];
const FOTO = 560, TAPA = 140;
const quieto = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Dos fotos casi iguales que se turnan con un parpadeo: hay que encontrar lo que cambia. */
export default function QueHaCambiado({ articulo }: { articulo: string }) {
  const { zona, medir } = useSonidos(articulo, 'que_ha_cambiado');
  const [ronda, setRonda] = useState(0);
  const [fase, setFase] = useState<'nada' | 'busca' | 'visto' | 'rinde'>('nada');
  const [paso, setPaso] = useState(0);
  const [desde, setDesde] = useState(0);
  const [segs, setSegs] = useState<number[]>([]);
  const [fallo, setFallo] = useState<{ x: number; y: number } | null>(null);
  const [manual] = useState(quieto);
  const r = RONDAS[ronda], ultima = ronda === RONDAS.length - 1;

  useEffect(() => {
    if (fase !== 'busca' || manual) return;
    const id = setTimeout(() => setPaso(p => (p + 1) % 4), paso % 2 ? TAPA : FOTO);
    return () => clearTimeout(id);
  }, [fase, paso, manual]);
  useEffect(() => { if (fase !== 'nada') [0, ronda + 1, Math.min(ronda + 2, 4)].forEach(n => { new Image().src = src(n); }); }, [fase, ronda]);

  const arranca = (n: number) => { medir(); setRonda(n); if (!n) setSegs([]); setFallo(null); setPaso(0); setDesde(Date.now()); setFase('busca'); };
  const toca = (e: MouseEvent<HTMLDivElement>) => {
    if (fase !== 'busca') return;
    const c = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - c.left) / c.width) * 100, y = ((e.clientY - c.top) / c.height) * 100;
    if (Math.abs(x - r.x) <= r.rx && Math.abs(y - r.y) <= r.ry) { setSegs([...segs, Math.max(1, Math.round((Date.now() - desde) / 1000))]); setFallo(null); setFase('visto'); }
    else setFallo({ x, y });
  };
  const fin = fase === 'visto' || fase === 'rinde';
  const s = segs[segs.length - 1];
  const otra = paso === 2 || paso === 3;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#3730A3', color: '#fff' }}>
      <div className="grid lg:grid-cols-[3fr_2fr] lg:items-center max-w-[110rem] mx-auto">
        <div className="relative overflow-hidden max-lg:portrait:sticky max-lg:portrait:top-0 max-lg:portrait:z-10" onClick={toca} style={{ aspectRatio: '3 / 2', cursor: fase === 'busca' ? 'crosshair' : undefined, background: '#E4DCCF' }}>
          <img src={src(0)} alt="Mesa redonda de boda vista desde arriba, con velas, hortensias blancas, copas, cubiertos y servilletas" className="absolute inset-0 w-full h-full" style={{ visibility: fin || fase === 'nada' || (!otra && paso % 2 === 0) ? 'visible' : 'hidden' }} />
          {fase !== 'nada' && <img src={src(ronda + 1)} alt="" className="absolute inset-0 w-full h-full" style={{ visibility: fin || (otra && paso % 2 === 0) ? 'visible' : 'hidden', animation: fin ? 'qh-va 2s steps(1) infinite' : undefined }} />}
          {fallo && fase === 'busca' && <span className="absolute w-8 h-8 rounded-full pointer-events-none" style={{ left: `${fallo.x}%`, top: `${fallo.y}%`, transform: 'translate(-50%,-50%)', border: '3px solid #B91C1C' }} />}
          {fin && <span className="absolute rounded-full pointer-events-none" style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.rx * 2}%`, height: `${r.ry * 2}%`, transform: 'translate(-50%,-50%)', border: '4px solid #C026D3' }} />}
        </div>
        <style>{'@keyframes qh-va{0%{opacity:1}50%{opacity:0}}'}</style>
        <div className="px-4 sm:px-8 lg:px-12 py-6">
          <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Hay algo que cambia. ¿Lo ves?</h2>
          <p className="text-lg sm:text-xl leading-snug mt-3">Son dos fotos que se turnan. Toca en la mesa lo que es distinto.</p>
          <div className="flex flex-wrap gap-2 mt-5">
            {fase === 'busca' ? <>
              {manual && <button type="button" onClick={() => setPaso(p => (p === 0 ? 2 : 0))} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}><Eye aria-hidden /> Ver la otra foto</button>}
              <button type="button" onClick={() => { setFallo(null); setFase('rinde'); }} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={{ border: '2px solid #fff' }}><Flag aria-hidden /> Me rindo</button>
            </> : <button type="button" onClick={() => arranca(fase === 'nada' || ultima ? 0 : ronda + 1)} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{fase === 'nada' ? <><Play aria-hidden /> Empezar</> : ultima ? <><RefreshCw aria-hidden /> Desde el principio</> : <><Play aria-hidden /> Otra más difícil</>}</button>}
          </div>
          <div aria-live="polite" className="min-h-[9rem] mt-5">
            <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{fase === 'nada' ? 'Parece fácil' : fase === 'busca' ? (fallo ? 'Ahí está todo igual' : `Mesa ${ronda + 1} de ${RONDAS.length}`) : fase === 'visto' ? `Visto en ${s} ${s === 1 ? 'segundo' : 'segundos'}` : 'Estaba aquí'}</p>
            <p className="text-lg leading-snug font-bold mt-1">{fase === 'nada' ? 'Son cuatro mesas. La primera se ve enseguida.' : fase === 'busca' ? 'Ve por zonas. Si miras la mesa entera, no sale.' : `${r.que}. ${r.nota}${ultima ? ` Has encontrado ${segs.length} de 4. Un mago vive de esto: lo tienes delante y miras a otro lado.` : ''}`}</p>
          </div>
          <p className="text-xs leading-relaxed mt-4">Se llama ceguera al cambio: con un parpadeo en medio, cuesta ver hasta lo evidente. Lo contaron {enlace('https://doi.org/10.1111/j.1467-9280.1997.tb00427.x', 'Rensink, O’Regan y Clark')} en 1997. Foto: {enlace('https://www.pexels.com/photo/round-dining-table-2306282/', 'Pexels')}, retocada para que falten cosas.</p>
        </div>
      </div>
    </section>
  );
}
