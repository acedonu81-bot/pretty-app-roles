import { useRef, useState } from 'react';
import { Camera, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Quién hay en la foto y dónde, en % de ancho y alto. */
const GENTE = [
  { id: 'pareja', x: 48, y: 50, t: 'Los novios', d: 'Salen guapos. Y es la misma foto que tienen todos los fotógrafos de tu ciudad.' },
  { id: 'nino', x: 35, y: 70, t: 'El niño', d: 'Mira los pétalos, no a los novios. Esa la enmarca la abuela.' },
  { id: 'sentado', x: 18, y: 55, t: 'El invitado de la silla', d: 'Tiene el brazo en alto y los pétalos salen de su mano. Ahí está la fiesta.' },
  { id: 'senora', x: 83, y: 45, t: 'La que lanza', d: 'Ha guardado el puñado para el final. Con ese gesto se cuenta la boda entera.' },
  { id: 'movil', x: 96, y: 40, t: 'Quien graba', d: 'La boda vista por un invitado. Una sola en el álbum, y todos sonríen al verla.' },
  { id: 'amigas', x: 66, y: 52, t: 'Las amigas', d: 'Las caras de los que quieren a alguien. Suele ser la primera que se comparte.' },
];
type Foto = { x: number; y: number; s: number; ids: string[] };
const TAMANOS = [18, 26, 38, 56];

/** Una foto de boda llena de gente: mueves el recuadro, disparas tres veces y ves qué porfolio te sale. */
export default function EncuadraLaFoto({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'encuadra_foto');
  const [c, setC] = useState({ x: 48, y: 50 });
  const [n, setN] = useState(2);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const caja = useRef<HTMLDivElement>(null), coge = useRef<{ dx: number; dy: number } | null>(null);
  const s = TAMANOS[n], fin = fotos.length === 3;

  const lim = (v: number, t = s) => Math.max(t / 2, Math.min(100 - t / 2, v));
  const mueve = (x: number, y: number) => setC({ x: lim(x), y: lim(y) });
  const en = (e: React.PointerEvent) => { const r = caja.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; };
  const baja = (e: React.PointerEvent) => {
    if (fin) return;
    e.currentTarget.setPointerCapture(e.pointerId); const p = en(e);
    if (Math.abs(p.x - c.x) > s / 2 || Math.abs(p.y - c.y) > s / 2) { mueve(p.x, p.y); coge.current = { dx: 0, dy: 0 }; } else coge.current = { dx: p.x - c.x, dy: p.y - c.y };
  };
  const arrastra = (e: React.PointerEvent) => { if (coge.current) { const p = en(e); mueve(p.x - coge.current.dx, p.y - coge.current.dy); } };
  const tam = (d: number) => { const m = Math.max(0, Math.min(3, n + d)); setN(m); setC(q => ({ x: lim(q.x, TAMANOS[m]), y: lim(q.y, TAMANOS[m]) })); };
  const dispara = () => {
    sonar('/sounds/guias/camara.mp3');
    setFotos(f => [...f, { ...c, s, ids: GENTE.filter(g => Math.abs(g.x - c.x) < s / 2 && Math.abs(g.y - c.y) < s / 2).map(g => g.id) }]);
  };
  const u = fotos[fotos.length - 1], quien = (f: Foto) => GENTE.filter(g => f.ids.includes(g.id));
  const comenta = (f: Foto) => {
    const q = quien(f);
    if (!q.length) return ['Nadie', 'Una pared, unos zapatos, un trozo de cielo. Alguna vale de detalle, pero no consigue clientes.'];
    if (q.length >= 3) return ['Sale todo', 'Cuando sale todo, no se mira nada. Acércate a una sola persona.'];
    return [q.map(g => g.t).join(' y '), (q.find(g => g.id !== 'pareja') ?? q[0]).d];
  };
  const solos = new Set(fotos.filter(f => f.ids.length > 0 && f.ids.length < 3).flatMap(f => f.ids.filter(i => i !== 'pareja')));
  const dice = !u ? ['Dos segundos de boda', 'Arrastra el recuadro y dispara. Tienes tres fotos.']
    : !fin ? comenta(u) : solos.size >= 3 ? ['Eso es un porfolio', 'Tres fotos y se entiende cómo fue el día. Quien la vea sabrá que te fijas.']
      : solos.size ? ['Vas bien', `${solos.size === 1 ? 'Una' : 'Dos'} de las tres ${solos.size === 1 ? 'cuenta' : 'cuentan'} algo que no cuenta nadie más. Llévate solo esas al porfolio.`]
        : ['Tres fotos correctas', 'Las tiene cualquiera. En esa escena había cinco historias más, a los lados.'];
  const am = { background: '#FFD84D', color: '#161412' }, bl = { background: '#fff', color: '#1E3A5F' };
  return (
    <MarcoLibre zona={zona} color="#1E3A5F" titulo="¿Qué foto te llevas?" pegada
      figura={
        <div ref={caja} onPointerDown={baja} onPointerMove={arrastra} onPointerUp={() => { coge.current = null; }} onPointerCancel={() => { coge.current = null; }}
          className="relative w-full overflow-hidden touch-none select-none cursor-move" style={{ aspectRatio: '1800 / 1199', overflow: 'hidden' }}>
          <img src="/images/blog/guias/fotcli-boda.jpg" alt="Una pareja de novios sale entre dos filas de invitados que les tiran pétalos" draggable={false} className="absolute inset-0 w-full h-full" />
          {!fin && <div role="application" tabIndex={0} aria-label="Recuadro de la cámara. Muévelo con las flechas." data-recuadro className="absolute" onKeyDown={e => {
            const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (d) { e.preventDefault(); mueve(c.x + d[0], c.y + d[1]); }
          }} style={{ width: `${s}%`, height: `${s}%`, left: `${c.x - s / 2}%`, top: `${c.y - s / 2}%`, border: '3px solid #FFD84D', boxShadow: '0 0 0 200vmax rgba(10,20,35,.55)' }} />}
        </div>}
      creditos={<>Nadie de la foto es cliente nuestro: es una imagen de {enlace('https://www.pexels.com/photo/newlyweds-showered-with-petals-and-confetti-6609900/', 'Pexels')} y lo que decimos de cada uno es nuestra lectura. Cámara de Robo9418, en Freesound (CC0).</>}>
      <div className="flex flex-wrap gap-2 mt-4">
        {!fin ? <>
          <button type="button" onClick={dispara} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={am}><Camera aria-hidden /> Disparar</button>
          <button type="button" aria-label="Acercar" disabled={n === 0} onClick={() => tam(-1)} className="px-4 py-4 disabled:opacity-40" style={bl}><ZoomIn aria-hidden /></button>
          <button type="button" aria-label="Alejar" disabled={n === 3} onClick={() => tam(1)} className="px-4 py-4 disabled:opacity-40" style={bl}><ZoomOut aria-hidden /></button>
        </> : <button type="button" onClick={() => setFotos([])} className="flex items-center gap-2 px-6 py-4 text-xl font-black" style={am}><RotateCcw aria-hidden /> Otras tres</button>}
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4">{[0, 1, 2].map(i => {
        const f = fotos[i];
        return <div key={i} role={f ? 'img' : undefined} aria-label={f ? `Foto ${i + 1}: ${comenta(f)[0]}` : undefined} style={{ aspectRatio: '3 / 2', border: f ? '4px solid #fff' : '2px dashed rgba(255,255,255,.45)', ...(f && { backgroundImage: 'url(/images/blog/guias/fotcli-boda.jpg)', backgroundSize: `${10000 / f.s}% ${10000 / f.s}%`, backgroundPosition: `${(f.x - f.s / 2) / (100 - f.s) * 100}% ${(f.y - f.s / 2) / (100 - f.s) * 100}%` }) }} />;
      })}</div>
      <div aria-live="polite" className="min-h-[9rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
    </MarcoLibre>
  );
}
