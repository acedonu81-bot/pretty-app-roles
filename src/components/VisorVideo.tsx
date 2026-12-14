import { Play } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useReproductorConcurso } from '@/components/concurso/ReproductorConcurso';
import type { VideoFicha } from '@/lib/videoFicha';

/** Botón que abre el vídeo encima de la página. Para la sesión de audio si sonaba. */
const VisorVideo = ({ video, nombre, className = 'boton-sesion', children }: {
  video: VideoFicha; nombre: string; className?: string; children?: ReactNode;
}) => {
  const [abierto, setAbierto] = useState(false);
  const [fallo, setFallo] = useState(false);
  const { cerrar } = useReproductorConcurso();
  return (
    // Los clics del visor no deben llegar a la tarjeta que lo contiene.
    <span className="contents" onClick={e => e.stopPropagation()}>
      <button type="button" className={className} aria-label={`Ver el vídeo de ${nombre}`}
        onClick={e => { e.preventDefault(); cerrar(); setAbierto(true); }}>
        {children ?? <Play size={15} fill="currentColor" style={{ marginLeft: 2 }} />}
      </button>
      <Dialog open={abierto} onOpenChange={setAbierto}>
        <DialogContent aria-describedby={undefined}
          className="max-w-3xl w-[94vw] p-0 gap-0 bg-black border-0 overflow-hidden rounded-2xl [&>button]:text-white [&>button]:bg-black/60 [&>button]:opacity-100 [&>button]:p-2 [&>button]:rounded-full [&>button]:right-2 [&>button]:top-2 [&>button]:z-10">
          <DialogTitle className="text-sm font-black text-white px-4 py-3 pr-14">{nombre}</DialogTitle>
          {video.tipo === 'iframe' ? (
            <iframe className="w-full aspect-video" src={video.src} title={nombre}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          ) : fallo ? (
            // Los .mov de iPhone (HEVC) no se ven en todos los navegadores.
            <p className="text-sm text-white px-4 pb-6">Este navegador no puede reproducir el vídeo. Prueba desde el móvil o con Safari.</p>
          ) : (
            <video className="w-full max-h-[75vh]" src={video.src} controls autoPlay playsInline onError={() => setFallo(true)} />
          )}
        </DialogContent>
      </Dialog>
    </span>
  );
};

export default VisorVideo;
