import { useState } from 'react';
import { Check, HelpCircle, X } from 'lucide-react';
import { EIVIPSSA, OD, WINGMAN } from '@/data/cateringIbiza';
import { euros } from '@/data/tarifasDj';
import { useSonidos } from './useSonidos';

type Hay = 'si' | 'no' | 'pregunta';
/** Dónde está cada cosa en la foto, en tanto por ciento, y el radio del hueco que deja. `ly` es la altura del cartel. */
const COSAS = [
  { id: 'comida', nombre: 'La comida', x: 37, y: 62, r: 15, ly: 60 },
  { id: 'vino', nombre: 'El vino', x: 43, y: 32, r: 11, ly: 30 },
  { id: 'manos', nombre: 'Quien sirve', x: 15, y: 20, r: 13, ly: 14 },
  { id: 'copa', nombre: 'La barra libre', x: 8, y: 88, r: 14, ly: 84 },
] as const;
type Cosa = (typeof COSAS)[number]['id'];
const OFERTAS: { id: string; nombre: string; precio: number; min: number; max: number; fuente: string; quien: string; hay: Record<Cosa, [Hay, string]> }[] = [
  { id: 'hotel', nombre: 'Cóctel en un hotel', precio: 120, min: 20, max: 150, fuente: OD, quien: 'OD Hotels', hay: { comida: ['si', 'Diez aperitivos y dos estaciones de comida.'], vino: ['si', 'Vino, cerveza, cava, agua y refrescos.'], manos: ['pregunta', 'El documento no dice cuántos camareros. Pregúntalo.'], copa: ['no', 'Tres horas, 80 o 95 € más por persona.'] } },
  { id: 'chef', nombre: 'Un chef en la villa', precio: 85, min: 6, max: 20, fuente: WINGMAN, quien: 'Wingman Ibiza', hay: { comida: ['si', 'Hace la compra, cocina, sirve y deja la cocina limpia.'], vino: ['no', 'Las bebidas van aparte.'], manos: ['no', 'Cada camarero, 30 € la hora, con cuatro o cinco horas como mínimo.'], copa: ['no', 'Tampoco. Y si quieres quien la sirva, también va aparte.'] } },
  { id: 'firma', nombre: 'Un menú de firma', precio: 200, min: 6, max: 20, fuente: EIVIPSSA, quien: 'Eivipssa', hay: { comida: ['no', 'Pagas el trabajo. La compra va aparte, con los tickets del mercado.'], vino: ['pregunta', 'No lo pone. Pregúntalo.'], manos: ['si', 'Entran el chef y su ayudante.'], copa: ['pregunta', 'No lo pone. Pregúntalo.'] } },
];
const ICONO = { si: Check, no: X, pregunta: HelpCircle };
const FONDO = { si: '#FFD84D', no: '#fff', pregunta: '#BAE6FD' };

/** Una mesa servida de verdad: eliges el precio y desaparece lo que no entra. */
export default function QueLlegaALaMesa({ articulo }: { articulo: string }) {
  const { zona, medir } = useSonidos(articulo, 'que_llega');
  const [cual, setCual] = useState(0);
  const [invitados, setInvitados] = useState(20);
  const [mira, setMira] = useState<Cosa>('vino');
  const o = OFERTAS[cual];
  const n = Math.min(o.max, Math.max(o.min, invitados));
  const [hay, texto] = o.hay[mira];
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#0E7490', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">¿Qué llega a tu mesa?</h2>
        <p className="hidden sm:block text-xl mt-2">Elige un precio. Lo que no entra desaparece de la mesa.</p>
        <div className="flex sm:flex-wrap gap-2 mt-3 lg:mt-6">
          {OFERTAS.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={i === cual} onClick={() => { setCual(i); medir(); }} className="flex-1 sm:flex-none px-2.5 sm:px-6 py-2.5 text-left" style={{ background: i === cual ? '#FFD84D' : '#fff', color: '#161412' }}>
              <span className="block text-xl sm:text-3xl font-black whitespace-nowrap">{x.precio} €</span><span className="block text-xs sm:text-base font-bold leading-tight">{x.nombre}</span>
            </button>))}
        </div>
        <div className="grid lg:grid-cols-[1.55fr_1fr] gap-4 lg:gap-12 mt-3 lg:mt-6 items-start">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img src="/images/blog/guias/ibiza-mesa.jpg" alt="Mesa de madera vista desde arriba con platos, pan, una copa de vino y dos manos que cogen comida" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(1.35)' }} />
            {COSAS.map(c => <span key={c.id} aria-hidden className="absolute rounded-full motion-safe:transition-opacity duration-700" style={{ left: `${c.x - c.r}%`, top: `${c.y - c.r * 1.333}%`, width: `${c.r * 2}%`, aspectRatio: '1', opacity: o.hay[c.id][0] === 'no' ? 1 : 0, background: '#0E7490' }} />)}
            {COSAS.map(c => {
              const e = o.hay[c.id][0], I = ICONO[e];
              return <button key={c.id} type="button" aria-pressed={mira === c.id} onClick={() => { setMira(c.id); medir(); }} className="absolute flex items-center gap-1 px-2 sm:px-3 py-1.5 text-sm sm:text-lg font-black whitespace-nowrap" style={{ left: `${Math.max(2, c.x - 9)}%`, top: `${c.ly}%`, background: FONDO[e], color: '#161412', outline: mira === c.id ? '3px solid #161412' : 'none' }}><I size={17} strokeWidth={3} aria-hidden /> {c.nombre}</button>;
            })}
          </div>
          <div>
            <p className="text-lg sm:text-2xl font-bold leading-snug min-h-[3.2rem] lg:min-h-[6rem]" aria-live="polite">{hay === 'si' ? 'Entra. ' : hay === 'no' ? 'No entra. ' : ''}{texto}</p>
            <label className="block text-lg font-black mt-3 lg:mt-8"><span className="flex justify-between items-baseline">{n} invitados <span className="text-3xl sm:text-5xl tabular-nums">{euros(n * o.precio)} €</span></span>
              <input type="range" min={o.min} max={o.max} value={n} onChange={e => { setInvitados(+e.target.value); medir(); }} className="w-full mt-2 h-2 cursor-pointer" style={{ accentColor: '#FFD84D' }} />
            </label>
            <p className="text-base mt-2">Solo lo que entra. Esta oferta es para {o.min === 20 ? `${o.max} personas como mucho` : `grupos de ${o.min} ${o.id === 'chef' ? `a ${o.max}` : 'o más'}`}.</p>
            <p className="text-xs leading-relaxed mt-4">Precio por persona que publica <a className="underline" href={o.fuente} target="_blank" rel="noopener noreferrer">{o.quien}</a>. Foto de <a className="underline" href="https://burst.shopify.com/photos/finger-food-and-drinks-on-dark-wood" target="_blank" rel="noopener noreferrer">Burst</a>, no de esas empresas.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
