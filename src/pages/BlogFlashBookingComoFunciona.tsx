import { PartyPopper, Smartphone } from 'lucide-react';
import GuiaRevista, { A, Cifra, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AsiLeLlega from '@/components/blog-guia/AsiLeLlega';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-funciona-flash-booking-xpeak';
const C = '#1E40AF';

export default function BlogFlashBookingComoFunciona() {
  return (
    <GuiaRevista
      path={path} titulo="Flash Booking XPEAK: cómo contratar personal para eventos en horas" h1="Flash Booking XPEAK: cómo contratar personal para eventos en horas"
      metaDesc="Qué es el Flash Booking de XPEAK: mandas una solicitud con la fecha y el sitio, les llega a los profesionales de la zona y te escribe el que está libre."
      entradilla="Tu DJ se ha puesto malo y es jueves. Puedes llamar a veinte, uno por uno, o preguntarles a todos a la vez."
      publicada="2026-06-10" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Cómo funciona XPEAK', href: '/como-funciona' }, { nombre: 'Flash Booking' }]}
      foto={foto('flash-1', 'Tres amigas con diademas se ríen con bengalas encendidas en la mano', '50% 45%')} color={C}
      pieza={<AsiLeLlega articulo={path} />}
      indice={[{ id: 'pieza', label: 'Así le llega a él' }, { id: 'pasos', label: 'Qué pasa cuando envías' }, { id: 'sirve', label: 'Para qué sirve y para qué no' }]}
      pregunta="¿Lo pides o te llega?"
      caminos={[
        { id: 'pido', titulo: 'Necesito a alguien', Icon: PartyPopper, color: C, indice: [{ id: 'escribir', label: 'Qué escribir para que contesten' }], contenido: <>
          <H2 id="escribir">Qué escribir para que contesten</H2>
          <Lista color={C} filas={[
            { que: 'La hora', como: 'De cuándo a cuándo. «Por la noche» obliga a preguntarte, y el que tiene prisa pasa al siguiente.' },
            { que: 'El sitio', como: 'El pueblo, no solo la provincia. Y si hay que subir escaleras con altavoces.' },
            { que: 'Cuántos sois', como: 'Veinte o doscientos. Cambia el equipo, el coche y el precio.' },
            { que: 'Lo que hay', como: 'Si el local tiene sonido, dilo. A lo mejor el que está libre viene en moto.' },
            { que: 'Tu presupuesto', como: 'Aunque sea a ojo. Si no llega, te lo dicen y ajustáis las horas.' },
          ]} />
          <Invitacion color={C} titulo="Pregunta ahora" texto="No hace falta registrarse. Confirmas tu correo y la solicitud sale." boton="Enviar solicitud" href="/pedir" />
        </> },
        { id: 'recibo', titulo: 'Soy profesional', Icon: Smartphone, color: '#0F766E', indice: [{ id: 'primero', label: 'Que te cojan a ti' }], contenido: <>
          <H2 id="primero">Que te cojan a ti</H2>
          <P>Pulsa «Me interesa» solo si puedes ir. Y escribe enseguida: tu precio con lo que incluye, y una pregunta concreta sobre su fiesta. «Hola, estoy interesado» lo mandan todos.</P>
          <P>Ten las notificaciones encendidas y la ciudad bien puesta en el perfil. Las solicitudes llegan a los que están a menos de 150 kilómetros. Si vives en Toledo y pone Cádiz, no te enteras de nada.</P>
          <Invitacion color="#0F766E" titulo="Que te avisen de lo de tu zona" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué es el Flash Booking de XPEAK?', a: 'Una solicitud que mandas una vez y les llega a los profesionales de la zona que hacen lo que pides. Los que están libres pulsan «Me interesa» y te escriben por el chat con su precio.' },
        { q: '¿Cuánto tardan en contestar?', a: 'Depende del día, de la ciudad y del oficio. El aviso les llega al momento, pero contestan cuando lo ven. Un sábado por la noche los DJs están pinchando. Si es para hoy, escribe también tú a dos o tres desde su perfil.' },
        { q: '¿Tengo que registrarme para pedir?', a: 'No. Rellenas la solicitud y confirmas tu correo con un enlace. Desde ese mismo enlace ves quién te ha contestado.' },
        { q: '¿Cómo se paga?', a: 'Directamente al profesional, como quedéis entre los dos. XPEAK no toca ese dinero. Dejad por escrito en el chat el precio, las horas y qué incluye.' },
      ]}
      sigue={<>Sigue con <A href="/como-funciona">cómo funciona XPEAK</A> o con <A href="/blog/como-contratar-personal-para-un-evento">cómo contratar personal para un evento</A>.</>} tag="Eventos"
    >
      <P>Flash Booking es un nombre muy largo para una cosa sencilla: <S>escribes una vez y les suena el móvil a todos los que te pueden sacar del lío</S>. Tú solo hablas con los que están libres.</P>
      <H2 id="pasos">Qué pasa cuando envías</H2>
      <Cifra n="150 km" color={C}>a la redonda. A los profesionales de tu oficio que están más lejos no les avisamos, porque no iban a ir.</Cifra>
      <Lista color={C} filas={[
        { que: 'Escribes', como: 'Qué necesitas, qué día, dónde y para cuántos. Un par de minutos.' },
        { que: 'Confirmas tu correo', como: 'Pulsas un enlace. Sirve para que nadie mande bromas con tu dirección.' },
        { que: 'Les llega', como: 'Un aviso en el móvil y un correo, con la fecha y el pueblo.' },
        { que: 'Te escriben', como: 'El que puede pulsa «Me interesa» y te manda un mensaje con su precio.' },
        { que: 'Eliges tú', como: 'Miras su perfil, le preguntas lo que quieras y quedáis. O no quedáis.' },
      ]} />
      <H2 id="sirve">Para qué sirve y para qué no</H2>
      <P>Sirve cuando algo se ha caído y hay que resolverlo ya: el DJ que se pone malo, veinte invitados de más, un local que «sí tenía altavoces» y no los tenía. También para una fiesta de dentro de un mes, si no te apetece ir perfil por perfil.</P>
      <P>No hace milagros. Si pides un cuarteto de cuerda para esta noche en un pueblo de Teruel, puede que no conteste nadie. En una ciudad grande y con un DJ, es otra historia. Cuanto antes mandes la solicitud, más gente libre queda.</P>
    </GuiaRevista>
  );
}
