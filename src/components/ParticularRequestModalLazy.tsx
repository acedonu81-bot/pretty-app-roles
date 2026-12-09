import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import type { ParticularRequestProps } from './ParticularRequestModal';

const cargar = () => import('./ParticularRequestModal');
const Modal = lazy(cargar);

/**
 * Formulario "Soy particular" con respuesta inmediata (3 dic 2026). Es un trozo
 * aparte que solo bajaba al tocar el botón: en 4G lento, 0,7-0,85 s sin ninguna
 * señal. Ahora el panel sale al instante ("Abriendo…") y el trozo se descarga en
 * segundo plano cuando la página ya está quieta (4 s + hueco libre: el
 * requestIdleCallback solo dispara demasiado pronto), así casi siempre está listo.
 */
export function precargarFormularioParticular() { cargar().catch(() => { /* se reintenta al tocar */ }); }

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    const ric = (window as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback;
    if (ric) ric(precargarFormularioParticular, { timeout: 3000 });
    else precargarFormularioParticular();
  }, 4000);
}

function Abriendo({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={onClose} aria-busy="true">
      <div className="w-full max-w-md rounded-2xl p-6"
        style={{ background: '#fff', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}
        onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-black" style={{ color: '#111' }}>¿Qué necesitas?</h3>
        <p className="text-sm mt-3 flex items-center gap-2" style={{ color: '#555' }}>
          <Loader2 size={16} className="animate-spin motion-reduce:animate-none" /> Abriendo el formulario…
        </p>
      </div>
    </div>
  );
}

export default function ParticularRequestModalLazy(props: ParticularRequestProps) {
  return (
    <Suspense fallback={props.enLinea ? <div className="w-full max-w-md min-h-[420px]" aria-busy="true" /> : <Abriendo onClose={props.onClose} />}>
      <Modal {...props} />
    </Suspense>
  );
}
