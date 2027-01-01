import { useRef, useState } from 'react';
import { Hand, RotateCcw } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Punto = [number, number];
/** Contorno de la rebanada en la foto, de 1000 por 1200. */
const PAN: Punto[] = [[300, 175], [440, 88], [600, 55], [730, 60], [850, 110], [935, 210], [975, 340], [930, 470], [770, 630], [620, 780], [480, 915], [330, 1065], [215, 1155], [120, 1080], [68, 985], [45, 820], [25, 690], [52, 550], [105, 420], [190, 335], [300, 268]];
const dentro = ([x, y]: Punto) => PAN.reduce((si, [xi, yi], i) => { const [xj, yj] = PAN[(i + PAN.length - 1) % PAN.length]; return (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi ? !si : si; }, false);
const CASILLAS = Array.from({ length: 14 * 17 }, (_, i): Punto => [(i % 14) * 72 + 32, Math.floor(i / 14) * 72 + 32]).filter(dentro);
const RADIO = 92, HECHO = 0.93;
const minutos = (s: number) => (s < 90 ? `${Math.round(s)} segundos` : `${Math.round(s / 60)} minutos`);

/** Frotas el tomate en una rebanada de verdad; tu tiempo se multiplica por los invitados. */
export default function PanConTomate({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'pan_tomate');
  const caja = useRef<HTMLDivElement>(null);
  const inicio = useRef(0);
  const frota = useRef(false);
  const puestas = useRef(new Set<number>());
  const [trazos, setTrazos] = useState<string[]>([]);
  const [tomate, setTomate] = useState<Punto>([820, 1040]);
  const [parte, setParte] = useState(0);
  const [segs, setSegs] = useState<number | null>(null);
  const [n, setN] = useState(100);

  const limpia = () => { puestas.current = new Set(); inicio.current = 0; setTrazos([]); setParte(0); setSegs(null); setTomate([820, 1040]); callar(); };
  const moja = (p: Punto, nuevo = false) => {
    setTomate(p);
    if (segs !== null) return;
    if (!inicio.current) inicio.current = Date.now();
    setTrazos(t => (nuevo || !t.length ? [...t, `M${p[0]} ${p[1]}l0 1`] : [...t.slice(0, -1), `${t[t.length - 1]}L${p[0]} ${p[1]}`]));
    CASILLAS.forEach(([x, y], i) => { if (Math.hypot(x - p[0], y - p[1]) < RADIO) puestas.current.add(i); });
    const v = puestas.current.size / CASILLAS.length; setParte(v);
    if (v >= HECHO) { setSegs(Math.max(1, (Date.now() - inicio.current) / 1000)); frota.current = false; callar(); }
  };
  const donde = (e: React.PointerEvent): Punto => { const r = caja.current!.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 1200)]; };
  const pasada = () => {
    if (segs !== null) return;
    sonar('/sounds/guias/pan-tomate.mp3');
    const libre = CASILLAS.filter((_, i) => !puestas.current.has(i))[0]; if (!libre) return;
    const y = libre[1] + 40;
    CASILLAS.filter(c => Math.abs(c[1] - y) < 80).filter((_, i, l) => i === 0 || i === l.length - 1 || i % 2 === 0).sort((a, b) => a[0] - b[0]).forEach((c, i) => moja([c[0], y], i === 0));
  };
  const total = (segs ?? 0) * n * 2;
  return (
    <MarcoPieza zona={zona} color="#B91C1C" foto="cambcn-2" alt="Tomates en rama y dos mitades de tomate sobre una madera oscura" pos="30% 50%" titulo="Pan con tomate para todos"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{segs !== null ? `${segs.toFixed(1).replace('.', ',')} s` : `${Math.min(99, Math.round((parte / HECHO) * 100))} %`}</p>}
      creditos={<>Sonido de {enlace('https://freesound.org/people/ibiles1/sounds/508053/', 'ibiles1')}, en Freesound (CC0). Cuenta con dos rebanadas por invitado y tu tiempo real. Fotos: {enlace('https://www.pexels.com/photo/close-up-of-rustic-sourdough-bread-slice-33988128/', 'Pexels')} y {enlace('https://www.pexels.com/photo/tomatoes-on-branch-and-tomato-halves-on-table-4022100/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">En Barcelona el cóctel sale con pan con tomate. Coge la mitad y frota la rebanada entera. Contamos lo que tardas.</p>
      <div className="flex flex-wrap items-start gap-4 mt-5">
        <div ref={caja} className="relative w-56 sm:w-72 shrink-0 overflow-hidden select-none cursor-grab" style={{ aspectRatio: '1000 / 1200', touchAction: 'none' }}
          onPointerDown={e => { if (segs !== null) return; e.currentTarget.setPointerCapture(e.pointerId); frota.current = true; sonar('/sounds/guias/pan-tomate.mp3', { bucle: true }); moja(donde(e), true); }}
          onPointerMove={e => { if (frota.current) moja(donde(e)); }}
          onPointerUp={() => { frota.current = false; callar(); }} onPointerCancel={() => { frota.current = false; callar(); }}>
          <img src="/images/blog/guias/cambcn-pan.jpg" alt="Una rebanada de pan de payés en la mano" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
          <svg viewBox="0 0 1000 1200" className="absolute inset-0 w-full h-full" style={{ mixBlendMode: 'multiply' }} aria-hidden>
            <clipPath id="pct-pan"><polygon points={PAN.map(p => p.join(',')).join(' ')} /></clipPath>
            <g clipPath="url(#pct-pan)" fill="none" stroke="#EF5A3C" strokeWidth="170" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">{trazos.map((d, i) => <path key={i} d={d} />)}{segs !== null && <polygon points={PAN.map(p => p.join(',')).join(' ')} fill="#EF5A3C" />}</g>
          </svg>
          <img src="/images/blog/guias/cambcn-tomate.webp" alt="" className="absolute w-[24%] -translate-x-1/2 -translate-y-1/2 pointer-events-none drop-shadow-lg" style={{ left: `${tomate[0] / 10}%`, top: `${tomate[1] / 12}%` }} draggable={false} />
        </div>
        <div className="flex sm:flex-col flex-wrap gap-2">
          <button type="button" onClick={pasada} disabled={segs !== null} className="flex items-center gap-2 px-4 py-3 text-base font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}><Hand aria-hidden /> Una pasada</button>
          <button type="button" onClick={limpia} className="flex items-center gap-2 px-4 py-3 text-base font-black" style={{ border: '2px solid #fff', visibility: trazos.length ? 'visible' : 'hidden' }}><RotateCcw aria-hidden /> Otra rebanada</button>
        </div>
      </div>
      <label className="flex justify-between text-base font-bold mt-5" htmlFor="pct-n"><span>Invitados</span><span className="tabular-nums">{n}</span></label>
      <input id="pct-n" type="range" min={20} max={250} step={10} value={n} aria-valuetext={`${n} invitados`} onChange={e => setN(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{segs === null ? (parte > 0.6 ? 'Te quedan las esquinas' : parte ? 'Sigue, sin dejar huecos' : `Vas a hacer ${n * 2} rebanadas`) : `${minutos(total)} frotando`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{segs === null ? 'Dos por persona. Empieza por una.' : total > 1200 ? `Eso, una persona sola y sin parar, para ${n} invitados. Y todavía nadie ha servido una copa.` : `A tu ritmo, ${n} invitados se quedan sin esperar. Pero a la rebanada ochenta se va más despacio.`}</p>
      </div>
    </MarcoPieza>
  );
}
