import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Loncha = { mm: number; seg: number };
/** La forma de la loncha: siempre la misma, girada un poco. */
const FORMA = 'polygon(3% 46%,9% 26%,24% 13%,42% 9%,57% 17%,72% 28%,85% 42%,95% 54%,97% 67%,84% 80%,62% 88%,41% 95%,20% 90%,7% 74%)';
const CIEN = 100 * 5;

/** Se corta pasando el dedo por la pieza: despacio sale fina y se lee el menú a través. */
export default function CortaElJamon({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'corta_jamon');
  const [x, setX] = useState<number | null>(null);
  const [l, setL] = useState<Loncha | null>(null);
  const [corto, setCorto] = useState(false);
  const r = useRef({ x0: 0, t0: 0 });

  const pos = (e: React.PointerEvent) => { const b = e.currentTarget.getBoundingClientRect(); return Math.max(0, Math.min(100, (e.clientX - b.left) / b.width * 100)); };
  const corta = (seg: number) => { setL({ mm: Math.max(.8, Math.min(6, 2.2 / seg)), seg }); setCorto(false); };
  const baja = (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); const p = pos(e); r.current = { x0: p, t0: performance.now() }; setX(p); sonar('/sounds/guias/cuchillo-corta.mp3', { bucle: true }); };
  const sube = (e: React.PointerEvent) => {
    if (x === null) return;
    const hecho = Math.abs(pos(e) - r.current.x0) / 100, seg = (performance.now() - r.current.t0) / 1000;
    setX(null); callar();
    if (hecho < .45) { setCorto(true); return; }
    corta(seg / hecho);
  };
  const boton = (seg: number) => { sonar('/sounds/guias/cuchillo-corta.mp3'); setTimeout(callar, seg * 1000); corta(seg); };
  const fina = l && l.mm < 1.3, gorda = l && l.mm > 2.6;
  const horas = l ? (CIEN * (l.seg + 4)) / 3600 : 0;
  const cuanto = horas < 1 ? `${Math.round(horas * 60)} minutos` : `${Math.floor(Math.round(horas * 60) / 60)} h ${Math.round(horas * 60) % 60} min`;
  const dice = corto ? ['Te has quedado a medias', 'De lado a lado, en una sola pasada.'] : !l ? ['Pasa el dedo por la pieza', 'De lado a lado. Cuanto más despacio, más fina.']
    : gorda ? [`${l.mm.toFixed(1).replace('.', ',')} milímetros`, 'Eso es un filete. El menú ha desaparecido debajo.'] : fina ? [`${l.mm.toFixed(1).replace('.', ',')} milímetros`, 'Se lee el menú a través. Así se corta.'] : [`${l.mm.toFixed(1).replace('.', ',')} milímetros`, 'Se come bien. Un poco más lento y se transparenta.'];
  const bl = { background: '#fff', color: '#7C2D12' };
  return (
    <MarcoLibre zona={zona} color="#7C2D12" titulo="Corta una loncha" pegada
      figura={
        <div className="relative w-full overflow-hidden h-72 sm:h-[32rem] lg:h-[46rem]" style={{ overflow: 'hidden' }}>
          <div className="absolute left-1/2 top-1/2" style={{ width: 'max(142%, 34rem)', aspectRatio: '1200 / 1097', transform: 'translate(-58%, -40%)' }}>
            <img src="/images/blog/guias/djhue-jamon.jpg" alt="Unas manos cortan jamón en lonchas sobre una tabla redonda" draggable={false} className="absolute inset-0 w-full h-full" />
            <div data-corte onPointerDown={baja} onPointerMove={e => x !== null && setX(pos(e))} onPointerUp={sube} onPointerCancel={() => { setX(null); callar(); }}
              className="absolute cursor-ew-resize select-none" style={{ left: '36%', width: '54%', top: '24%', height: '34%', touchAction: 'pan-y', border: l || x !== null ? 'none' : '3px dashed #FFD84D' }}>
              {x !== null && <span aria-hidden className="absolute top-[8%] bottom-[8%] w-1.5" style={{ left: `${x}%`, background: 'linear-gradient(#fff,#B8BDC2)', boxShadow: '0 0 6px rgba(0,0,0,.6)' }} />}
            </div>
          </div>
        </div>}
      creditos={<>El grosor sale de lo que tardas en cruzar la pieza. Las cuentas son nuestras: cinco lonchas por invitado y cuatro segundos para colocar cada una. Foto: {enlace('https://www.pexels.com/photo/a-person-slicing-meat-11315262/', 'Pexels')}. Cuchillo de {enlace('https://freesound.org/s/487030/', 'RobertWedderburn')}, en Freesound (CC0), que en realidad está cortando pan.</>}>
      <div aria-live="polite" className="min-h-[6.5rem] mt-3">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-1">{dice[1]}</p>
      </div>
      <div className="relative mt-3 px-5 py-4 text-center font-serif overflow-hidden" style={{ background: '#FFFDF7', color: '#3B1A0C', overflow: 'hidden' }}>
        <p className="text-sm">Carmen y Luis</p><p className="text-xl font-bold">Menú de boda</p>
        <p className="leading-relaxed">Gamba blanca de la costa<br />Choco con habas<br />Presa ibérica con castañas<br />Milhojas de crema</p>
        {l && <img key={`${l.mm}${l.seg}`} src="/images/blog/guias/djhue-loncha.jpg" alt={fina ? 'Loncha fina que deja ver el menú' : 'Loncha que tapa el menú'} className="absolute loncha" style={{ left: '8%', top: '14%', width: '84%', height: '76%', clipPath: FORMA, opacity: Math.min(1, .5 + (l.mm - .8) * .26), transform: 'rotate(-3deg)' }} />}
        <style>{'@keyframes loncha{from{transform:translateY(-60%) rotate(8deg);opacity:0}}@media (prefers-reduced-motion:no-preference){.loncha{animation:loncha .5s ease-out}}'}</style>
      </div>
      {l && <p className="text-lg sm:text-xl leading-snug font-bold mt-3">A este ritmo, el jamón para cien invitados son {cuanto} de un cortador.</p>}
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={() => boton(2.6)} className="px-4 py-3 text-lg font-black" style={bl}>Cortar despacio</button>
        <button type="button" onClick={() => boton(.5)} className="px-4 py-3 text-lg font-black" style={bl}>Con prisa</button>
        {l && <button type="button" aria-label="Quitar la loncha" onClick={() => setL(null)} className="px-4 py-3" style={{ background: '#FFD84D', color: '#161412' }}><RotateCcw aria-hidden /></button>}
      </div>
    </MarcoLibre>
  );
}
