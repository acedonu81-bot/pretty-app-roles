import { lazy, Suspense, useState } from 'react';
import { createPortal } from 'react-dom';
import { Headphones, Play, X } from 'lucide-react';
import { usePodioSets } from '@/hooks/usePodioSets';
import { fotoOptimizada } from '@/lib/imagen';

const SetFilaArtista = lazy(() => import('@/components/SetFilaArtista'));

const ORDEN: (1 | 2 | 3)[] = [2, 1, 3];
const ESCALON = { 1: { alto: 84, fondo: 'linear-gradient(#D4AF37,#a9871f)' }, 2: { alto: 60, fondo: 'linear-gradient(#9ca3af,#6b7280)' }, 3: { alto: 44, fondo: 'linear-gradient(#c2814b,#8a5528)' } };

/** Los 3 sets más escuchados en forma de podio; al tocar una foto sale su reproductor. */
export default function PodioCompacto({ viewerId, onRegistro }: { viewerId?: string; onRegistro: () => void }) {
  const podio = usePodioSets();
  const [abierto, setAbierto] = useState<1 | 2 | 3 | null>(null);
  if (!podio.length) return null;
  const sonando = podio.find(p => p.puesto === abierto);

  return (
    <section className="rounded-[20px] p-4" style={{ background: 'linear-gradient(180deg,#FFFDF7,#FBF3DD)', border: '1px solid rgba(212,175,55,0.3)' }}>
      <h2 className="flex items-center gap-1.5 text-[14px] font-extrabold mb-1" style={{ color: '#111' }}>
        <Headphones size={15} style={{ color: '#2563EB' }} /> Los 3 más escuchados
      </h2>
      <p className="text-[11px] mb-3" style={{ color: '#888' }}>Últimos 30 días · toca una foto para escuchar</p>
      <div className="flex items-end gap-1.5">
        {ORDEN.map(n => {
          const p = podio.find(x => x.puesto === n);
          if (!p) return <div key={n} className="flex-1" />;
          const img = p.portada || p.foto;
          const lado = n === 1 ? 72 : 56;
          const nombre = p.nombre ?? 'DJ';
          return (
            <button key={n} type="button" aria-label={`Escuchar a ${nombre}`} aria-pressed={abierto === n}
              onClick={() => setAbierto(abierto === n ? null : n)} className="flex-1 min-w-0 flex flex-col items-center gap-1.5">
              <span className="relative block" style={{ width: lado, height: lado }}>
                {img
                  ? <img src={fotoOptimizada(img, 160)} alt="" className="w-full h-full rounded-full object-cover" style={{ border: '3px solid #D4AF37' }} />
                  : <span className="block w-full h-full rounded-full" style={{ background: 'linear-gradient(135deg,#E3B54F,#B8941E)' }} />}
                <span className="absolute -right-1 -bottom-1 w-6 h-6 rounded-full grid place-items-center" style={{ background: '#111', color: '#fff' }}>
                  <Play size={12} fill="currentColor" />
                </span>
              </span>
              <b className="text-xs truncate max-w-full" style={{ color: '#111' }}>{nombre}</b>
              <span className="w-full rounded-t-xl grid place-items-center text-xl font-extrabold text-white motion-safe:animate-in motion-safe:slide-in-from-bottom-4"
                style={{ height: ESCALON[n].alto, background: ESCALON[n].fondo }}>{n}</span>
            </button>
          );
        })}
      </div>
      {/* La columna es estrecha: el reproductor va en una barra flotante. */}
      {sonando && createPortal(
        <div className="fixed left-1/2 -translate-x-1/2 bottom-24 sm:bottom-4 z-[60] w-[min(600px,calc(100vw-24px))] max-h-[60vh] overflow-y-auto rounded-2xl bg-white p-2 pt-8 shadow-2xl"
          style={{ border: '1px solid rgba(212,175,55,0.4)' }}>
          <button type="button" aria-label="Cerrar reproductor" onClick={() => setAbierto(null)} className="absolute right-2 top-1.5 p-1" style={{ color: '#6b7280' }}>
            <X size={16} />
          </button>
          <Suspense fallback={<p className="text-xs text-center py-4" style={{ color: '#888' }}>Cargando…</p>}>
            <SetFilaArtista key={sonando.set_url} url={sonando.set_url} autor={sonando.nombre ?? 'DJ'} ficha={null} numero={sonando.puesto}
              destacado={false} estiloPorDefecto={null} djUserId={sonando.dj_user_id} viewerId={viewerId} onIniciarSesion={onRegistro} />
          </Suspense>
        </div>,
        document.body,
      )}
    </section>
  );
}
