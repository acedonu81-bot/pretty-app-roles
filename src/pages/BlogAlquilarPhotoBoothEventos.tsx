import { Camera, Gift } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TuTiraDeFotos from '@/components/blog-guia/TuTiraDeFotos';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-alquilar-photo-booth-en-eventos';
const C = '#BE185D';
const AEPD = 'https://www.aepd.es/';

export default function BlogAlquilarPhotoBoothEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo alquilar tu photo booth en bodas y eventos" h1="Cómo conseguir más alquileres para tu photo booth"
      metaDesc="Guía para empresas de photo booth y fotomatón en España: cómo presentar tu servicio, qué preguntan los organizadores y cómo conseguir bodas, comuniones y eventos de empresa."
      entradilla="Nadie recuerda el centro de mesa. La tira con los primos haciendo el tonto sigue en la nevera dos años después. Vendes eso, y conviene enseñarlo antes que la cabina."
      publicada="2026-10-26" migas={[{ nombre: 'Photo booth', href: '/directorio/photo-booth' }, { nombre: 'Alquilar más' }]}
      foto={foto('cabina-1', 'Amigos riendo con copas de champán en una fiesta', 'center 35%')} color={C}
      pieza={<TuTiraDeFotos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Hazte la tira' }, { id: 'sitio', label: 'Dónde poner la cabina' }, { id: 'plantilla', label: 'La plantilla se vende sola' }, { id: 'datos', label: 'Qué haces con las fotos' }]}
      pregunta="¿Tienes photo booth o quieres uno?"
      caminos={[
        { id: 'tengo', titulo: 'Tengo photo booth', Icon: Camera, color: C, indice: [{ id: 'respuestas', label: 'Contesta antes de que pregunten' }, { id: 'calendario', label: 'Más allá de las bodas' }], contenido: <>
          <H2 id="respuestas">Contesta antes de que te pregunten</H2>
          <P>Siempre son las mismas siete dudas. Ponlas en tu perfil y te ahorras diez mensajes por boda.</P>
          <Lista color={C} filas={[
            { que: 'Espacio', como: 'Cuántos metros ocupa contando la cola. Con una foto y una persona al lado se entiende mejor que con números.' },
            { que: 'Montaje', como: 'Cuánto tardas y si puedes hacerlo antes de que llegue la gente. Y si pasa por una puerta normal.' },
            { que: 'Copias', como: 'Si imprimes una tira por foto o una para cada persona que sale. Es la diferencia entre dos rollos de papel y cinco.' },
            { que: 'Atención', como: 'Si te quedas tú. Una cabina sola se llena de copas en media hora.' },
            { que: 'Atrezo', como: 'Pocas cosas y buenas. Un sombrero grande hace más que veinte bigotes de cartón.' },
            { que: 'Digital', como: 'Cómo reciben las fotos los invitados y cuándo le das todas a la pareja.' },
            { que: 'Horas', como: 'Desde cuándo cuentan y qué cuesta alargar.' },
          ]} />
          <H2 id="calendario">Más allá de las bodas</H2>
          <P>Las bodas se cierran con un año de antelación y se concentran en sábado. Para el resto hay otros clientes: tiendas que inauguran, empresas en diciembre, colegios en junio, fiestas de quince años. Las marcas pagan por ver su logo en doscientas neveras.</P>
          <Invitacion color={C} titulo="Enseña tus tiras" texto="Tres fotos hechas en tu cabina dicen más que el modelo de la cámara." boton="Crear mi perfil de photo booth" href="/auth?mode=register&role=photo-booth" />
        </> },
        { id: 'quiero', titulo: 'Quiero uno', Icon: Gift, color: '#1D4ED8', indice: [{ id: 'comprobar', label: 'Qué comprobar' }], contenido: <>
          <H2 id="comprobar">Qué comprobar antes de reservar</H2>
          <Lista color="#1D4ED8" filas={[
            { que: 'Una tira real', como: 'Pide fotos de otra boda, tal como salen de la máquina. Mira las caras: si están oscuras, la tuya también lo estará.' },
            { que: 'La plantilla', como: 'Que te la enseñen con vuestros nombres antes del día.' },
            { que: 'La hora', como: 'Que empiece cuando arranca el baile. Durante la cena no va nadie.' },
          ]} />
          <P>Los precios están en <A href="/blog/photobooth-precio-boda-evento">photo booth para boda</A>.</P>
          <Invitacion color="#1D4ED8" titulo="Mira cabinas cerca de ti" boton="Ver photo booth" href="/directorio/photo-booth" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué eventos alquilan más photo booth?', a: 'Bodas, comuniones, fiestas de empresa y cumpleaños grandes. También inauguraciones de tiendas y fiestas de fin de curso.' },
        { q: '¿Qué datos debo dar en mi perfil?', a: 'Tipo de cabina, espacio que ocupa, si imprime, qué atrezo llevas, si alguien la atiende, cómo se entregan las fotos y cuánto cuesta cada hora de más.' },
        { q: '¿Puedo publicar las fotos de los invitados?', a: 'Solo con el permiso de quien sale, y si es menor, con el de su familia. Para enseñar tu trabajo, haz una sesión con amigos o pide permiso por escrito a la pareja y a quien aparezca.' },
        { q: '¿Cómo consigo más alquileres?', a: 'Enseña tiras reales, ofrece una plantilla personalizada y crea tu perfil donde los organizadores buscan photo booth por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/photobooth-precio-boda-evento">cuánto cuesta un photo booth</A>.</>} tag="Eventos"
    >
      <P>Quien organiza una boda ya sabe lo que es un photo booth. Lo que no sabe es si el tuyo hace fotos bonitas, y casi nadie se lo enseña: <S>mandan una foto de la máquina vacía</S>. Manda la tira.</P>
      <H2 id="sitio">Dónde poner la cabina</H2>
      <P>La misma cabina hace cuatrocientas fotos en un sitio y sesenta en otro. Elige tú el sitio, no lo dejes para el camarero.</P>
      <Lista color={C} filas={[
        { que: 'Sí', como: 'De camino a la barra o a los aseos. Todo el mundo pasa por ahí tres veces, y la segunda ya se para.' },
        { que: 'También', como: 'Al borde de la pista, donde se vea a la gente reírse. La risa hace cola.' },
        { que: 'No', como: 'En otra sala. Aunque sea preciosa, no va nadie.' },
        { que: 'Cuidado', como: 'Con el altavoz al lado, que hace vibrar la foto, y con las luces de color de frente, que ponen a todo el mundo verde.' },
      ]} />
      <FotoGrande foto={foto('cabina-2', 'Cámara y focos montados frente a un fondo liso')} pie="Una luz grande y de frente perdona casi todo. Es lo que más se nota en la tira." />
      <H2 id="plantilla">La plantilla se vende sola</H2>
      <P>Los nombres, la fecha y un color de la boda. Tardas diez minutos y es lo que decide entre dos cabinas iguales. Mándala por mensaje el mismo día que te piden precio, ya con sus nombres puestos. Cuesta decirle que no a algo que ya lleva tu nombre.</P>
      <H2 id="datos">Qué haces con las fotos</H2>
      <P>En esas fotos sale gente que se puede reconocer, y muchas veces niños. Eso son datos personales. Cuenta por escrito quién las guarda, cuánto tiempo y quién las ve, y borra la tarjeta cuando se las hayas entregado a la pareja. La <A href={AEPD}>Agencia Española de Protección de Datos</A> tiene guías para empresas pequeñas.</P>
    </GuiaRevista>
  );
}
