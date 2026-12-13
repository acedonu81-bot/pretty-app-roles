import { Plus } from 'lucide-react';
import type { Anuncio } from '@/lib/tablon';
import { fotoOptimizada } from '@/lib/imagen';

const Anillo = ({ children }: { children: React.ReactNode }) => (
  <span className="relative block w-[66px] h-[66px]">
    <span aria-hidden="true" className="absolute inset-0 rounded-full motion-safe:animate-[spin_6s_linear_infinite]"
      style={{ background: 'conic-gradient(#D4AF37,#DB2777,#7c3aed,#2563EB,#D4AF37)' }} />
    <span className="absolute inset-[3px] rounded-full overflow-hidden grid place-items-center" style={{ border: '3px solid #F3EDE1', background: '#111', color: '#fff' }}>
      {children}
    </span>
  </span>
);

/** Círculos de arriba: publicar tu evento y quién tiene fiesta esta semana. */
export default function CirculosFiestas({ fiestas, onPublicar, onIr }: {
  fiestas: Anuncio[];
  onPublicar: () => void;
  onIr: (id: string) => void;
}) {
  const boton = 'flex-none w-[72px] flex flex-col items-center gap-1.5 text-[11px] font-bold transition-transform hover:-translate-y-1';
  return (
    <div className="flex gap-3 overflow-x-auto py-1 mb-3 [scrollbar-width:none] justify-start sm:justify-center">
      <button type="button" onClick={onPublicar} className={boton} style={{ color: '#111' }}>
        <Anillo><Plus size={24} /></Anillo>Tu evento
      </button>
      {fiestas.map(f => (
        <button key={f.id} type="button" onClick={() => onIr(f.id)} className={boton} style={{ color: '#111' }}>
          <Anillo>
            {f.autor_foto
              ? <img src={fotoOptimizada(f.autor_foto, 140)} alt="" className="w-full h-full object-cover" />
              : <b className="text-lg">{(f.autor_nombre ?? '?').charAt(0)}</b>}
          </Anillo>
          <span className="truncate max-w-full">{f.autor_nombre ?? 'Evento'}</span>
        </button>
      ))}
    </div>
  );
}
