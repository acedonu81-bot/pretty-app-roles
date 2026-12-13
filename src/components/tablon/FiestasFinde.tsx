import { PartyPopper, Plus } from 'lucide-react';
import type { Anuncio } from '@/lib/tablon';
import { fotoTablon } from './TarjetaAnuncio';

/** Eventos de este finde sobre fondo de fiesta. `tira` = carrusel para móvil. */
export default function FiestasFinde({ fiestas, onVoy, onPublicar, tira = false }: {
  fiestas: Anuncio[];
  onVoy: (id: string) => void;
  onPublicar: () => void;
  tira?: boolean;
}) {
  return (
    <section className="rounded-[20px] p-3.5 text-white"
      style={{ background: 'linear-gradient(140deg,#db2777,#7c3aed,#2563EB,#db2777)', backgroundSize: '300% 300%', animation: 'tablon-flow 12s linear infinite' }}>
      <h2 className="flex items-center gap-1.5 text-[14px] font-extrabold"><PartyPopper size={16} /> Eventos este finde</h2>
      {fiestas.length === 0 && <p className="text-[12.5px] mt-1.5 opacity-90">Todavía no hay ninguno apuntado. ¿Tienes fiesta, bolo abierto o sesión?</p>}
      {fiestas.length > 0 && (
        <div className={tira ? 'flex gap-2.5 overflow-x-auto snap-x mt-2.5 [scrollbar-width:none]' : 'space-y-2.5 mt-2.5'}>
          {fiestas.map(f => {
            const foto = fotoTablon(f.foto_path);
            const d = new Date(`${f.fecha_evento}T12:00:00`);
            return (
              <div key={f.id} className={`relative overflow-hidden rounded-2xl snap-start flex-none ${tira ? 'w-60 h-36' : 'h-28'}`} style={{ background: 'rgba(0,0,0,0.25)' }}>
                {foto && <img src={foto} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_18%]" />}
                <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(0deg,rgba(0,0,0,0.85),rgba(0,0,0,0.05))' }} />
                <span className="absolute top-2 left-2 rounded-xl bg-white px-2 py-1 text-center text-[10px] font-extrabold uppercase" style={{ color: '#db2777' }}>
                  <b className="block text-base leading-none">{d.getDate()}</b>{d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '')}
                </span>
                <span className="absolute left-2.5 bottom-2 right-20 min-w-0 text-[13px]">
                  <b className="block truncate">{f.titulo}</b>
                  <small className="block truncate text-[11px] opacity-90">{f.autor_nombre}{f.hora ? ` · ${f.hora.slice(0, 5)}` : ''}</small>
                </span>
                <button type="button" onClick={() => onVoy(f.id)} aria-pressed={f.yo_voy} className="absolute right-2 bottom-2 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold"
                  style={f.yo_voy ? { background: '#D4AF37', color: '#111' } : { background: '#fff', color: '#111' }}>
                  Voy · {f.voy}
                </button>
              </div>
            );
          })}
        </div>
      )}
      <button type="button" onClick={onPublicar} className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-[13px] font-extrabold" style={{ color: '#111' }}>
        <Plus size={15} /> Publica la tuya
      </button>
    </section>
  );
}
