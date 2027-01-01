import { useState } from 'react';
import { ArrowRight, RotateCcw, Wine } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const DOP = 'https://www.montillamoriles.es';
const VINOS = [
  { id: 'fino', nombre: 'Fino', color: '#F3DE8A', como: 'pálido y seco' },
  { id: 'amontillado', nombre: 'Amontillado', color: '#C98A3A', como: 'ámbar y seco' },
  { id: 'palo', nombre: 'Palo cortado', color: '#9A5526', como: 'caoba, con cuerpo' },
  { id: 'px', nombre: 'Pedro Ximénez', color: '#3B1710', como: 'muy oscuro y dulce' },
];
const PLATOS = [
  { foto: 'camcor-salmorejo', alt: 'Un cuenco de salmorejo con huevo duro y jamón', pos: '50% 55%', plato: 'Salmorejo', va: 'fino', por: 'Frío con frío. El fino, seco, limpia el aceite y el ajo. Es el que recomienda el propio Consejo Regulador.' },
  { foto: 'camcor-flamenquin', alt: 'Un flamenquín partido por la mitad, con jamón y patatas', pos: '55% 50%', plato: 'Flamenquín', va: 'amontillado', por: 'Cerdo, jamón y fritura piden algo seco con más cuerpo. El Consejo pone amontillado con el solomillo ibérico, y este es primo suyo.' },
  { foto: 'camcor-rabo', alt: 'Rabo de toro guisado con patatas y pimiento', pos: '40% 45%', plato: 'Rabo de toro', va: 'palo', por: 'Un guiso de horas aguanta un vino con cuerpo. En la receta de rabo de toro del Consejo, la copa es de palo cortado.' },
  { foto: 'camcor-pastel', alt: 'Vitrina con pasteles cordobeses de hojaldre', pos: '50% 50%', plato: 'Pastel cordobés', va: 'px', por: 'Dulce con dulce. Sirve poco: una copa pequeña de Pedro Ximénez ya es medio postre.' },
];

/** Cuatro platos cordobeses de verdad y cuatro vinos de Montilla-Moriles. */
export default function QueVinoLeSirves({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'vino_cordoba');
  const [i, setI] = useState(0);
  const [elige, setElige] = useState<string | null>(null);
  const [bien, setBien] = useState(0);
  const fin = i === PLATOS.length;
  const p = PLATOS[Math.min(i, PLATOS.length - 1)];
  const sirve = (id: string) => { if (elige || fin) return; setElige(id); sonar('/sounds/guias/vino-copa.mp3'); if (id === p.va) setBien(bien + 1); };
  const sigue = () => { setElige(null); setI(i + 1); };
  const suyo = VINOS.find(v => v.id === p.va)!;
  return (
    <MarcoPieza zona={zona} color="#7C2D12" foto={fin ? 'camcor-px' : p.foto} alt={fin ? 'Una copa y una botella de Pedro Ximénez de Montilla-Moriles' : p.alt} pos={fin ? '60% 50%' : p.pos} titulo="¿Con qué lo sirves?"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl" style={{ background: '#FFD84D', color: '#161412' }}>{fin ? `${bien} de ${PLATOS.length}` : p.plato}</p>}
      creditos={<>Maridajes: las recetas del {enlace(`${DOP}/recetas/salmorejo-cordobes/`, 'Consejo Regulador de Montilla-Moriles')}, con su {enlace(`${DOP}/recetas/rabo-de-toro-en-coulant-con-chocolate-y-pinones/`, 'rabo de toro')}. El del flamenquín es nuestro. Sonido de {enlace('https://freesound.org/people/HarmonicMess/sounds/841165/', 'HarmonicMess')}, en Freesound (CC0). Fotos en Commons: {enlace('https://commons.wikimedia.org/wiki/File:Salmorejo_cordobes.jpg', 'Javier Lastras')} (CC BY 2.0), {enlace('https://commons.wikimedia.org/wiki/Category:Flamenqu%C3%ADn', 'Kent Wang')} (CC BY-SA 2.0), {enlace('https://commons.wikimedia.org/wiki/File:Rabo_de_toro.jpg', 'Javier Lastras')} (CC BY 2.0), {enlace('https://commons.wikimedia.org/wiki/File:Pastel_cordobes2.jpg', 'pastel')} (CC0) y {enlace('https://commons.wikimedia.org/wiki/File:Pedro_Xim%C3%A9nez_wine_from_Montilla-Moriles.jpg', 'Spain Export')} (CC BY-SA 2.0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Sale el plato de cocina y un invitado te pide vino de la tierra. Elige la copa.</p>
      <div className="grid grid-cols-2 gap-2 mt-5">
        {VINOS.map(v => { const si = elige && v.id === p.va, no = elige === v.id && v.id !== p.va; return (
          <button key={v.id} type="button" onClick={() => sirve(v.id)} disabled={!!elige || fin} className="flex items-center gap-3 p-3 text-left disabled:cursor-default"
            style={{ background: si ? '#FFD84D' : '#FFF7ED', color: '#161412', opacity: elige && !si && !no ? 0.5 : 1, outline: no ? '4px solid #FCA5A5' : undefined }}>
            <span className="w-9 h-9 rounded-full shrink-0" style={{ background: v.color, boxShadow: 'inset 0 0 0 2px rgba(0,0,0,.25)' }} aria-hidden />
            <span><span className="block text-base font-black leading-tight">{v.nombre}</span><span className="block text-sm leading-tight">{v.como}</span></span>
          </button>); })}
      </div>
      <div aria-live="polite" className="min-h-[10rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{fin ? (bien === 4 ? 'Mañana te ponen en sala' : bien >= 2 ? 'Te defiendes' : 'Hoy, a la barra') : !elige ? `Plato ${i + 1} de ${PLATOS.length}` : elige === p.va ? `${suyo.nombre}, eso es` : `Mejor ${suyo.nombre.toLowerCase().replace('pedro ximénez', 'Pedro Ximénez')}`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fin ? 'Con dos frases así por vino, tu equipo ya sabe contestar. Dáselas escritas antes de abrir.' : elige ? p.por : 'No hay trampa: del más claro al más oscuro, como va una cena.'}</p>
      </div>
      <div><button type="button" onClick={fin ? () => { setI(0); setBien(0); } : sigue} className="flex items-center gap-2 px-5 py-3 text-base font-black" style={{ background: '#FFD84D', color: '#161412', visibility: elige || fin ? 'visible' : 'hidden' }}>{fin ? <><RotateCcw aria-hidden /> Otra vez</> : i === 3 ? <><Wine aria-hidden /> Ver cómo ha ido</> : <>Siguiente plato <ArrowRight aria-hidden /></>}</button></div>
    </MarcoPieza>
  );
}
