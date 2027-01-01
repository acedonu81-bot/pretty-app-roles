import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type P = { x: number; y: number };
type Corte = { a: P; b: P; que: 'cae' | 'parte' | 'bien' | 'aire' };
const SUELO = 52, BASE = 78;

/** Los dos trozos que deja una recta al cruzar la caja de 100 x 100. */
function trozos(a: P, b: P) {
  const caja: P[] = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];
  const lado = (p: P) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const mitad = (signo: number) => {
    const sale: P[] = [];
    caja.forEach((p, i) => {
      const q = caja[(i + 1) % 4], lp = lado(p) * signo, lq = lado(q) * signo;
      if (lp >= 0) sale.push(p);
      if (lp * lq < 0) { const t = lp / (lp - lq); sale.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t }); }
    });
    return sale;
  };
  const poli = (ps: P[]) => `polygon(${ps.map(p => `${p.x.toFixed(1)}% ${p.y.toFixed(1)}%`).join(',')})`;
  const m = [mitad(1), mitad(-1)];
  const alto = (ps: P[]) => ps.reduce((s, p) => s + p.y, 0) / (ps.length || 1);
  m.sort((p, q) => alto(p) - alto(q));
  return { arriba: poli(m[0]), abajo: poli(m[1]) };
}
function juzga(a: P, b: P): Corte {
  const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y), alto = Math.min(a.y, b.y);
  const toca = [0, .25, .5, .75, 1].some(t => { const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; return y > 11 && y < BASE && x > (y > SUELO ? 18 : y > 30 ? 24 : 31) && x < (y > SUELO ? 73 : y > 30 ? 66 : 59); });
  return { a, b, que: !toca || dx + dy < 8 ? 'aire' : alto > SUELO - 3 && dy > dx * .8 ? 'bien' : dy > dx * 1.3 ? 'parte' : 'cae' };
}

/** La tarta se corta de verdad con el dedo, con una espada de empuñadura real. Solo vale un corte abajo. */
export default function CortaLaTarta({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'corta_tarta');
  const [desde, setDesde] = useState<P | null>(null);
  const [punta, setPunta] = useState<P>({ x: 46, y: 62 });
  const [corte, setCorte] = useState<Corte | null>(null);
  const caja = useRef<HTMLDivElement>(null);

  const donde = (e: React.PointerEvent): P => { const r = caja.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; };
  const acaba = (a: P, b: P) => {
    const c = juzga(a, b); setPunta(b); setDesde(null);
    if (c.que === 'aire') return;
    setCorte(c); medir(c.que);
    sonar(c.que === 'bien' ? '/sounds/guias/gente-vitorea.mp3' : '/sounds/guias/copas-rotas.mp3', { solo: false });
  };
  const baja = (e: React.PointerEvent) => { if (corte) return; e.currentTarget.setPointerCapture(e.pointerId); const p = donde(e); setDesde(p); setPunta(p); sonar('/sounds/guias/espada-saca.mp3'); };
  const boton = (a: P, b: P) => { setCorte(null); sonar('/sounds/guias/espada-saca.mp3'); acaba(a, b); };
  const t = corte && corte.que !== 'bien' ? trozos(corte.a, corte.b) : null;
  const dice = !corte ? ['Una tarta, una espada', 'Pasa el dedo por donde cortarías. En el vídeo sale a la primera.']
    : corte.que === 'cae' ? ['Se han caído los de arriba', 'Así, de lado, dejas los pisos de arriba sin apoyo. El maître te quita la espada con una sonrisa.']
      : corte.que === 'parte' ? ['La has partido en dos', 'Queda de película, pero dentro hay soportes y se abre entera. Nunca de arriba abajo.']
        : ['Ese es el corte', 'En el piso de abajo, recto y hasta el plato. Otro igual a dos dedos y sale el trozo para la foto.'];
  const am = { background: '#FFD84D', color: '#161412' };
  const tarta = '/images/blog/guias/djtol-tarta.webp';
  const mueve = (estilo: React.CSSProperties) => ({ transition: 'transform .9s cubic-bezier(.5,0,.8,.6)', ...estilo });
  return (
    <MarcoLibre zona={zona} color="#7C2D12" titulo="Corta la tarta" pegada
      figura={
        <div ref={caja} onPointerDown={baja} onPointerMove={e => desde && setPunta(donde(e))} onPointerUp={e => desde && acaba(desde, donde(e))} onPointerCancel={() => setDesde(null)}
          data-corte={corte?.que ?? ''} className="relative mx-auto overflow-hidden touch-none cursor-crosshair select-none h-[22rem] sm:h-[34rem] lg:h-[46rem] max-w-full" style={{ aspectRatio: '1000 / 1153', overflow: 'hidden' }}>
          <img src="/images/blog/guias/djtol-mesa.jpg" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
          {!t && <img src={tarta} alt="Tarta de boda blanca de tres pisos" draggable={false} className="absolute inset-0 w-full h-full" />}
          {t && corte && <>
            <img src={tarta} alt="" draggable={false} className="absolute inset-0 w-full h-full" style={{ clipPath: t.abajo }} />
            <img key={`${corte.a.x}${corte.b.y}`} src={tarta} alt="Un trozo de la tarta se ha movido" draggable={false} className="absolute inset-0 w-full h-full tarta-cae" style={mueve({ clipPath: t.arriba, transformOrigin: '60% 50%', transform: corte.que === 'cae' ? `translate(${corte.b.y >= corte.a.y ? 7 : -7}%, 3%) rotate(${corte.b.y >= corte.a.y ? 7 : -7}deg)` : 'translate(-4%, 0) rotate(-3deg)' })} />
          </>}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden>
            {desde && <path d={`M${desde.x} ${desde.y} L${punta.x} ${punta.y}`} stroke="#B45309" strokeWidth=".8" strokeDasharray="2 1.4" />}
            {corte?.que === 'bien' && <path d={`M${corte.a.x} ${Math.max(SUELO, corte.a.y)} L${corte.b.x} ${Math.min(BASE, corte.b.y)}`} stroke="#8A5A2B" strokeWidth="1.1" />}
          </svg>
          <div className="absolute pointer-events-none" style={{ width: '82%', left: `${punta.x - 5}%`, top: `${punta.y}%`, transform: `translateY(-50%) rotate(${desde ? -4 : -14}deg)`, transformOrigin: '0 50%', filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.35))' }}>
            <img src="/images/blog/guias/djtol-espada.webp" alt="" draggable={false} className="w-full" style={{ transform: 'scaleX(-1)' }} />
          </div>
          <style>{'@keyframes tarta-cae{from{transform:none}}@media (prefers-reduced-motion:no-preference){.tarta-cae{animation:tarta-cae .9s cubic-bezier(.5,0,.8,.6)}}'}</style>
        </div>}
      creditos={<>Fotos: {enlace('https://www.pexels.com/photo/elegant-three-tier-white-wedding-cake-on-gold-stand-34596959/', 'tarta')} y {enlace('https://www.pexels.com/photo/closeup-photo-of-black-hilt-and-brown-sword-1383766/', 'empuñadura')}, en Pexels; la hoja está dibujada. Sonidos de Freesound (CC0): espada de {enlace('https://freesound.org/s/162560/', 'Mediapaja2009')}, vajilla de {enlace('https://freesound.org/people/mrspivey/sounds/805170/', 'mrspivey')} y público de {enlace('https://freesound.org/people/3to1video/sounds/845594/', '3to1video')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">En Toledo se corta con espada. Pasa el dedo por la tarta, o usa los botones.</p>
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={() => boton({ x: 18, y: 40 }, { x: 74, y: 44 })} className="px-4 py-3 text-lg font-black" style={{ background: '#fff', color: '#7C2D12' }}>De lado</button>
        <button type="button" onClick={() => boton({ x: 45, y: 8 }, { x: 46, y: 80 })} className="px-4 py-3 text-lg font-black" style={{ background: '#fff', color: '#7C2D12' }}>De arriba abajo</button>
        <button type="button" onClick={() => boton({ x: 36, y: 52 }, { x: 36, y: 78 })} className="px-4 py-3 text-lg font-black" style={{ background: '#fff', color: '#7C2D12' }}>Solo el piso de abajo</button>
      </div>
      <div aria-live="polite" className="min-h-[8.5rem] mt-5">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
      {corte && <button type="button" onClick={() => { setCorte(null); setPunta({ x: 46, y: 62 }); }} className="self-start flex items-center gap-2 px-6 py-4 text-xl font-black" style={am}><RotateCcw aria-hidden /> Otra tarta</button>}
    </MarcoLibre>
  );
}
