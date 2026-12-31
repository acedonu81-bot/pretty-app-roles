import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { Camera } from 'lucide-react';
import type { Foto } from '@/components/blog-guia/GuiaRevista';
import { Firma } from '@/components/blog-guia/GuiaRevista';
import { enHora } from '@/lib/puestaDeSol';

/** Cómo cambia la foto según los grados del sol sobre el horizonte. */
export function luz(grados: number): { filtro: string; capa: string; op: number } {
  if (grados > 45) return { filtro: 'brightness(1.12) contrast(1.18) saturate(.92)', capa: 'transparent', op: 0 };
  if (grados > 18) return { filtro: 'none', capa: 'transparent', op: 0 };
  if (grados > -0.8) return { filtro: 'brightness(.98) saturate(1.1)', capa: 'linear-gradient(180deg,#F59E0B,#EA580C)', op: 0.25 + 0.4 * (1 - Math.max(0, grados) / 18) };
  if (grados > -6) return { filtro: 'brightness(.7) saturate(.8)', capa: 'linear-gradient(180deg,#1D4ED8,#7C3AED)', op: 0.65 };
  return { filtro: 'brightness(.28) saturate(.6)', capa: '#1E3A8A', op: 0.6 };
}

const Imagen = ({ foto, grados, className }: { foto: Foto; grados: number; className: string }) => {
  const l = luz(grados);
  return (
    <span className={`block relative overflow-hidden ${className}`}>
      <img src={foto.src} alt={foto.alt} className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-500" style={{ objectPosition: foto.pos, filter: l.filtro }} />
      <span aria-hidden className="absolute inset-0 transition-opacity duration-500" style={{ background: l.capa, opacity: l.op, mixBlendMode: 'soft-light' }} />
      <span aria-hidden className="absolute inset-0 transition-opacity duration-500" style={{ background: l.capa, opacity: l.op * 0.22 }} />
    </span>
  );
};

/** Foto a todo el ancho con la luz de la hora elegida, botón de disparar y las copias que vas sacando. */
export default function Escena({ zona, foto, grados, min, rotulo, sonar, color, titulo, children, notas }: {
  zona: RefObject<HTMLElement>; foto: Foto; grados: number; min: number; rotulo: string; sonar: (src: string) => void;
  color: string; titulo: string; children: ReactNode; notas: ReactNode;
}) {
  const [copias, setCopias] = useState<{ id: number; grados: number; min: number }[]>([]);
  const n = useRef(0);
  const dispara = () => {
    sonar('/sounds/guias/camara.mp3');
    n.current += 1;
    setCopias(c => [{ id: n.current, grados, min }, ...c].slice(0, 4));
  };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: color, color: '#fff' }}>
      <div className="relative">
        <Imagen foto={foto} grados={grados} className="w-full h-48 sm:h-[26rem] lg:h-[34rem]" />
        <p className="absolute left-4 top-4 sm:left-8 sm:top-8 px-3 py-2 font-black leading-none" style={{ background: '#fff', color: '#161412' }}>
          <span className="block text-xs font-bold mb-1">{rotulo}</span><span className="text-3xl sm:text-5xl tabular-nums">{enHora(min)}</span>
        </p>
        <button type="button" onClick={dispara} className="absolute right-4 bottom-4 sm:right-8 sm:bottom-8 flex items-center gap-2 px-5 py-3 text-lg font-black rounded-full active:scale-95 transition-transform" style={{ background: '#FFD84D', color: '#161412' }}><Camera size={22} /> Disparar</button>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-10 grid lg:grid-cols-[minmax(0,1fr)_22rem] gap-x-14 gap-y-6">
        <div className="min-w-0">
          <h2 id="pieza" className="text-2xl sm:text-5xl font-black leading-tight">{titulo}</h2>
          {children}
        </div>
        <div>
          <p className="text-base font-bold mb-3">{copias.length ? 'Tus copias' : 'Cambia la hora, dispara y compara: es la misma foto.'}</p>
          <ul className="grid grid-cols-4 lg:grid-cols-2 gap-2 sm:gap-4">{copias.map((c, i) => (
            <li key={c.id} className="p-1.5 sm:p-2" style={{ background: '#fff', color: '#161412', transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
              <Imagen foto={{ ...foto, alt: `Copia de las ${enHora(c.min)}` }} grados={c.grados} className="w-full aspect-square" />
              <span className="block text-sm font-black text-center mt-1 tabular-nums">{enHora(c.min)}</span>
            </li>))}</ul>
          <p className="text-xs leading-relaxed mt-4">{notas} La luz es un filtro sobre la foto. Clic de cámara de Robo9418 en Freesound (CC0). <Firma c={foto.credito} /></p>
        </div>
      </div>
    </section>
  );
}

export const Mando = ({ id, nombre, valor, min, max, paso = 1, dice, alMover }: { id: string; nombre: string; valor: number; min: number; max: number; paso?: number; dice: string; alMover: (n: number) => void }) => (
  <div>
    <label htmlFor={id} className="flex justify-between text-base font-bold mb-1"><span>{nombre}</span><span className="tabular-nums">{dice}</span></label>
    <input id={id} type="range" min={min} max={max} step={paso} value={valor} aria-valuetext={dice} onChange={e => alMover(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
  </div>
);
