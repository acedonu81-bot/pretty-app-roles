import { useRef, useState } from 'react';
import { RotateCcw, Wind } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Los mechones de la foto que se sueltan con aire: centro y radio, en %, y hacia dónde se van. */
const MECHONES = [
  { x: 60, y: 30, r: 15, a: 7, que: 'el rizo de arriba' }, { x: 83, y: 40, r: 14, a: 11, que: 'el lado derecho' }, { x: 74, y: 63, r: 15, a: 10, que: 'los rizos de abajo' },
  { x: 52, y: 55, r: 13, a: 6, que: 'el centro' }, { x: 19, y: 56, r: 12, a: -9, que: 'el mechón de la cara' }, { x: 32, y: 20, r: 13, a: -4, que: 'la coronilla' },
];
const HORQUILLAS = 6;

/** Un recogido de verdad visto por detrás: clavas seis horquillas y abres la terraza a ver qué aguanta. */
export default function PonLasHorquillas({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'pon_horquillas');
  const [pon, setPon] = useState<{ x: number; y: number }[]>([]);
  const [aire, setAire] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const sujeta = (m: typeof MECHONES[number]) => pon.some(p => Math.hypot(p.x - m.x, p.y - m.y) < m.r);
  const sueltos = MECHONES.filter(m => !sujeta(m));

  const clava = (x: number, y: number) => { if (aire || pon.length >= HORQUILLAS) return; setPon(p => [...p, { x, y }]); sonar('/sounds/guias/contador.mp3'); };
  const toca = (e: React.MouseEvent) => { const r = caja.current!.getBoundingClientRect(); clava((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };
  const abre = () => { setAire(true); sonar('/sounds/guias/galerna-viento.mp3', { bucle: true }); };
  const otra = () => { callar(); setAire(false); setPon([]); };
  const lista = sueltos.map(m => m.que), am = { background: '#FFD84D', color: '#161412' };
  const dice = !aire ? [`Quedan ${HORQUILLAS - pon.length}`, pon.length ? 'Repártelas. Dos juntas sujetan lo mismo que una.' : 'Toca el pelo donde las pondrías.']
    : sueltos.length === 0 ? ['Aguanta entero', 'Seis bien puestas valen por veinte al azar. Ahora, laca y a la terraza.'] : [sueltos.length === 1 ? 'Se suelta uno' : `Se sueltan ${sueltos.length}`, `Con aire se va ${lista.length > 1 ? `${lista.slice(0, -1).join(', ')} y ${lista[lista.length - 1]}` : lista[0]}.`];
  return (
    <MarcoLibre zona={zona} color="#0E5A6B" titulo="Abre la terraza" pegada
      figura={
        <div ref={caja} onClick={toca} className="relative mx-auto overflow-hidden w-full max-w-[21rem] sm:max-w-[36rem] lg:max-w-none aspect-square cursor-crosshair" style={{ overflow: 'hidden' }}>
          <img src="/images/blog/guias/maqbenid-pelo.jpg" alt="Recogido de novia rubio con rizos y un tocado de perlas, visto por detrás" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
          {aire && sueltos.map(m => <img key={m.que} src="/images/blog/guias/maqbenid-pelo.jpg" alt="" aria-hidden draggable={false} className="absolute inset-0 w-full h-full object-cover mechon" style={{ maskImage: `radial-gradient(circle at ${m.x}% ${m.y}%, #000 ${m.r * .55}%, transparent ${m.r * 1.15}%)`, WebkitMaskImage: `radial-gradient(circle at ${m.x}% ${m.y}%, #000 ${m.r * .55}%, transparent ${m.r * 1.15}%)`, transformOrigin: `${m.x - 12}% ${m.y - 8}%`, ['--a' as string]: `${m.a}deg` }} />)}
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden>
            {pon.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) rotate(35)`}><path d="M-1 4 L-1 -3 A1 1 0 0 1 1 -3 L1 4" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" /><path d="M-1 4 L-1 -3 A1 1 0 0 1 1 -3 L1 4" fill="none" stroke="#3B2314" strokeWidth=".8" strokeLinecap="round" /></g>)}
            {aire && sueltos.map(m => <circle key={m.que} cx={m.x} cy={m.y} r={m.r * .8} fill="none" stroke="#FFD84D" strokeWidth=".8" strokeDasharray="2 1.5" />)}
          </svg>
          <style>{'@keyframes mechon{0%,100%{transform:rotate(calc(var(--a)*.35)) translate(1%,0)}50%{transform:rotate(var(--a)) translate(4%,-2%)}}.mechon{transform:rotate(var(--a)) translate(3%,-1%)}@media (prefers-reduced-motion:no-preference){.mechon{animation:mechon 1.1s ease-in-out infinite}}'}</style>
        </div>}
      creditos={<>Los seis mechones los hemos marcado nosotros. Foto: {enlace('https://www.pexels.com/photo/rear-view-of-weeding-hair-hair-style-9941096/', 'Pexels')}. Viento de {enlace('https://freesound.org/s/656680/', 'Kinoton')}, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">La fiesta es en un ático frente al mar. Tienes seis horquillas y luego se abre la puerta.</p>
      <div aria-live="polite" className="min-h-[7.5rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {!aire && <button type="button" onClick={abre} disabled={!pon.length} className="flex items-center gap-2 px-6 py-4 text-xl font-black disabled:opacity-50" style={am}><Wind aria-hidden /> Abrir la puerta</button>}
        {!aire && pon.length < HORQUILLAS && <button type="button" onClick={() => { const m = MECHONES[(pon.length * 2) % 6]; clava(m.x + pon.length, m.y); }} className="px-5 py-4 text-lg font-black" style={{ background: '#fff', color: '#0E5A6B' }}>Poner una por mí</button>}
        {(aire || pon.length > 0) && <button type="button" onClick={otra} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={aire ? am : { background: '#fff', color: '#0E5A6B' }}><RotateCcw aria-hidden /> Quitarlas</button>}
      </div>
    </MarcoLibre>
  );
}
