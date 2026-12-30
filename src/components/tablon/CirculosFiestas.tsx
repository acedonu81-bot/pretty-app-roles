import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Anuncio } from '@/lib/tablon';
import { fotoOptimizada } from '@/lib/imagen';
import VisorEvento, { type Hueco } from './VisorEvento';

// Huecos para que se vea cómo quedaría un evento propio. No son fiestas: sin
// fecha, sitio ni autor. Cada evento real quita uno.
const HUECOS: Hueco[] = [
  { nombre: 'Tu tardeo', foto: '/videos/discomovil/confeti.jpg' },
  { nombre: 'Tu sesión', foto: '/images/portada/mesa-dj.jpg' },
  { nombre: 'Tu directo', foto: '/images/portada/fiesta-escenario.jpg' },
  { nombre: 'Tu fiesta', foto: '/images/portada/fiesta-fuegos.jpg' },
  { nombre: 'Tu show cooking', foto: '/images/pexels/roles/catering.jpg' },
];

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
  onPublicar: (titulo?: string) => void;
  onIr: (id: string) => void;
}) {
  const [hueco, setHueco] = useState<Hueco | null>(null);
  const huecos = HUECOS.slice(0, Math.max(0, HUECOS.length - fiestas.length));
  const boton = 'flex-none w-[76px] flex flex-col items-center gap-1.5 text-[11px] font-bold transition-transform hover:-translate-y-1';
  return (
    <div className="flex gap-3 overflow-x-auto py-1 mb-3 [scrollbar-width:none] justify-start sm:justify-center">
      <button type="button" onClick={() => onPublicar()} className={boton} style={{ color: '#111' }}>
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
      {huecos.map(h => (
        <button key={h.nombre} type="button" onClick={() => setHueco(h)} className={boton} style={{ color: '#111' }}>
          <Anillo><img src={h.foto} alt="" loading="lazy" className="w-full h-full object-cover" /></Anillo>
          <span className="text-center leading-tight">{h.nombre}</span>
        </button>
      ))}
      {hueco && <VisorEvento hueco={hueco} onCerrar={() => setHueco(null)} onPublicar={t => { setHueco(null); onPublicar(t); }} />}
    </div>
  );
}
