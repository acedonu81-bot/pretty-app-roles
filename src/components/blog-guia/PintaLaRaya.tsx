import { useEffect, useRef, useState } from 'react';
import { Eraser, PenLine, Volume2, VolumeX } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Fuerza de la mascletà grabada, de 0 a 9, cada cuarto de segundo. */
const FUERZA = '1222223333233343322344455443333456545567999998766666555554332234322122221122222222122110';
const GUIA = 'M318 424 C372 366 440 322 530 302 S 706 300 790 352 S 930 372 1090 282';
type Punto = [number, number];
const trazo = (p: Punto[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

/** Pintas la raya sobre un ojo de verdad mientras suena una mascletà que te mueve la mano. */
export default function PintaLaRaya({ articulo }: { articulo: string }) {
  const { zona, sonar, callar, medir } = useSonidos(articulo, 'raya_ojo');
  const guia = useRef<SVGPathElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const pintando = useRef(false);
  const puntos = useRef<Punto[]>([]);
  const cuadro = useRef(0);
  const [raya, setRaya] = useState('');
  const [punta, setPunta] = useState<Punto | null>(null);
  const [suena, setSuena] = useState(false);
  const [mm, setMm] = useState<number | null>(null);
  const [falta, setFalta] = useState(false);
  const [ella, setElla] = useState(false);

  useEffect(() => () => cancelAnimationFrame(cuadro.current), []);
  const fuerza = () => { const a = audio.current; return a && !a.paused ? Number(FUERZA[Math.floor(a.currentTime * 4)] ?? 0) : 0; };
  const borra = () => { cancelAnimationFrame(cuadro.current); puntos.current = []; pintando.current = false; setRaya(''); setPunta(null); setMm(null); setFalta(false); setElla(false); };
  const anade = (x: number, y: number, pulso: number) => {
    const f = fuerza() * pulso;
    const p: Punto = [x + (Math.random() - 0.5) * f, y + (Math.random() - 0.5) * f * 2];
    puntos.current.push(p); setPunta(p); setRaya(trazo(puntos.current));
  };
  const cuenta = () => {
    const g = guia.current, p = puntos.current;
    if (!g || p.length < 6) { borra(); return; }
    const xs = p.map(q => q[0]);
    if (Math.max(...xs) < 980 || Math.min(...xs) > 460) { setFalta(true); return; }
    const l = g.getTotalLength(), m = Array.from({ length: 90 }, (_, i) => g.getPointAtLength((l * i) / 89));
    const d = p.reduce((s, [x, y]) => s + Math.min(...m.map(q => Math.hypot(q.x - x, q.y - y))), 0) / p.length;
    setFalta(false); setMm((d * 30) / 640); // el ojo mide 640 puntos en la foto y unos 30 mm en la cara
  };
  const donde = (e: React.PointerEvent): Punto => {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 1200, ((e.clientY - r.top) / r.height) * 744];
  };
  const mascleta = () => {
    if (suena) { callar(); setSuena(false); return; }
    const a = sonar('/sounds/guias/mascleta.mp3'); a.onended = () => setSuena(false); audio.current = a; setSuena(true);
  };
  const pintaElla = () => {
    const g = guia.current; if (!g) return;
    borra(); medir(); setElla(true);
    const l = g.getTotalLength(); let i = 0;
    const paso = () => { const q = g.getPointAtLength((l * i) / 70); anade(q.x, q.y, 0.7); if (i++ < 70) cuadro.current = requestAnimationFrame(paso); else cuenta(); };
    paso();
  };
  const bien = mm !== null && mm < 0.5;
  return (
    <MarcoPieza zona={zona} color="#9F1239" foto="maqval-1" alt="Una maquilladora pinta la raya del ojo a una clienta con los ojos cerrados" pos="50% 40%" titulo="Pinta la raya a las dos de la tarde"
      creditos={<>Mascletà del 11 de marzo de 2013 grabada en la plaza por {enlace('https://freesound.org/people/bpayri/sounds/195213/', 'bpayri')}, en Freesound (CC BY 4.0), recortada. Los milímetros son una cuenta aproximada para un ojo de 3 centímetros. Fotos: {enlace('https://www.pexels.com/photo/cosmetician-doing-makeup-7585308/', 'Pexels')} y {enlace('https://www.pexels.com/photo/a-close-up-shot-of-an-eyes-with-colorful-eyeshadow-7290125/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Es la hora de la mascletà y la invitada tiene prisa. Sigue los puntos con el dedo, del lagrimal hacia fuera.</p>
      <div className="relative mt-5 overflow-hidden select-none">
        <img src="/images/blog/guias/maqval-ojo.jpg" alt="Un ojo gris muy de cerca, con sombra rosa y amarilla, sin raya" className="block w-full" draggable={false} />
        <svg ref={svg} viewBox="0 0 1200 744" className="absolute inset-0 w-full h-full cursor-crosshair" style={{ touchAction: 'pan-y' }} aria-hidden
          onPointerDown={e => { borra(); medir(); e.currentTarget.setPointerCapture(e.pointerId); pintando.current = true; anade(...donde(e), 5.5); }}
          onPointerMove={e => { if (pintando.current) anade(...donde(e), 5.5); }}
          onPointerUp={() => { if (pintando.current) { pintando.current = false; cuenta(); } }}
          onPointerCancel={() => { if (pintando.current) borra(); }}>
          <path ref={guia} d={GUIA} fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeDasharray="1 24" opacity={raya ? 0.55 : 1} />
          {!raya && <circle cx="318" cy="424" r="20" fill="#FFD84D" stroke="#161412" strokeWidth="5" />}
          <path d={raya} fill="none" stroke="#161412" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
          {punta && mm === null && <circle cx={punta[0]} cy={punta[1]} r="13" fill="#FFD84D" />}
        </svg>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={mascleta} aria-pressed={suena} className="flex items-center gap-2 px-5 py-3 text-base font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />} {suena ? 'Callar la mascletà' : 'Que empiece la mascletà'}</button>
        <button type="button" onClick={pintaElla} className="flex items-center gap-2 px-4 py-3 text-base font-black" style={{ border: '2px solid #fff' }}><PenLine aria-hidden /> Que la pinte ella</button>
        {raya && <button type="button" onClick={borra} className="flex items-center gap-2 px-4 py-3 text-base font-black"><Eraser aria-hidden /> Borrar</button>}
      </div>
      <div aria-live="polite" className="min-h-[7rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{falta ? 'Se ha quedado corta' : mm === null ? (suena ? 'Ahora, pinta' : 'Primero sin ruido, si quieres') : `${mm.toFixed(1).replace('.', ',')} milímetros de desvío`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{falta ? 'La raya va desde el lagrimal hasta pasar la última pestaña. Otra vez.' : mm === null ? 'Con los petardos, la mano se te va cuando más fuerte suena.' : ella ? 'Apoya la mano en la mejilla y espera a que pase lo gordo. Ese es el truco.' : bien ? 'Limpia. Puedes montar la silla en plena calle.' : 'Se nota. En marzo, pide la cita antes de las dos o después de y diez.'}</p>
      </div>
    </MarcoPieza>
  );
}
