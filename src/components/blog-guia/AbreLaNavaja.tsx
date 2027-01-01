import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const CLIC = '/sounds/guias/navaja-clic.mp3';
const azar = (menos?: number): number => { const n = 3 + Math.floor(Math.random() * 5); return n === menos ? azar(menos) : n; };

/** Una navaja de Albacete que se abre con el dedo: suena un clic en cada muelle y hay que contarlos. */
export default function AbreLaNavaja({ articulo }: { articulo: string }) {
  const { zona, poner, golpe } = useMezcla(articulo, 'abre_navaja');
  const [a, setA] = useState(0);
  const [n, setN] = useState(() => 5);
  const [dicho, setDicho] = useState<number | null>(null);
  const caja = useRef<HTMLDivElement>(null), max = useRef(0), coge = useRef(false), listo = useRef(false), id = useRef(0);
  const abierta = a >= 178;

  useEffect(() => () => clearInterval(id.current), []);
  const arranca = () => { if (!listo.current) { listo.current = true; void poner([]).then(() => golpe(CLIC, 0)); } };
  /** Lleva la hoja a `g` grados; los muelles ya pasados no vuelven a sonar. */
  const lleva = (g: number) => {
    const v = Math.max(max.current, Math.min(180, g));
    for (let i = 1; i <= n; i++) { const m = i * 180 / (n + .15); if (max.current < m && v >= m) void golpe(CLIC, .9); }
    if (v >= 176 && max.current < 176) zona.current?.scrollIntoView({ block: 'start' });
    max.current = v; setA(v >= 176 ? 180 : v);
  };
  const mueve = (e: React.PointerEvent) => {
    if (!coge.current) return;
    const r = caja.current!.getBoundingClientRect(), dx = e.clientX - r.left - r.width * .53, dy = e.clientY - r.top - r.height * .74;
    let g = 180 - Math.atan2(-dy, dx) * 180 / Math.PI; if (g > 200) g = dx > 0 ? 180 : 0;
    if (g - max.current < 70) lleva(g);
  };
  const sola = () => {
    arranca(); clearInterval(id.current); const t0 = performance.now(), desde = max.current;
    id.current = window.setInterval(() => { const g = desde + (performance.now() - t0) / 1000 * 62; lleva(g); if (g >= 180) clearInterval(id.current); }, 16);
  };
  const otra = () => { clearInterval(id.current); max.current = 0; setA(0); setDicho(null); setN(azar(n)); };
  const dice = !abierta ? [a ? 'Sigue' : 'Arrastra la hoja', a ? 'Cuenta los clics hasta el final.' : 'Desde la punta, hacia arriba y al otro lado. O pulsa el botón y escucha.']
    : dicho === null ? ['¿Cuántos han sonado?', 'Cada clic es una muesca donde la hoja se para.'] : dicho === n ? [`${n}, eso es`, n >= 6 ? 'Con seis o siete ya se oye desde la otra punta de la barra.' : 'Buen oído. Así empieza también un DJ: contando.']
      : [`Eran ${n}`, `Has contado ${dicho}. Ábrela más despacio y los separas mejor.`];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#3F4A1E" titulo="Cuenta los muelles" pegada
      figura={
        <div ref={caja} data-a={a.toFixed(0)} onPointerDown={e => { if (abierta) return; e.currentTarget.setPointerCapture(e.pointerId); clearInterval(id.current); arranca(); coge.current = true; }} onPointerMove={mueve} onPointerUp={() => { coge.current = false; }} onPointerCancel={() => { coge.current = false; }}
          className="relative w-full overflow-hidden touch-none select-none cursor-grab" style={{ aspectRatio: '1400 / 980', background: '#E9DFC8', overflow: 'hidden' }}>
          <div className="absolute inset-x-0" style={{ top: '74%', height: `${212 / 980 * 100}%`, marginTop: `${-75 / 1400 * 100}%` }}>
            <img src="/images/blog/guias/djalb-hoja.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" style={{ clipPath: 'inset(0 0 0 54.6%)', transformOrigin: '53.2% 35.4%', transform: `rotate(${a - 180}deg)` }} />
            <img src="/images/blog/guias/djalb-mango.webp" alt="Navaja de Albacete con mango de asta y remates de metal" draggable={false} className="absolute inset-0 w-full h-full" style={{ filter: 'drop-shadow(0 5px 5px rgba(60,40,10,.35))' }} />
          </div>
        </div>}
      creditos={<>El número de muelles cambia cada vez; la de la foto tiene los suyos. Navaja de {enlace('https://commons.wikimedia.org/wiki/File:Navaja_de_Albacete.jpg', 'Ad crumenam')} (CC BY-SA 4.0), recortada en dos piezas para que gire. El clic es un trinquete grabado por {enlace('https://freesound.org/s/854140/', 'Oldome')}, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Las antiguas avisaban al abrirse: un clic por cada muelle.</p>
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
      {!abierta ? <button type="button" onClick={sola} className="self-start flex items-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={am}><Volume2 aria-hidden /> Abrirla despacio</button>
        : dicho === null ? <div className="grid grid-cols-5 gap-2 mt-2">{[3, 4, 5, 6, 7].map(k => <button key={k} type="button" onClick={() => { setDicho(k); zona.current?.scrollIntoView({ block: 'start' }); }} className="py-4 text-2xl font-black" style={{ background: '#fff', color: '#3F4A1E' }}>{k}</button>)}</div>
          : <button type="button" onClick={otra} className="self-start flex items-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={am}><RotateCcw aria-hidden /> Otra navaja</button>}
    </MarcoLibre>
  );
}
