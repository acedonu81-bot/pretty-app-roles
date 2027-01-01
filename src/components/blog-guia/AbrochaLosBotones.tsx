import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Por dónde baja la fila de botones en la foto, en % de ancho y alto. */
const LINEA = [[57.6, 8.3], [57.3, 11.7], [58.2, 23.5], [58.2, 31.8], [56.3, 39.8], [54.8, 47.6], [53, 55.5], [50.4, 62.8], [48.3, 70.1], [47.1, 77.2], [45.1, 83.9], [43.4, 91.2], [42.6, 95]];
const en = (y: number) => { const i = Math.max(1, LINEA.findIndex(p => p[1] >= y)); const [a, b] = [LINEA[i - 1], LINEA[i]]; return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); };
const N = 12;
/** De abajo arriba. */
const BOTONES = Array.from({ length: N }, (_, i) => { const y = 91.2 - i * 7.53; return { x: en(y), y }; });

/** La espalda de un vestido de novia real, abierta: se abrocha botón a botón y se mide lo que tardas. */
export default function AbrochaLosBotones({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'abrocha_botones');
  const [n, setN] = useState(0);
  const [fallos, setFallos] = useState(0);
  const [aviso, setAviso] = useState(false);
  const [seg, setSeg] = useState(0);
  const t0 = useRef(0);
  const fin = n === N;

  useEffect(() => {
    if (!n || fin) return;
    const id = setInterval(() => setSeg((performance.now() - t0.current) / 1000), 100);
    return () => clearInterval(id);
  }, [n, fin]);

  const toca = (i: number) => {
    if (fin || i < n) return;
    if (n === 0 && !t0.current) { t0.current = performance.now(); sonar('/sounds/guias/boda-piano.mp3', { bucle: true, volumen: .6 }); }
    if (i > n) { setAviso(true); setFallos(f => f + 1); setN(Math.max(0, n - 2)); return; }
    setAviso(false); setN(n + 1);
    if (n + 1 === N) { setSeg((performance.now() - t0.current) / 1000); sonar('/sounds/guias/aplauso-corto.mp3'); }
  };
  const otra = () => { t0.current = 0; setN(0); setFallos(0); setSeg(0); setAviso(false); };
  const min = Math.max(2, Math.round(seg / N * 40 / 60 * 3));
  const gap = (i: number) => (i < n ? 0 : Math.min(1, (i - n + 1) / 6) * 15);
  const ys = BOTONES.map((b, i) => ({ ...b, g: gap(i) }));
  const abierto = ys.filter(b => b.g > 0);
  const base = n > 0 ? ys[n - 1] : { x: 43, y: 93 };
  const borde = (lado: number) => abierto.map(b => `${b.x + lado * b.g / 2} ${b.y}`);
  const arriba = abierto.length ? abierto[abierto.length - 1] : null;
  const hueco = arriba && `M${base.x} ${base.y} L${borde(-1).join(' L')} L${arriba.x - arriba.g / 2 - .6} 4 L${arriba.x + arriba.g / 2 + .6} 4 L${borde(1).reverse().join(' L')} Z`;
  const dice = aviso ? ['Te has saltado uno', 'Dos atrás. Con cuarenta botones, esto pasa siempre al final y con prisa.']
    : fin ? [`${seg.toFixed(0)} segundos, ${N} botones`, `${fallos ? '' : 'Sin un solo fallo. '}Un vestido puede llevar cuarenta, con presilla y uñas largas: cuenta con ${min} minutos.`]
      : n ? [`${seg.toFixed(0)} s`, `Llevas ${n} de ${N}. Los de arriba tiran más.`] : ['De abajo arriba', 'Toca el primero, el de la cintura, y ve subiendo sin saltarte ninguno.'];
  return (
    <MarcoLibre zona={zona} color="#831843" titulo="Abrocha el vestido" pegada
      figura={
        <div data-n={n} className="relative mx-auto overflow-hidden h-[22rem] sm:h-[34rem] lg:h-[46rem] max-w-full select-none" style={{ aspectRatio: '900 / 1055', overflow: 'hidden' }}>
          <img src="/images/blog/guias/estbod-botones.jpg" alt="Espalda de un vestido de novia de tul con una fila larga de botones forrados" draggable={false} className="absolute inset-0 w-full h-full" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden>
            {hueco && <path d={hueco} fill="#E8C4AC" stroke="#FFFDF9" strokeWidth=".9" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 1px rgba(120,70,50,.45))' }} />}
          </svg>
          {ys.map((b, i) => (
            <button key={i} type="button" aria-label={`Botón ${i + 1}${i < n ? ', abrochado' : ''}`} onPointerDown={() => toca(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(i); } }}
              className="absolute w-20 sm:w-28 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center" style={{ left: `${b.x + b.g / 2}%`, top: `${b.y}%`, height: '7%' }}>
              <span className="block w-4 h-4 sm:w-6 sm:h-6 rounded-full" style={{ background: i < n ? '#FFD84D' : 'radial-gradient(circle at 35% 30%, #fff, #E6DCD2)', boxShadow: '0 1px 3px rgba(80,40,30,.6)', outline: i === n && !fin ? '3px solid #831843' : undefined, outlineOffset: 2 }} />
            </button>))}
        </div>}
      creditos={<>La apertura está dibujada encima; la espalda y los botones son de una foto de {enlace('https://www.pexels.com/photo/back-view-of-a-woman-in-her-white-dress-10152716/', 'Pexels')}. Los minutos salen de tu tiempo: suponemos que un botón con presilla cuesta el triple que un toque. En Freesound (CC0), piano de {enlace('https://freesound.org/s/560599/', 'Bigvegie')} y aplauso de {enlace('https://freesound.org/people/Sclolex/sounds/261617/', 'Sclolex')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Este trabajo también es de la estilista. Alguien tiene que hacerlo, y la madre suele estar llorando.</p>
      <div aria-live="polite" className="min-h-[9rem] mt-5">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
      {n > 0 && <button type="button" onClick={otra} className="self-start flex items-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}><RotateCcw aria-hidden /> Desde el principio</button>}
    </MarcoLibre>
  );
}
