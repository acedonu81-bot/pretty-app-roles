import { Pause, Play } from 'lucide-react';
import { useSesionFicha } from '@/hooks/useSesionFicha';
import type { PuestoPodio } from '@/hooks/usePodioSets';

// Barra del podio al pie de la foto (14 dic 2026, Daniel: la ficha no se pierde).
// El play suena en la barra de abajo, que sigue al navegar y cuenta la escucha.
const ONDAS = [5, 10, 7, 12, 6, 9, 13, 5, 11, 8, 4, 10, 7];

const BarraPodio = ({ set, autor }: { set: PuestoPodio; autor: string }) => {
  const { sonando, etiqueta, alPulsar } = useSesionFicha({ url: set.set_url, djUserId: set.dj_user_id, autor, titulo: set.titulo, foto: set.portada || set.foto });

  return (
    <div className={`podio-barra podio-m${set.puesto}${sonando ? ' podio-sonando' : ''}`}>
      <button type="button" onClick={alPulsar} className="podio-play"
        aria-label={etiqueta}>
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
