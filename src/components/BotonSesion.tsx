import { Pause, Play } from 'lucide-react';
import { useSesionFicha, type SesionDeFicha } from '@/hooks/useSesionFicha';

/** Play discreto sobre la foto de las fichas de DJ que no están en el podio. */
const BotonSesion = (sesion: SesionDeFicha) => {
  const { sonando, etiqueta, alPulsar } = useSesionFicha(sesion);
  return (
    <button type="button" onClick={alPulsar} aria-label={etiqueta}
      className={`boton-sesion${sonando ? ' boton-sesion-sonando' : ''}`}>
      {sonando ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" style={{ marginLeft: 2 }} />}
    </button>
  );
};

export default BotonSesion;
