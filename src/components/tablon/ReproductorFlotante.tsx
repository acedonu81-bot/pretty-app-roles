import { lazy, Suspense, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const SetFilaArtista = lazy(() => import('@/components/SetFilaArtista'));
const EVENTO = 'xpeak-reproductor-flotante';

/** Las columnas del tablón son estrechas: el reproductor va en una barra flotante, y solo una. */
export default function ReproductorFlotante({ url, djUserId, nombre, numero, viewerId, onRegistro, onCerrar }: {
  url: string;
  djUserId: string;
  nombre: string;
  numero: number;
  viewerId?: string;
  onRegistro: () => void;
  onCerrar: () => void;
}) {
  const yo = useId();
  const cerrar = useRef(onCerrar);
  cerrar.current = onCerrar;
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: yo }));
    const otro = (e: Event) => { if ((e as CustomEvent).detail !== yo) cerrar.current(); };
    window.addEventListener(EVENTO, otro);
    return () => window.removeEventListener(EVENTO, otro);
  }, [yo]);

  return createPortal(
    <div className="fixed left-1/2 -translate-x-1/2 bottom-24 sm:bottom-4 z-[60] w-[min(600px,calc(100vw-24px))] max-h-[60vh] overflow-y-auto rounded-2xl bg-white p-2 pt-8 shadow-2xl"
      style={{ border: '1px solid rgba(212,175,55,0.4)' }}>
      <button type="button" aria-label="Cerrar reproductor" onClick={onCerrar} className="absolute right-2 top-1.5 p-1" style={{ color: '#6b7280' }}>
        <X size={16} />
      </button>
      <Suspense fallback={<p className="text-xs text-center py-4" style={{ color: '#888' }}>Cargando…</p>}>
        <SetFilaArtista key={url} url={url} autor={nombre} ficha={null} numero={numero}
          destacado={false} estiloPorDefecto={null} djUserId={djUserId} viewerId={viewerId} onIniciarSesion={onRegistro} />
      </Suspense>
    </div>,
    document.body,
  );
}
