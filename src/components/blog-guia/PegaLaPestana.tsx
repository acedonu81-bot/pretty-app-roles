import { useRef, useState } from 'react';
import { Check, RotateCcw, RotateCw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Dónde tiene que quedar el centro de la tira, en % de la foto, y con qué giro. */
const META = { x: 55, y: 60.5, g: 2 }, INICIO = { x: 62, y: 20, g: -18 };
const rango = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Una tira de pestañas recortada de una foto real: se arrastra, se gira y se pega en un párpado cerrado. */
export default function PegaLaPestana({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'pega_pestana');
  const [p, setP] = useState(INICIO);
  const [pegada, setPegada] = useState(false);
  const caja = useRef<HTMLDivElement>(null), coge = useRef<{ dx: number; dy: number } | null>(null);

  const punto = (e: React.PointerEvent) => { const r = caja.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; };
  const baja = (e: React.PointerEvent) => { if (pegada) return; medir(); e.currentTarget.setPointerCapture(e.pointerId); const q = punto(e); coge.current = { dx: p.x - q.x, dy: p.y - q.y }; };
  const va = (e: React.PointerEvent) => { const c = coge.current; if (!c) return; const q = punto(e); setP(o => ({ ...o, x: rango(q.x + c.dx, 5, 95), y: rango(q.y + c.dy, 5, 90) })); };
  const tecla = (e: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
    if (d && !pegada) { e.preventDefault(); setP(o => ({ ...o, x: rango(o.x + d[0], 5, 95), y: rango(o.y + d[1], 5, 90) })); }
  };
  const gira = (d: number) => { if (!pegada) setP(o => ({ ...o, g: o.g + d })); };
  // La foto enseña unos 30 mm de ojo: cada 1 % son 0,3 mm, más o menos.
  const mm = Math.hypot(p.x - META.x, p.y - META.y) * .3, giro = Math.abs(p.g - META.g);
  const nota = Math.max(0, Math.round(10 - mm * 1.8 - giro * .22));
  const dice = !pegada ? ['Arrastra la tira', 'Con el dedo, hasta la raíz de las pestañas. Gírala hasta que siga la curva.']
    : nota >= 9 ? ['No se nota', 'Ni hueco ni esquina levantada. Ahora, treinta segundos sin abrir el ojo.'] : giro > 7 ? ['Una punta al aire', 'Está torcida. Con el calor, por ahí empieza a despegarse.'] : p.y < META.y - 2 ? ['Queda hueco', 'Se ve piel entre la tira y tus pestañas. Un poco más abajo.'] : p.y > META.y + 2 ? ['Demasiado abajo', 'Así pesa y se te pega al pómulo. Sube a la raíz.'] : mm > 1.2 ? ['Corrida a un lado', 'Una esquina pincha en el lagrimal o se sale por fuera. Por eso se mide y se corta antes.'] : ['Muy cerca', 'En una foto de grupo no se ve. En un primer plano, sí.'];
  const am = { background: '#FFD84D', color: '#161412' }, bl = { background: '#fff', color: '#86198F' };
  return (
    <MarcoLibre zona={zona} color="#86198F" titulo="Pega la pestaña" pegada
      figura={
        <div ref={caja} className="relative mx-auto overflow-hidden w-full max-w-[24rem] sm:max-w-[36rem] lg:max-w-none" style={{ aspectRatio: '1000 / 944', overflow: 'hidden' }}>
          <img src="/images/blog/guias/maqbarna-ojo.jpg" alt="Un ojo cerrado visto muy de cerca, con las pestañas naturales" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
          <div role="slider" tabIndex={0} aria-label="Tira de pestañas, muévela con las flechas" aria-valuenow={Math.round(p.y)} aria-valuemin={5} aria-valuemax={90} onKeyDown={tecla} onPointerDown={baja} onPointerMove={va} onPointerUp={() => { coge.current = null; }} onPointerCancel={() => { coge.current = null; }}
            className="absolute touch-none cursor-grab py-8 -my-8" style={{ width: '82%', left: `${p.x}%`, top: `${p.y}%`, transform: `translate(-50%, 0) rotate(${p.g}deg)`, transformOrigin: '50% 30%' }}>
            <img src="/images/blog/guias/maqbarna-pestana.webp" alt="" draggable={false} className="w-full select-none pointer-events-none" style={{ marginTop: '-9%', filter: pegada ? undefined : 'drop-shadow(0 10px 6px rgba(0,0,0,.35))' }} />
          </div>
        </div>}
      creditos={<>Los milímetros son aproximados. Fotos: {enlace('https://www.pexels.com/photo/closed-eye-of-anonymous-woman-7479963/', 'el ojo')} y {enlace('https://www.pexels.com/photo/false-eyelashes-beside-the-tweezers-on-pink-surface-8558536/', 'las pestañas')}, en Pexels, recortadas por nosotros.</>}>
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" aria-label="Girar a la izquierda" onClick={() => gira(-4)} disabled={pegada} className="p-4 disabled:opacity-50" style={bl}><RotateCcw aria-hidden /></button>
        <button type="button" aria-label="Girar a la derecha" onClick={() => gira(4)} disabled={pegada} className="p-4 disabled:opacity-50" style={bl}><RotateCw aria-hidden /></button>
        {pegada ? <button type="button" onClick={() => { setPegada(false); setP(INICIO); }} className="px-6 py-4 text-xl font-black" style={am}>Otra vez</button>
          : <button type="button" onClick={() => { setPegada(true); sonar(nota >= 9 ? '/sounds/guias/aplauso-corto.mp3' : '/sounds/guias/brocha.mp3'); }} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={am}><Check aria-hidden /> Pegar</button>}
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        {pegada && <p className="text-6xl sm:text-8xl font-black leading-none" style={{ color: '#FFD84D' }}>{nota}<span className="text-2xl sm:text-4xl"> de 10</span></p>}
        <p className="text-3xl sm:text-4xl font-black leading-tight mt-1">{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
      </div>
    </MarcoLibre>
  );
}
