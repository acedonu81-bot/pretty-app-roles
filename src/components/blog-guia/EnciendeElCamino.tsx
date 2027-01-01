import { useState, type MouseEvent } from 'react';
import { Lightbulb, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Luz = { x: number; y: number };
/** El camino de la foto en tantos por ciento: abajo el coche, al fondo la finca. */
const CAMINO: Luz[] = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return { x: 46 + 9 * t, y: 96 - 30 * t ** .75 }; });
const radio = (y: number) => 2.4 + Math.max(0, y - 66) * .13;
const MAX = 8;
/** La foto es 3:2, así que lo vertical pesa menos. */
const alumbra = (l: Luz, p: Luz) => Math.hypot(l.x - p.x, (l.y - p.y) / 1.5) < radio(l.y);

/** La boira de Lleida: hay que poner luces para que los invitados encuentren la finca. */
export default function EnciendeElCamino({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'enciende_camino');
  const [luces, setLuces] = useState<Luz[]>([]);
  const vistos = CAMINO.filter(p => luces.some(l => alumbra(l, p))).length, pct = Math.round(vistos / CAMINO.length * 100);
  const llega = pct >= 95, agotadas = luces.length >= MAX && !llega;
  const pon = (l: Luz) => {
    if (llega || agotadas) return;
    const n = [...luces, l]; setLuces(n);
    const todo = CAMINO.every(p => n.some(q => alumbra(q, p)));
    sonar(todo ? '/sounds/guias/gente-vitorea.mp3' : '/sounds/guias/contador.mp3');
  };
  const toca = (e: MouseEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); pon({ x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }); };
  const siguiente = () => { const p = CAMINO.findIndex(q => !luces.some(l => alumbra(l, q))); if (p >= 0) pon(CAMINO[Math.min(CAMINO.length - 1, p + 1)]); };
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#334155" titulo="Que encuentren la finca" pegada
      figura={
        <div className="relative w-full aspect-[3/2] lg:aspect-auto lg:h-[38rem] overflow-hidden">
          {/* El marco de dentro guarda la proporción de la foto: las luces caen donde se toca. */}
          <div onClick={toca} className="absolute top-0 left-1/2 h-full aspect-[3/2] -translate-x-1/2 cursor-pointer">
            <img src="/images/blog/guias/djlle-niebla.jpg" alt="Carretera estrecha entre árboles, de noche y con niebla" width={1200} height={800} className="absolute inset-0 w-full h-full" style={{ filter: 'brightness(1.5)' }} />
            <svg viewBox="0 0 150 100" className="absolute inset-0 w-full h-full" aria-hidden>
              <defs>
                <radialGradient id="claro"><stop offset="0" stopColor="#000" /><stop offset=".55" stopColor="#000" stopOpacity=".9" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
                <radialGradient id="foco"><stop offset="0" stopColor="#FFF7D6" /><stop offset=".25" stopColor="#FFD84D" stopOpacity=".75" /><stop offset="1" stopColor="#FFB020" stopOpacity="0" /></radialGradient>
                <mask id="boira"><rect width="150" height="100" fill="#fff" />{luces.map((l, i) => <circle key={i} cx={l.x * 1.5} cy={l.y} r={radio(l.y) * 2.9} fill="url(#claro)" />)}</mask>
              </defs>
              <rect width="150" height="100" fill="#D5DAE0" opacity={llega ? .25 : .94} mask="url(#boira)" style={{ transition: 'opacity 1s' }} />
              {luces.map((l, i) => <circle key={i} cx={l.x * 1.5} cy={l.y} r={radio(l.y) * 1.1} fill="url(#foco)" />)}
            </svg>
          </div>
        </div>}
      creditos={<>Foto: {enlace('https://www.pexels.com/photo/gray-asphalt-road-between-bare-trees-6494672/', 'Pexels')}, no es de Lleida; la niebla de encima la hemos puesto nosotros. Clic de {enlace('https://freesound.org/s/664698/', 'revdrmr')} y gente de {enlace('https://freesound.org/people/3to1video/sounds/845594/', '3to1video')} en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Es enero y no se ve nada. Toca la foto para ir dejando farolillos desde el coche hasta el fondo.</p>
      <div className="flex flex-wrap gap-3 mt-5">
        {!llega && !agotadas && <button type="button" onClick={siguiente} className="flex items-center gap-2 px-6 py-4 text-lg font-black" style={am}><Lightbulb aria-hidden /> Ponme una</button>}
        {luces.length > 0 && <button type="button" onClick={() => setLuces([])} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={{ background: '#fff', color: '#334155' }}><RotateCcw aria-hidden /> Apagar todo</button>}
      </div>
      <p className="text-base font-bold mt-5">{luces.length} de {MAX} farolillos</p>
      <div aria-live="polite" className="min-h-[8rem] mt-1">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{llega ? 'Ya llegan' : agotadas ? 'Se han pasado de largo' : luces.length ? `Se ve el ${pct} % del camino` : 'El coche está parado'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{llega ? `Con ${luces.length} luces. En la finca es igual: una en cada curva y otra en la puerta, encendidas antes de que salga el primero.` : agotadas ? 'Han quedado huecos. Las luces van donde está la duda, no todas juntas.' : luces.length ? 'La siguiente, donde se acaba la claridad.' : 'Empieza abajo, en la carretera.'}</p>
      </div>
    </MarcoLibre>
  );
}
