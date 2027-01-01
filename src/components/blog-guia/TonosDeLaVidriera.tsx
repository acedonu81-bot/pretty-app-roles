import { useRef, useState, type MouseEvent } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const SITIOS = ['Párpado', 'Pliegue del ojo', 'Labios'];
type Tono = { x: number; y: number; rgb: [number, number, number] };

const hsl = ([r, g, b]: [number, number, number]) => {
  const [R, V, A] = [r / 255, g / 255, b / 255], mx = Math.max(R, V, A), mn = Math.min(R, V, A), d = mx - mn, l = (mx + mn) / 2;
  const h = !d ? 0 : mx === R ? ((V - A) / d + 6) % 6 : mx === V ? (A - R) / d + 2 : (R - V) / d + 4;
  return { h: h * 60, s: d ? d / (1 - Math.abs(2 * l - 1)) : 0, l };
};
/** Qué color es y para qué sirve, según dónde se ponga. */
const lee = (rgb: [number, number, number], sitio: number): [string, string] => {
  const { h, s, l } = hsl(rgb);
  if (l < .13) return ['Casi negro', sitio === 2 ? 'En los labios es de otra fiesta. Mejor en la línea del ojo.' : 'Para dar profundidad, poquísimo y bien difuminado.'];
  if (s < .17) return [l > .55 ? 'Gris luminoso' : 'Gris humo', sitio === 2 ? 'Apaga la cara. Cambia los labios por algo cálido.' : 'Discreto. De día no falla.'];
  if (h < 16 || h > 340) return ['Rojizo', sitio === 2 ? 'Aquí sí. Los labios mandan y el resto se calla.' : 'En el ojo puede parecer que has llorado. Pon marrón en medio.'];
  if (h < 48) return [l > .5 ? 'Melocotón' : 'Cobre', sitio === 2 ? 'Cálido y fácil. Le queda bien a casi todo el mundo.' : 'El cobre hace más claros los ojos azules y verdes.'];
  if (h < 160) return ['Verde', sitio === 2 ? 'Atrevido. Déjalo para Carnaval.' : 'Muy bonito con ojos marrones. En una sola capa.'];
  if (h < 205) return ['Turquesa', sitio === 2 ? 'En los labios, solo para una sesión de fotos.' : 'Alegre y de verano. Un toque en el centro basta.'];
  return ['Azul', sitio === 2 ? 'Labios azules: lo verán todos. Tú sabrás.' : 'Elegante de noche, sobre todo en el pliegue y con labio suave.'];
};

/** Una vidriera modernista de Terrassa como paleta: tocas el cristal y sale el tono de verdad. */
export default function TonosDeLaVidriera({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'tonos_vidriera');
  const [tonos, setTonos] = useState<Tono[]>([]);
  const img = useRef<HTMLImageElement>(null), lienzo = useRef<CanvasRenderingContext2D | null>(null);
  const fin = tonos.length === SITIOS.length;
  const coge = (x: number, y: number) => {
    const i = img.current; if (!i || fin || !i.naturalWidth) return;
    if (!lienzo.current) { const c = document.createElement('canvas'); c.width = 650; c.height = Math.round(650 * i.naturalHeight / i.naturalWidth); lienzo.current = c.getContext('2d', { willReadFrequently: true }); lienzo.current?.drawImage(i, 0, 0, c.width, c.height); }
    const c = lienzo.current; if (!c) return;
    // Entre los cristales va el plomo, que es negro: nos quedamos con la mitad más clara de lo que hay bajo el dedo.
    const L = 25, d = c.getImageData(Math.max(0, x / 100 * c.canvas.width - L / 2), Math.max(0, y / 100 * c.canvas.height - L / 2), L, L).data;
    const px = Array.from({ length: d.length / 4 }, (_, k) => [d[k * 4], d[k * 4 + 1], d[k * 4 + 2]]).sort((a, b) => (b[0] + b[1] + b[2]) - (a[0] + a[1] + a[2]));
    const claros = px.slice(Math.floor(px.length * .1), Math.floor(px.length * .5));
    sonar('/sounds/guias/brocha.mp3');
    setTonos(t => [...t, { x, y, rgb: [0, 1, 2].map(j => Math.round(claros.reduce((s, p) => s + p[j], 0) / claros.length)) as [number, number, number] }]);
  };
  const toca = (e: MouseEvent) => { const r = img.current!.getBoundingClientRect(); coge((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };
  const azar = () => { const a = Math.random() * Math.PI * 2, d = 12 + Math.random() * 20; coge(50 + Math.cos(a) * d, 50 + Math.sin(a) * d); };
  const fuertes = tonos.filter(t => { const q = hsl(t.rgb); return q.s > .38 && q.l > .16; }).length;
  const ultimo = tonos.length ? lee(tonos[tonos.length - 1].rgb, tonos.length - 1) : null;
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#F5EBDD" texto="#2B2118" titulo="Saca los tonos de la vidriera" pegada
      figura={
        <div className="p-3 sm:p-8 lg:pr-0 flex justify-center lg:justify-end">
          <div className="relative w-[17rem] sm:w-[30rem] lg:w-[38rem] shadow-xl">
            <img ref={img} src="/images/blog/guias/maqter-vidriera.jpg" width={1300} height={1221} onClick={toca} alt="Vidriera emplomada con un escudo azul, turquesa, cobre y rosa, en la Casa Alegre de Sagrera de Terrassa" className="w-full h-auto block cursor-crosshair" />
            {tonos.map((t, i) => <span key={i} aria-hidden className="absolute w-8 h-8 rounded-full border-4 border-white shadow-lg -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ left: `${t.x}%`, top: `${t.y}%`, background: `rgb(${t.rgb})` }} />)}
          </div>
        </div>}
      creditos={<>Vidriera de la Casa Alegre de Sagrera, en Terrassa. Foto: {enlace("https://commons.wikimedia.org/wiki/File:191_Casa_Alegre_de_Sagrera_(Terrassa),_vitrall_i_escut_al_primer_pis,_vora_l'escala.JPG", 'Enric')} (CC BY-SA 3.0), recortada. Brocha de {enlace('https://freesound.org/s/575858/', 'tea333')} en Freesound. Los colores salen de la foto: en persona cambian con la luz de la calle.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">{fin ? 'Esta es tu paleta.' : <>Toca un cristal para elegir el color de: <strong>{SITIOS[tonos.length].toLowerCase()}</strong>.</>}</p>
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4">
        {SITIOS.map((s, i) => <div key={s}>
          <div className="h-16 sm:h-24 transition-colors duration-300" style={{ background: tonos[i] ? `linear-gradient(100deg, rgba(255,255,255,.28), transparent 45%), rgb(${tonos[i].rgb})` : '#fff', border: tonos[i] ? 'none' : '2px dashed #B9A78D', borderRadius: '46% 54% 50% 50% / 60% 48% 52% 40%' }} />
          <p className="text-sm sm:text-base font-black mt-1 leading-tight">{s}</p>
          <p className="text-sm font-bold">{tonos[i] ? lee(tonos[i].rgb, i)[0] : ''}</p>
        </div>)}
      </div>
      <div aria-live="polite" className="min-h-[7.5rem] mt-4">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#1D4ED8' }}>{fin ? (fuertes >= 3 ? 'Los tres gritan' : fuertes === 2 ? 'Dos protagonistas' : fuertes === 1 ? 'Manda uno. Perfecto' : 'Suave de arriba abajo') : ultimo ? ultimo[0] : 'Un escudo de cristal'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fin ? (fuertes >= 3 ? 'Quédate con el que más te guste y baja los otros dos.' : fuertes === 2 ? 'Funciona de noche. De día, baja uno.' : fuertes === 1 ? 'Un color fuerte y dos que acompañan. Es lo que haría una maquilladora.' : 'Para una ceremonia por la mañana va muy bien.') : ultimo ? ultimo[1] : 'Azul, turquesa, cobre y rosa. Hay para todos.'}</p>
      </div>
      <div className="flex flex-wrap gap-3 mt-2">
        {!fin && <button type="button" onClick={azar} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={am}><Shuffle aria-hidden /> Elige tú por mí</button>}
        {tonos.length > 0 && <button type="button" onClick={() => setTonos([])} className="flex items-center gap-2 px-5 py-4 text-lg font-black" style={{ background: '#1D4ED8', color: '#fff' }}><RotateCcw aria-hidden /> Otra paleta</button>}
      </div>
    </MarcoLibre>
  );
}
