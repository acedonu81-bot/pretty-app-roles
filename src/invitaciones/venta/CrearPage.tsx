import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { Eye, Pencil } from 'lucide-react';
import Cabecera from './Cabecera';
import Formulario, { irAlCampo, type Error } from '../Formulario';
import Invitacion from '../Invitacion';
import { guardarBorrador, leerBorrador, volcarSolicitud } from '../borrador';
import { hoyMadrid, validarDatos } from '../reglas';
import { medir } from '../medir';
import '../comun.css';
import '../venta.css';

export default function CrearPage() {
  const navigate = useNavigate();
  const [b] = useState(() => volcarSolicitud(leerBorrador()));
  const [plantilla, setPlantilla] = useState(b.plantilla);
  const [datos, setDatos] = useState(b.datos);
  const [fallo, setFallo] = useState<Error | null>(null);
  const [viendo, setViendo] = useState(false);
  useEffect(() => { medir('empieza'); }, []);
  useEffect(() => { guardarBorrador({ ...b, plantilla, datos }); }, [b, plantilla, datos]);

  const seguir = () => {
    const v = validarDatos(datos, hoyMadrid());
    if (v.ok === false) { setFallo(v); setViendo(false); irAlCampo(v.campo); return; }
    navigate('/invitaciones/ultimo-paso');
  };
  return (
    <div className="iv">
      <Helmet><title>Crea tu invitación | XPEAK</title><meta name="robots" content="noindex" /></Helmet>
      <Cabecera />
      <main className={`w ed${viendo ? ' ver' : ''}`}>
        <div className="form">
          <h1>Tu invitación</h1>
          <Formulario plantilla={plantilla} elegir={setPlantilla} datos={datos} cambiar={d => { setFallo(null); setDatos(d); }} fallo={fallo} />
        </div>
        <div className="prev"><div><div className="phone"><div className="scroll" tabIndex={0} aria-label="Vista previa">
          <Invitacion plantilla={plantilla} datos={datos} previa />
        </div></div></div></div>
        <div className="barra">
          <button type="button" className="btn s solo-m" onClick={() => { setViendo(v => !v); window.scrollTo(0, 0); }}>
            {viendo ? <Pencil className="i" aria-hidden /> : <Eye className="i" aria-hidden />}{viendo ? 'Editar' : 'Ver'}
          </button>
          <button type="button" className="btn" onClick={seguir}>Continuar</button>
        </div>
      </main>
    </div>
  );
}
