import { KeyRound, Store } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LlenaLaSemana from '@/components/blog-guia/LlenaLaSemana';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-llenar-local-con-eventos-privados';
const C = '#3730A3';

export default function BlogLlenarLocalEventosPrivados() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo llenar tu local con eventos privados" h1="Cómo llenar tu local con eventos privados"
      metaDesc="Guía para salas, bares, discotecas y fincas que quieren alquilar su espacio para eventos privados en España: qué preguntan los organizadores y cómo conseguir más reservas."
      entradilla="El alquiler lo pagas los siete días y abres con ganas tres. Los otros cuatro hay gente buscando sitio para un cumpleaños, una cena de empresa o un bautizo, y no sabe que tu puerta se puede abrir."
      publicada="2026-10-26" migas={[{ nombre: 'Locales', href: '/directorio/locales-eventos' }, { nombre: 'Llenar tu local' }]}
      foto={foto('local-1', 'Salón de bodas con mesas vestidas y flores')} color={C}
      pieza={<LlenaLaSemana articulo={path} />}
      indice={[{ id: 'pieza', label: 'Llena la semana' }, { id: 'visita', label: 'La visita que cierra la reserva' }, { id: 'cuenta', label: '¿Cerrar al público compensa?' }, { id: 'papeles', label: 'Licencia, aforo y ruido' }]}
      pregunta="¿Tienes local o lo estás buscando?"
      caminos={[
        { id: 'tengo', titulo: 'Tengo un local', Icon: Store, color: C, indice: [{ id: 'condiciones', label: 'Las condiciones, en una página' }, { id: 'vecinos', label: 'Quién te trae los eventos' }], contenido: <>
          <H2 id="condiciones">Las condiciones, en una página</H2>
          <Lista color={C} filas={[
            { que: 'Aforo', como: 'Sentados y de pie, por separado. Son dos números distintos y todo el mundo pregunta por el que no pones.' },
            { que: 'Exclusiva', como: 'Si el sitio es entero para ellos o hay público en la otra sala.' },
            { que: 'De fuera', como: 'Si pueden traer tarta, catering o su propio DJ. Si no, dilo pronto.' },
            { que: 'Sonido', como: 'Qué equipo hay y hasta qué hora puede sonar.' },
            { que: 'Reserva', como: 'Señal, consumo mínimo si lo hay y qué pasa si anulan.' },
          ]} />
          <H2 id="vecinos">Quién te trae los eventos</H2>
          <P>El DJ que pinchó en el último cumpleaños conoce a tres personas más que buscan sitio. La fotógrafa, también. Pregúntales qué le falta a tu local para trabajar a gusto y arréglalo: un enchufe donde va la cabina y una mesa para dejar los bolsos hacen milagros.</P>
          <Invitacion color={C} titulo="Que sepan que se puede alquilar" texto="Fotos con gente, aforo, horario y qué días te quedan libres." boton="Crear el perfil de mi local" href="/auth?mode=register&role=local_eventos" />
        </> },
        { id: 'busco', titulo: 'Busco local', Icon: KeyRound, color: '#B45309', indice: [{ id: 'acertar', label: 'Cómo acertar' }], contenido: <>
          <H2 id="acertar">Cómo acertar con el sitio</H2>
          <Lista color="#B45309" filas={[
            { que: 'Prueba un jueves', como: 'O un domingo a mediodía. El mismo local suele salir más barato que un sábado por la noche.' },
            { que: 'Ve a verlo', como: 'A la misma hora de tu fiesta. La luz y el ruido de la calle cambian todo.' },
            { que: 'Pregunta', como: 'Hasta qué hora puede sonar la música y a qué hora tenéis que estar fuera. No es lo mismo.' },
          ]} />
          <P>Si es en la capital, tienes <A href="/blog/locales-para-eventos-madrid">locales para eventos en Madrid</A>.</P>
          <Invitacion color="#B45309" titulo="Compara varios de una vez" texto="Guárdalos con el botón «+» y pregúntales por tu fecha con un solo formulario." boton="Ver locales" href="/directorio/locales-eventos" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué eventos privados se pueden hacer en un local?', a: 'Cumpleaños, despedidas, cenas y fiestas de empresa, presentaciones, talleres y bautizos, siempre dentro de lo que permita la licencia del local.' },
        { q: '¿Qué debo poner en mi perfil?', a: 'Aforo sentado y de pie, fotos con gente, horarios, qué incluye el alquiler, si se puede traer catering o DJ propio y cómo se reserva.' },
        { q: '¿Cobro alquiler o consumo mínimo?', a: 'El consumo mínimo se acepta mejor en bares y restaurantes, porque el cliente siente que ese dinero se lo bebe y se lo come. El alquiler funciona en salas sin barra propia o cuando traen su catering.' },
        { q: '¿Cómo consigo más reservas?', a: 'Haz buenas fotos, deja claras las condiciones, contesta el mismo día y crea tu perfil donde los organizadores buscan locales por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/locales-para-eventos-madrid">locales para eventos en Madrid</A> o con <A href="/blog/como-conseguir-eventos-catering">cómo conseguir más eventos con tu catering</A>.</>} tag="Eventos"
    >
      <P>Cuando alguien busca sitio para su fiesta abre diez pestañas. Cierra las que no ponen cuánta gente cabe, las que solo tienen fotos vacías y las que piden llamar para todo. <S>Quedan tres. Tienes que ser una de esas tres.</S></P>
      <H2 id="visita">La visita que cierra la reserva</H2>
      <P>No enseñes un local, enseña su fiesta. Cita a la persona a la hora de su evento, con las luces puestas y la música sonando bajita. Empieza por la puerta: por aquí entran, aquí dejan los abrigos, aquí va la tarta.</P>
      <Lista color={C} filas={[
        { que: 'Antes', como: 'Pregunta cuántos son y qué celebran. Pon dos mesas montadas como quedarían.' },
        { que: 'Durante', como: 'Deja que se queden solos cinco minutos. Ahí deciden.' },
        { que: 'Después', como: 'Esa misma tarde, un mensaje con el precio cerrado y la fecha guardada durante cinco días. Sin fecha límite, no contestan.' },
      ]} />
      <FotoGrande foto={foto('local-4', 'Sala con mesas largas de madera vista desde arriba', 'center 60%')} pie="Una foto desde arriba explica el tamaño mejor que los metros cuadrados." />
      <H2 id="cuenta">¿Cerrar al público compensa?</H2>
      <P>Mira la caja de ese mismo día en las últimas cuatro semanas y saca la media. Esa cifra es tu suelo. Por debajo, abre como siempre. Por encima, cierra y duerme tranquilo, porque el dinero está cobrado antes de empezar.</P>
      <P>Los días que no abres, la cuenta es otra: solo tienes que cubrir personal, limpieza y luz. Por eso un martes puedes ser generoso con el precio y un sábado no.</P>
      <H2 id="papeles">Licencia, aforo y ruido</H2>
      <P>Tu licencia dice qué actividad puedes hacer, cuánta gente cabe y hasta qué hora. Un bar sin licencia de música no se convierte en discoteca porque la fiesta sea privada. Si tienes dudas, pregunta en tu ayuntamiento antes de aceptar la reserva, no después de la visita de la policía.</P>
    </GuiaRevista>
  );
}
