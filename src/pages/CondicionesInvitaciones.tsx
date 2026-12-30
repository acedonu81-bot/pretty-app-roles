import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Cabecera from '@/invitaciones/venta/Cabecera';
import { euros, PRECIO_INVITACION } from '@/invitaciones/reglas';
import { seCobra } from '@/invitaciones/cobro';
import '@/invitaciones/comun.css';

/** BORRADOR: lo tiene que revisar la gestoría antes de cobrar la primera invitación. */
export default function CondicionesInvitaciones() {
  return (
    <div className="iv">
      <Helmet>
        <title>Condiciones de las invitaciones | XPEAK</title>
        <link rel="canonical" href="https://xpeak.es/condiciones-invitaciones" />
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <Cabecera />
      <main className="box legal">
        <h1>Condiciones de las invitaciones</h1>
        <h2>Quién la ofrece</h2>
        <p>Daniel Acedo Núñez, NIF 53022503M. Contacto: info@xpeak.site. Más datos en el <Link to="/aviso-legal">Aviso legal</Link>.</p>
        <h2>Qué incluye</h2>
        <p>Una invitación digital para un evento: su página, las confirmaciones de los invitados y un panel para ver la lista, cambiar los datos o desactivarla. Admite hasta 1.000 respuestas.</p>
        <h2>Precio</h2>
        <p>{seCobra() ? `${euros(PRECIO_INVITACION)}, IVA incluido. Es un solo pago por evento, con tarjeta en Stripe. No es una suscripción y no se renueva.` : 'Gratis. No pedimos tarjeta.'}</p>
        <h2>Hasta cuándo funciona</h2>
        <p>Desde que la creas hasta la fiesta. La invitación y la lista de invitados se borran 30 días después de la fecha del evento. Avisamos por correo 14 y 3 días antes.</p>
        {seCobra() && <><h2>Devoluciones</h2>
        <p>Tienes 14 días para desistir de una compra a distancia. Al pagar pides que la invitación se active en ese momento y aceptas que, una vez activada, pierdes ese derecho.</p>
        <p>Si la invitación no funciona por un fallo nuestro, escríbenos a info@xpeak.site: lo arreglamos o te devolvemos el dinero.</p></>}
        <h2>Los datos de tus invitados</h2>
        <p>Guardamos el nombre, si viene y cuántos acompañantes trae cada invitado. Solo los ves tú, desde tu panel. No los usamos para publicidad ni les escribimos. Cualquiera que tenga el enlace puede abrir la invitación y ver el lugar y la hora, así que mándalo solo a quien quieras invitar.</p>
        <p>Si la fiesta es de un menor, pon solo su nombre de pila. Más información en la <Link to="/privacidad">política de privacidad</Link>.</p>
        <h2>Qué no se puede publicar</h2>
        <p>Contenido ilegal, insultos o datos de otras personas sin su permiso. Podemos desactivar una invitación que lo incumpla.</p>
      </main>
    </div>
  );
}
