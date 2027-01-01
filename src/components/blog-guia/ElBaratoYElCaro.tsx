import { useState } from 'react';
import { Check, CircleHelp, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const PREGUNTAS = [
  { id: 'iva', que: '¿Lleva el IVA?', a: 94.5, b: 0, dice: 'IVA del 21 %' },
  { id: 'viaje', que: '¿Y el viaje?', a: 40, b: 0, dice: 'Desplazamiento' },
  { id: 'montaje', que: '¿Montar y recoger?', a: 50, b: 0, dice: 'Montaje' },
  { id: 'extra', que: '¿Una hora más?', a: 90, b: 60, dice: 'Hora extra' },
] as const;
const BASE = { a: 450, b: 620 };
const eur = (n: number) => `${n.toLocaleString('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`;

/** Dos presupuestos sobre la mesa: a cada pregunta que haces, el barato engorda. */
export default function ElBaratoYElCaro({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'barato_caro');
  const [hechas, setHechas] = useState<string[]>([]);
  const lineas = PREGUNTAS.filter(p => hechas.includes(p.id));
  const total = (k: 'a' | 'b') => BASE[k] + lineas.reduce((s, p) => s + p[k], 0);
  const a = total('a'), b = total('b'), fin = hechas.length === PREGUNTAS.length;
  const pregunta = (id: string) => { sonar('/sounds/guias/lapiz.mp3'); setHechas(h => [...h, id]); };
  const hoja = (k: 'a' | 'b', nombre: string) => (
    <div className="relative flex flex-col min-h-[14.5rem] sm:min-h-[26rem] p-3 sm:p-6 shadow-xl" style={{ background: 'url(/images/blog/guias/presu-hoja.jpg) 46% 62% / 190%', color: '#1F2937', transform: `rotate(${k === 'a' ? -1.2 : 1}deg)` }}>
      <p className="text-base sm:text-xl font-black">{nombre}</p>
      <p className="flex justify-between gap-2 mt-2 text-xs sm:text-lg font-bold"><span>DJ, 6 horas</span><span className="whitespace-nowrap">{eur(BASE[k])}</span></p>
      {lineas.map(p => <p key={p.id} className="flex justify-between gap-2 mt-1 sm:mt-2 text-xs sm:text-lg font-bold" style={{ color: p[k] ? '#B91C1C' : '#166534' }}><span>{p.dice}</span><span className="whitespace-nowrap">{p[k] ? `+${eur(p[k])}` : 'Incluido'}</span></p>)}
      <p className="mt-auto pt-2 text-sm font-bold">Total</p>
      <p className="text-2xl sm:text-4xl font-black tabular-nums whitespace-nowrap" data-total={k} style={{ textDecoration: a !== b && (k === 'a' ? a < b : b < a) ? 'underline 4px #F59E0B' : undefined, textUnderlineOffset: '6px' }}>{eur(total(k))}</p>
    </div>
  );
  return (
    <MarcoLibre zona={zona} color="#0F4C5C" titulo="El barato y el caro" pegada
      figura={<div className="grid grid-cols-2 gap-3 sm:gap-6 px-4 py-3 sm:p-10">{hoja('a', 'Presupuesto 1')}{hoja('b', 'Presupuesto 2')}</div>}
      creditos={<>Los dos presupuestos son un ejemplo inventado para ver cómo cambia la cuenta: no son precios de nadie. Lápiz de {enlace('https://freesound.org/s/802603/', 'JelloApocalypse')} (CC0). Papel: {enlace('https://www.pexels.com/photo/blank-white-sheet-of-paper-and-a-pen-5420903/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Uno parece 170 € más barato. Pregunta lo que no pone.</p>
      <div className="grid grid-cols-2 gap-2 mt-5">
        {PREGUNTAS.map(p => { const ya = hechas.includes(p.id); return (
          <button key={p.id} type="button" disabled={ya} onClick={() => pregunta(p.id)} className="flex items-center gap-2 px-3 py-4 text-left text-base sm:text-lg font-black leading-tight" style={{ background: ya ? 'rgba(255,255,255,.18)' : '#FFD84D', color: ya ? '#fff' : '#161412' }}>{ya ? <Check aria-hidden className="shrink-0" /> : <CircleHelp aria-hidden className="shrink-0" />} {p.que}</button>
        ); })}
      </div>
      <div aria-live="polite" className="min-h-[8rem] mt-5">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{a < b ? `El 1 gana por ${eur(b - a)}` : `Ahora el 1 cuesta ${eur(a - b)} más`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{!hechas.length ? 'De momento. Te quedan cuatro preguntas.' : fin ? 'Nadie ha mentido. El primero no lo había escrito y el segundo sí. Se comparan totales, nunca titulares.' : a < b ? 'Sigue preguntando.' : 'El barato ya es el caro. Y todavía te queda algo por preguntar.'}</p>
      </div>
      {hechas.length > 0 && <button type="button" onClick={() => setHechas([])} className="self-start flex items-center gap-2 mt-2 px-5 py-3 text-base font-black" style={{ background: '#fff', color: '#0F4C5C' }}><RotateCcw aria-hidden size={18} /> Empezar de nuevo</button>}
    </MarcoLibre>
  );
}
