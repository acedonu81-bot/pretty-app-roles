import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { claveSesion, useReproductorConcurso, type Sesion } from '@/components/concurso/ReproductorConcurso';
import { parseStreamUrl, resolveHearthisProfile, resolveHearthisTrack, resolveSoundcloudShort } from '@/lib/streaming';
import { tituloPorDefecto } from '@/lib/setFicha';
import { esArchivoSubido } from '@/lib/sesionFicha';

export interface SesionDeFicha { url: string; djUserId: string; autor: string; titulo?: string | null; foto?: string | null }

/** El play de una ficha del directorio. Suena en la barra de abajo, que sigue al navegar y cuenta la escucha. */
export function useSesionFicha({ url, djUserId, autor, titulo, foto }: SesionDeFicha) {
  const parsed = useMemo(() => parseStreamUrl(url), [url]);
  const [embed, setEmbed] = useState<string | null>(null);

  // Los enlaces cortos y los de hearthis se resuelven antes del clic: si se
  // esperase al clic, el móvil bloquearía el arranque automático.
  useEffect(() => {
    let vivo = true;
    setEmbed(parsed && !parsed.needsResolve ? parsed.embedUrl : null);
    if (parsed?.needsResolve) {
      const pedir = parsed._soundcloudShort
        ? resolveSoundcloudShort(parsed._soundcloudShort)
        : parsed._hearthisSlug
          ? resolveHearthisTrack(parsed._hearthisUser!, parsed._hearthisSlug)
          : resolveHearthisProfile(parsed._hearthisUser!);
      pedir.then(u => { if (vivo) setEmbed(u); });
    }
    return () => { vivo = false; };
  }, [parsed]);

  const { sesion, sonandoReal, alternar, reproducir, cerrar } = useReproductorConcurso();
  const mia: Sesion | null = (parsed ? embed : esArchivoSubido(url))
    ? {
        url,
        ...(parsed ? { embedSrc: embed! } : { audioSrc: url }),
        // "Set 1" no dice nada: es lo que sale cuando el enlace no trae nombre.
        titulo: titulo || tituloPorDefecto(url, 1).replace(/^Set \d+$/, 'Sesión'),
        autor,
        foto,
        escucha: { djUserId, setUrl: url },
      }
    : null;
  const activa = !!sesion && !!mia && claveSesion(sesion) === claveSesion(mia);

  const sonando = activa && (!alternar || sonandoReal);
  const accion = !sonando ? 'Escuchar' : alternar ? 'Pausar' : 'Parar';

  const alPulsar = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (!mia) { toast.error('La sesión aún se está cargando. Prueba otra vez.'); return; }
    if (!activa) reproducir(mia);
    else if (alternar) alternar();
    else cerrar(); // hearthis no deja pausar desde fuera
  };

  return { sonando, etiqueta: `${accion} la sesión de ${autor}`, alPulsar };
}
