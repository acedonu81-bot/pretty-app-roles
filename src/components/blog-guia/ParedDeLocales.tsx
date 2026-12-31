import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { TODOS_LOS_LOCALES_INVESTIGADOS as LOCALES, type LocalInvestigado } from '@/data/localesEventosMadrid';
import { logEvent } from '@/lib/track';

const GRUPOS: { titulo: string; cat: LocalInvestigado['categoria'][] }[] = [
  { titulo: 'Discotecas y salas', cat: ['emblematico', 'sala'] },
  { titulo: 'Bares', cat: ['bar'] },
  { titulo: 'Azoteas y terrazas', cat: ['terraza'] },
  { titulo: 'Jazz, flamenco y conciertos', cat: ['huertas-latina'] },
  { titulo: 'Fincas', cat: ['finca'] },
];

/** Todos los locales por su nombre, sin fotos: las que había eran de archivo y no del local.
 *  Se filtra por tipo y se marcan los que gustan para mandarlos por WhatsApp. */
export default function ParedDeLocales({ articulo, color }: { articulo: string; color: string }) {
  const [solo, setSolo] = useState<number | null>(null);
  const [mios, setMios] = useState<string[]>([]);
  const marca = (n: string) => setMios(m => (m.includes(n) ? m.filter(x => x !== n) : [...m, n]));
  const lista = LOCALES.filter(l => mios.includes(l.nombre)).map(l => `${l.nombre} (${l.zona})${l.web ? ` ${l.web}` : ''}`).join('\n');
  return (
    <div className="mb-10">
      <div className="flex flex-wrap gap-x-5 gap-y-2 mb-6" role="group" aria-label="Tipo de local">
        {[null, ...GRUPOS.keys()].map(k => (
          <button key={String(k)} type="button" aria-pressed={solo === k} onClick={() => { setSolo(k); void logEvent('cta_click', articulo, `blog_pared ${k === null ? 'todos' : GRUPOS[k].titulo}`); }} className="py-1.5 text-base sm:text-lg font-black"
            style={{ color: solo === k ? color : '#4b5563', borderBottom: `4px solid ${solo === k ? color : 'transparent'}` }}>{k === null ? `Los ${LOCALES.length}` : GRUPOS[k].titulo}</button>))}
      </div>
      {GRUPOS.map((g, k) => (
        <div key={g.titulo} hidden={solo !== null && solo !== k}>
          <h3 className="text-sm font-black uppercase tracking-widest pt-6 pb-2" style={{ color }}>{g.titulo}</h3>
          <ul>{LOCALES.filter(l => g.cat.includes(l.categoria)).map(l => {
            const mio = mios.includes(l.nombre);
            return (
              <li key={l.nombre} className="flex items-center gap-4 py-3" style={{ borderTop: '1px solid #E7E2D6' }}>
                <div className="flex-1 min-w-0 sm:flex items-baseline justify-between gap-6">
                  {l.web ? <a href={l.web} target="_blank" rel="noopener noreferrer nofollow" className="block text-xl sm:text-3xl font-black leading-tight hover:underline underline-offset-4">{l.nombre}</a> : <span className="block text-xl sm:text-3xl font-black leading-tight">{l.nombre}</span>}
                  <span className="block text-base sm:text-right" style={{ color: '#374151' }}>{l.tipo}. <strong>{l.zona}</strong></span>
                </div>
                <button type="button" aria-pressed={mio} aria-label={mio ? `Quitar ${l.nombre} de mi lista` : `Añadir ${l.nombre} a mi lista`} onClick={() => marca(l.nombre)} className="shrink-0 w-11 h-11 flex items-center justify-center" style={{ background: mio ? color : '#fff', color: mio ? '#fff' : color, border: `2px solid ${color}` }}>{mio ? <Check size={20} /> : <Plus size={20} />}</button>
              </li>);
          })}</ul>
        </div>))}
      {mios.length > 0 && (
        <a href={`https://wa.me/?text=${encodeURIComponent(`¿Cuál os gusta?\n\n${lista}`)}`} target="_blank" rel="noopener noreferrer" onClick={() => void logEvent('cta_click', articulo, `blog_pared manda ${mios.length}`)}
          className="block mt-6 px-6 py-4 text-lg font-black text-center" style={{ background: '#FFD84D', color: '#161412' }}>Mandar {mios.length === 1 ? 'este local' : `estos ${mios.length} locales`} a mis amigos por WhatsApp</a>)}
    </div>
  );
}
