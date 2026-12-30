import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { logEvent } from '@/lib/track';

type Pega = 'gluten' | 'lacteos' | 'huevo' | 'marisco' | 'pescado' | 'frutos';
const INVITADOS: { id: Pega; quien: string; que: string }[] = [
  { id: 'gluten', quien: 'Marta', que: 'es celíaca' }, { id: 'lacteos', quien: 'Luis', que: 'no puede tomar leche' },
  { id: 'huevo', quien: 'Nico', que: 'es alérgico al huevo' }, { id: 'marisco', quien: 'Nora', que: 'es alérgica al marisco y al pulpo' },
  { id: 'pescado', quien: 'Tomás', que: 'es alérgico al pescado' }, { id: 'frutos', quien: 'Irene', que: 'es alérgica a los frutos secos' },
];
/** Lo que lleva cada plato en su receta de siempre. El gazpacho, con pan; la ensaladilla, con atún y mayonesa. */
const PLATOS: { id: string; nombre: string; lleva: Pega[]; dice: string }[] = [
  { id: 'croquetas', nombre: 'Croquetas', lleva: ['gluten', 'lacteos', 'huevo'], dice: 'harina, leche y huevo' },
  { id: 'gazpacho', nombre: 'Gazpacho con pan', lleva: ['gluten'], dice: 'pan' },
  { id: 'tortilla', nombre: 'Tortilla con beicon', lleva: ['huevo'], dice: 'huevo' },
  { id: 'pulpo', nombre: 'Pulpo a la gallega', lleva: ['marisco'], dice: 'molusco' },
  { id: 'gambas', nombre: 'Gambas al ajillo', lleva: ['marisco'], dice: 'crustáceo' },
  { id: 'ensaladilla', nombre: 'Ensaladilla', lleva: ['huevo', 'pescado'], dice: 'mayonesa y atún' },
  { id: 'boquerones', nombre: 'Boquerones en vinagre', lleva: ['pescado'], dice: 'pescado' },
  { id: 'santiago', nombre: 'Tarta de Santiago', lleva: ['huevo', 'frutos'], dice: 'almendra y huevo' },
];

/** Sienta a los invitados con alergias y mira qué les queda en la mesa. */
export default function QuienComeQue({ articulo, creditos }: { articulo: string; creditos: { plato: string; autor: string; url: string; licencia: string }[] }) {
  const [sentados, setSentados] = useState<Pega[]>([]);
  const tocar = (id: Pega) => {
    if (!sentados.length) void logEvent('cta_click', articulo, 'blog_quien_come_que usa');
    setSentados(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  };
  const cae = (p: (typeof PLATOS)[number]) => p.lleva.filter(l => sentados.includes(l));
  const quedan = PLATOS.filter(p => !cae(p).length).length;
  const solos = sentados.map(id => ({ quien: INVITADOS.find(i => i.id === id)!.quien, n: PLATOS.filter(p => !p.lleva.includes(id)).length }));
  const peor = [...solos].sort((a, b) => a.n - b.n)[0];
  return (
    <section aria-labelledby="pieza" style={{ background: '#14532D', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight max-w-3xl">Tu cóctel de ocho platos, con seis alergias</h2>
        <p className="text-lg mt-3 mb-6">Sienta a los invitados y mira qué se queda en la mesa.</p>
        <div className="flex flex-wrap gap-2.5" role="group" aria-label="Invitados">{INVITADOS.map(i => {
          const on = sentados.includes(i.id);
          return <button key={i.id} type="button" aria-pressed={on} onClick={() => tocar(i.id)} className="px-4 py-2.5 text-left text-base sm:text-lg rounded-full" style={{ border: '2px solid #fff', background: on ? '#FFD84D' : 'transparent', borderColor: on ? '#FFD84D' : '#fff', color: on ? '#161412' : '#fff' }}><strong>{i.quien}</strong> {i.que}</button>;
        })}</div>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-1 mt-7">{PLATOS.map(p => {
          const mal = cae(p);
          return (
            <li key={p.id} className="relative overflow-hidden h-44 sm:h-60">
              <img src={`/images/blog/guias/plato-${p.id}.jpg`} alt={p.nombre} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-300" style={{ filter: mal.length ? 'grayscale(1) brightness(.45)' : 'none' }} />
              <div className="absolute inset-x-0 bottom-0 px-3 pt-10 pb-2.5" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,.8))' }}>
                <p className="flex items-center gap-1.5 text-base sm:text-xl font-black leading-tight">{sentados.length > 0 && (mal.length ? <X size={20} className="shrink-0" color="#FCA5A5" /> : <Check size={20} className="shrink-0" color="#86EFAC" />)}{p.nombre}</p>
                <p className="text-xs sm:text-sm">Lleva {p.dice}</p>
              </div>
            </li>);
        })}</ul>
        <p className="text-xl sm:text-3xl font-black leading-snug mt-6 min-h-[7rem] sm:min-h-[5rem] max-w-4xl" aria-live="polite">{!sentados.length ? 'Un cóctel muy normal. Nadie se queja de momento.'
          : quedan === 0 ? 'No queda un solo plato que puedan compartir todos. Hace falta pensar otro menú, no quitar cosas.'
            : `${quedan === 1 ? 'Queda 1 plato' : `Quedan ${quedan} platos`} que puede comer toda la mesa. ${peor.quien} puede con ${peor.n} de los ocho.`}</p>
        <p className="text-sm mt-3 max-w-3xl">Recetas de siempre, para que se entienda la idea: cada cocina cambia ingredientes y las trazas también cuentan. Manda tu ficha, no esta.</p>
        <p className="text-xs mt-4 max-w-4xl">Fotos de Wikimedia Commons: {creditos.map((c, i) => <span key={c.plato}>{i > 0 && '; '}{c.plato}, <a className="underline" href={c.url} target="_blank" rel="noopener noreferrer">{c.autor}</a> ({c.licencia})</span>)}.</p>
      </div>
    </section>
  );
}
