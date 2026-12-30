import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface Hueco { nombre: string; foto: string }

/** Cómo quedaría el evento de quien mira: escribe el nombre y lo ve puesto sobre la foto. */
export default function VisorEvento({ hueco, onPublicar, onCerrar }: { hueco: Hueco; onPublicar: (titulo: string) => void; onCerrar: () => void }) {
  const [titulo, setTitulo] = useState('');
  const [voy, setVoy] = useState(false);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [onCerrar]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Así quedaría tu evento"
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center gap-3 p-4 overflow-y-auto"
      style={{ background: 'rgba(0,0,0,0.88)' }} onClick={e => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="relative flex-none w-full max-w-[340px] h-[min(520px,56vh)] rounded-3xl overflow-hidden text-white text-left">
        <img src={hueco.foto} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(0deg,rgba(0,0,0,0.92),rgba(0,0,0,0) 55%,rgba(0,0,0,0.35))' }} />
        <button type="button" onClick={onCerrar} aria-label="Cerrar" className="absolute top-3 right-3 w-9 h-9 rounded-full grid place-items-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <X size={18} />
        </button>
        <div className="absolute left-4 right-4 bottom-4">
          <h3 className="text-[28px] font-extrabold leading-tight break-words text-white" style={{ fontFamily: 'Syne, sans-serif' }}>{titulo.trim() || hueco.nombre}</h3>
          <p className="text-[13px] mt-1 mb-3">Tu fecha y hora · Tu ciudad</p>
          <button type="button" onClick={() => setVoy(!voy)} aria-pressed={voy} className="rounded-full px-5 py-2.5 text-sm font-extrabold"
            style={voy ? { background: '#D4AF37', color: '#111' } : { background: '#DB2777', color: '#fff' }}>
            Voy · {voy ? 1 : 0}
          </button>
        </div>
      </div>
      <div className="flex-none w-full max-w-[340px] rounded-2xl bg-white p-3.5 text-left">
        <label className="block text-xs font-extrabold" style={{ color: '#111' }}>
          Escribe el nombre de tu evento
          <input value={titulo} onChange={e => setTitulo(e.target.value)} maxLength={80} placeholder="Ej. Cumple de Marta en la sala"
            className="mt-1.5 w-full rounded-xl px-3 py-3 text-base font-normal bg-white" style={{ border: '1px solid rgba(0,0,0,0.15)', color: '#111' }} />
        </label>
        <button type="button" onClick={() => onPublicar(titulo.trim())} className="mt-2.5 w-full rounded-full py-3 text-sm font-extrabold" style={{ background: '#D4AF37', color: '#111' }}>
          Publicar el mío
        </button>
      </div>
    </div>,
    document.body,
  );
}
