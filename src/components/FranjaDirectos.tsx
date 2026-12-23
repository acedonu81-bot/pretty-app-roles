import { Play } from 'lucide-react';
import VisorVideo from '@/components/VisorVideo';
import { fotoOptimizada } from '@/lib/imagen';
import type { VideoFicha } from '@/lib/videoFicha';

export interface Directo { id: string | number; nombre: string; zona: string; foto: string | null; video: VideoFicha }

/** Tira de vídeos grandes sobre el directorio de grupos: se desliza en horizontal. */
const FranjaDirectos = ({ grupos }: { grupos: Directo[] }) => {
  if (!grupos.length) return null;
  return (
    <section className="mb-5" aria-label="Grupos en directo">
      <h3 className="text-base font-black mb-2.5" style={{ color: '#111' }}>Grupos en directo</h3>
      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2">
        {grupos.map(g => {
          const portada = g.video.portada ?? (g.foto ? fotoOptimizada(g.foto, 600) : null);
          return (
            <VisorVideo key={g.id} video={g.video} nombre={g.nombre}
              className="relative shrink-0 snap-start w-[82%] sm:w-[360px] aspect-video rounded-2xl overflow-hidden text-left bg-black">
              {portada && <img src={portada} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />}
              <span className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,.82), transparent 60%)' }} />
              <span className="absolute left-3 right-3 bottom-3 flex items-center gap-3">
                <span className="shrink-0 w-11 h-11 rounded-full flex items-center justify-center" style={{ background: '#FFFDF7', color: '#1a1208', border: '2px solid #D4AF37' }}>
                  <Play size={16} fill="currentColor" style={{ marginLeft: 2 }} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-black text-white truncate">{g.nombre}</span>
                  <span className="block text-xs truncate" style={{ color: '#F5D77A' }}>{g.zona}</span>
                </span>
              </span>
            </VisorVideo>
          );
        })}
      </div>
    </section>
  );
};

export default FranjaDirectos;
