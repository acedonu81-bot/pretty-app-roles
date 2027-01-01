import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, Pencil, Share2, Users } from 'lucide-react';
import Cabecera from './Cabecera';
import Portada from '../Portada';
import { PLANTILLA, EN_LISTA } from '../plantillas';
import { ejemploDe } from '../Formulario';
import { guardarBorrador, leerBorrador } from '../borrador';
import { invitacionesAnunciadas } from '../activo';
import { seCobra } from '../cobro';
import { euros, PRECIO_INVITACION, type IdPlantilla } from '../reglas';
import '../comun.css';
import '../venta.css';

const VENTAJAS = [
  [Users, 'Quién viene, al momento', 'Tus invitados responden con un toque y tú ves la lista, con acompañantes.'],
  [Share2, 'Sin apps ni registros', 'Abren el enlace desde WhatsApp y ya está.'],
  [MapPin, 'Nadie se pierde', 'Mapa y calendario en un botón.'],
  [Pencil, 'Cambia lo que quieras', 'Si se mueve la hora, la editas y el enlace sigue siendo el mismo.'],
] as const;

export default function InvitacionesPage() {
  const navigate = useNavigate();
  const usar = (plantilla: IdPlantilla) => { guardarBorrador({ ...leerBorrador(), plantilla }); navigate('/invitaciones/crear'); };
  return (
    <div className="iv">
      <Helmet>
        <title>Invitaciones digitales con confirmación por WhatsApp | XPEAK</title>
        <meta name="description" content={`Crea la invitación de tu cumpleaños o fiesta, mándala por WhatsApp y mira quién viene. Once diseños animados, sin apps ni registros. ${seCobra() ? '9,99 € por evento.' : 'Gratis.'}`} />
        <link rel="canonical" href="https://xpeak.es/invitaciones" />
        {!invitacionesAnunciadas() && <meta name="robots" content="noindex, follow" />}
      </Helmet>
      <Cabecera panel />
      <main>
        <div className="w">
          <div className="hero">
            <div>
              <h1>Tu fiesta empieza en la invitación</h1>
              <p className="p">Elige un diseño, mándalo por WhatsApp y mira quién viene sin perseguir a nadie.</p>
              <Link className="btn" to="/invitaciones/crear">Crear mi invitación</Link>
              <p className="mut" style={{ marginTop: 12 }}>{seCobra() ? `Pruébala entera antes de pagar. ${euros(PRECIO_INVITACION)} por evento.` : 'Es gratis y no hace falta tarjeta.'}</p>
            </div>
            <div className="fan">{(['hinchable', 'espejos', 'bodegon'] as const).map(k => <Portada key={k} plantilla={k} datos={ejemploDe(PLANTILLA[k])} />)}</div>
          </div>
          <section className="sec" style={{ paddingTop: 10 }}>
            <h2>Once diseños, y seguiremos sumando</h2>
            <p style={{ margin: '-12px 0 22px' }}>¿Es un cumpleaños? <Link to="/invitaciones/cumpleanos" style={{ textDecoration: 'underline', fontWeight: 600 }}>Mira las invitaciones de cumpleaños</Link></p>
            <div className="tpls">
              {EN_LISTA.map(p => (
                <button type="button" key={p.id} onClick={() => usar(p.id)}>
                  <Portada plantilla={p.id} datos={ejemploDe(p)} /><b>{p.nombre}</b><span className="mut">{p.resumen}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="sec">
            <h2>Deja de contar respuestas en el grupo</h2>
            <div className="does">{VENTAJAS.map(([Icono, t, x]) => <div key={t}><Icono className="i" aria-hidden /><p><b>{t}</b><br />{x}</p></div>)}</div>
          </section>
        </div>
        <section className="band"><div className="w">
          <div><p className="price">{seCobra() ? euros(PRECIO_INVITACION) : 'Gratis'}</p><span>{seCobra() && 'Un pago por evento, IVA incluido. '}Mándala a quien quieras: admite hasta 1.000 respuestas.</span></div>
          <Link className="btn" style={{ background: '#17130A', color: '#fff' }} to="/invitaciones/crear">Crear mi invitación</Link>
        </div></section>
      </main>
    </div>
  );
}
