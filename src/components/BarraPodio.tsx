import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { toast } from 'sonner';
import { claveSesion, useReproductorConcurso, type Sesion } from '@/components/concurso/ReproductorConcurso';
import type { PuestoPodio } from '@/hooks/usePodioSets';
import { parseStreamUrl, resolveHearthisProfile, resolveHearthisTrack, resolveSoundcloudShort } from '@/lib/streaming';
import { tituloPorDefecto } from '@/lib/setFicha';

// Barra del podio al pie de la foto (14 dic 2026, Daniel: la ficha no se pierde).
// El play suena en la barra de abajo, que sigue al navegar y cuenta la escucha.
const ONDAS = [5, 10, 7, 12, 6, 9, 13, 5, 11, 8, 4, 10, 7];

const BarraPodio = ({ set, autor }: { set: PuestoPodio; autor: string }) => {
  const parsed = useMemo(() => parseStreamUrl(set.set_url), [set.set_url]);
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
  const mia: Sesion | null = !parsed || embed
    ? {
        url: set.set_url,
        ...(parsed ? { embedSrc: embed! } : { audioSrc: set.set_url }),
        titulo: set.titulo || tituloPorDefecto(set.set_url, 1),
        subtitulo: `${autor} · sigue sonando mientras navegas`,
        escucha: { djUserId: set.dj_user_id, setUrl: set.set_url },
      }
    : null;
  const activa = !!sesion && !!mia && claveSesion(sesion) === claveSesion(mia);

  const sonando = activa && (!alternar || sonandoReal);
  const accion = !sonando ? 'Escuchar' : alternar ? 'Pausar' : 'Parar';

  const alPulsar = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!mia) { toast.error('La sesión aún se está cargando. Prueba otra vez.'); return; }
    if (!activa) reproducir(mia);
    else if (alternar) alternar();
    else cerrar(); // hearthis no deja pausar desde fuera
  };

  return (
    <div className={`podio-barra podio-m${set.puesto}${sonando ? ' podio-sonando' : ''}`}>
      <button type="button" onClick={alPulsar} className="podio-play"
        aria-label={`${accion} la sesión de ${autor}`}>
        {sonando ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
      </button>
      <span className="podio-texto">
        <b>más escuchado</b>
        <span className="podio-ondas" aria-hidden="true">
          {ONDAS.map((h, i) => <i key={i} style={{ height: h * 0.75, animationDelay: `${(i % 5) * 0.12}s` }} />)}
        </span>
      </span>
      <span className="podio-numero" aria-label={`Puesto ${set.puesto}`}>{set.puesto}</span>
    </div>
  );
};

export default BarraPodio;
