import { useState, type MouseEvent } from 'react';
import { RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const META = 12, ANCHO = 1200, ALTO = 710;
type Trozo = { id: number; x: number; y: number; w: number; h: number; c: number };
const ENTERA: Trozo[] = [{ id: 1, x: 0, y: 0, w: ANCHO, h: ALTO, c: 0 }];
/** Borde roto, distinto para cada trozo y siempre igual para el mismo. */
const roto = (c: number) => {
  const r = (k: number) => ((Math.sin(c * 12.9 + k * 78.2) * 43758.5) % 1 + 1) % 1 * 5;
  const p: string[] = [];
  for (let k = 0; k <= 5; k++) p.push(`${k * 20}% ${r(k)}%`);
  for (let k = 1; k <= 5; k++) p.push(`${100 - r(k + 9)}% ${k * 20}%`);
  for (let k = 4; k >= 0; k--) p.push(`${k * 20}% ${100 - r(k + 20)}%`);
  for (let k = 4; k >= 1; k--) p.push(`${r(k + 30)}% ${k * 20}%`);
  return `polygon(${p.join(',')})`;
};

/** Una tableta de turrón duro para una mesa de doce: cada toque parte un trozo por donde tocas. */
export default function ParteElTurron({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'parte_turron');
  const [trozos, setTrozos] = useState(ENTERA);
  const fin = trozos.length >= META;
  const areas = trozos.map(t => t.w * t.h), veces = Math.max(...areas) / Math.min(...areas);
  const parte = (t: Trozo, e: MouseEvent<HTMLButtonElement>) => {
    if (fin) return;
    const r = e.currentTarget.getBoundingClientRect(), raton = e.detail > 0, ancho = t.w >= t.h;
    const f = Math.min(.85, Math.max(.15, raton ? (ancho ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height) : .5));
    sonar(trozos.length < 4 ? '/sounds/guias/turron-rompe.mp3' : '/sounds/guias/turron-rompe2.mp3');
    const a = ancho ? { ...t, w: t.w * f } : { ...t, h: t.h * f };
    const b = ancho ? { ...t, x: t.x + t.w * f, w: t.w * (1 - f) } : { ...t, y: t.y + t.h * f, h: t.h * (1 - f) };
    const id = Math.max(...trozos.map(q => q.id));
    setTrozos([...trozos.filter(q => q.id !== t.id), { ...a, id: id + 1, c: id + 1 }, { ...b, id: id + 2, c: id + 2 }]);
  };
  const x = veces.toFixed(1).replace('.', ',');
  const juicio = veces < 2.2 ? ['Reparto de abuela', 'Nadie ha mirado el trozo del de al lado. Así se reparten también los grupos en la pista.']
    : veces < 4.5 ? ['Alguien protesta', 'Se puede arreglar cambiando un trozo con el primo que no cena.']
      : ['La tía se queda el grande', 'Y al del otro extremo le ha tocado una almendra. Empieza por partir en mitades.'];
  return (
    <MarcoLibre zona={zona} color="#F3E3C3" texto="#3B1F0B" titulo="Parte el turrón para doce"
      figura={<div className="p-4 sm:p-8 lg:pr-0">
        <div className="relative w-full" style={{ aspectRatio: `${ANCHO} / ${ALTO}`, filter: 'drop-shadow(0 6px 8px rgba(59,31,11,.4))' }}>
          {trozos.map((t, k) => (
            <button key={t.id} type="button" onClick={e => parte(t, e)} aria-label={`Trozo ${k + 1}${fin ? '' : ': partir'}`} className="absolute touch-manipulation focus-visible:brightness-110"
              style={{ left: `calc(${t.x / ANCHO * 100}% + 2px)`, top: `calc(${t.y / ALTO * 100}% + 2px)`, width: `calc(${t.w / ANCHO * 100}% - 4px)`, height: `calc(${t.h / ALTO * 100}% - 4px)`, clipPath: t.c ? roto(t.c) : undefined,
                backgroundImage: 'url(/images/blog/guias/djali-turron.jpg)', backgroundSize: `${ANCHO / t.w * 100}% ${ALTO / t.h * 100}%`, backgroundPosition: `${t.w === ANCHO ? 0 : t.x / (ANCHO - t.w) * 100}% ${t.h === ALTO ? 0 : t.y / (ALTO - t.h) * 100}%` }} />
          ))}
        </div>
      </div>}
      creditos={<>El crujido es de cáscaras de nuez, de {enlace('https://freesound.org/people/craigsmith/sounds/481915/', 'craigsmith')} en Freesound (CC0). Foto del turrón: {enlace('https://commons.wikimedia.org/wiki/File:Turrón_(Casa_Mira).jpg', 'Tamorlan')} (CC BY 3.0), recortada.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Una tableta, una mesa de doce y ningún cuchillo que sirva. Toca por donde quieras romper.</p>
      <p className="text-5xl sm:text-7xl font-black mt-5 leading-none tabular-nums" style={{ color: '#B45309' }}>{trozos.length} <span className="text-xl sm:text-2xl">de {META} trozos</span></p>
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-2xl sm:text-3xl font-black">{fin ? juicio[0] : trozos.length === 1 ? 'Está entera' : `El mayor es ${x} veces el menor`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{fin ? <>El trozo mayor es {x} veces el menor. {juicio[1]}</> : trozos.length === 1 ? 'El de Alicante es el duro. Cruje.' : 'Ve primero a por los grandes.'}</p>
      </div>
      {trozos.length > 1 && <button type="button" onClick={() => setTrozos(ENTERA)} className="self-start flex items-center gap-2 mt-2 px-5 py-4 text-lg font-black" style={{ background: '#B45309', color: '#fff' }}><RotateCcw aria-hidden /> Otra tableta</button>}
    </MarcoLibre>
  );
}
