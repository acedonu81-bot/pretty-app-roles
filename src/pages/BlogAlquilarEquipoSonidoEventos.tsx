import { PartyPopper, Warehouse } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PruebaElEquipo from '@/components/blog-guia/PruebaElEquipo';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-alquilar-equipo-de-sonido-para-eventos';
const C = '#3F6212';

export default function BlogAlquilarEquipoSonidoEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo alquilar tu equipo de sonido y luces para eventos" h1="Cómo conseguir más alquileres de tu equipo de sonido y luces"
      metaDesc="Guía para quien alquila equipo de sonido, luces o DJ para eventos en España: cómo presentar tu material, qué condiciones dejar claras y cómo conseguir más alquileres."
      entradilla="Te escriben «necesito unos altavoces para el sábado» y no saben decirte más. Quien les contesta con la pregunta correcta se queda el alquiler. Quien les manda un catálogo de cuarenta páginas, no."
      publicada="2026-10-26" migas={[{ nombre: 'Alquiler de equipos', href: '/directorio/alquiler-equipos' }, { nombre: 'Alquilar más' }]}
      foto={foto('sonido-1', 'Cables conectados a una mesa de sonido')} color={C}
      pieza={<PruebaElEquipo articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Con qué equipo se oye?' }, { id: 'preguntas-tres', label: 'Las tres preguntas' }, { id: 'packs', label: 'Tres paquetes con nombre de fiesta' }, { id: 'papel', label: 'La hoja de entrega' }]}
      pregunta="¿Alquilas equipo o lo necesitas?"
      caminos={[
        { id: 'alquilo', titulo: 'Alquilo equipo', Icon: Warehouse, color: C, indice: [{ id: 'quien', label: 'Quién alquila entre semana' }, { id: 'precio', label: 'Cómo poner el precio' }], contenido: <>
          <H2 id="quien">Quién alquila entre semana</H2>
          <P>Los sábados se llenan solos. El dinero está en que el equipo no duerma en el almacén de lunes a jueves.</P>
          <Lista color={C} filas={[
            { que: 'Empresas', como: 'Reuniones, presentaciones y formaciones. Quieren dos altavoces, un micro que no falle y factura.' },
            { que: 'Colegios', como: 'Funciones, graduaciones y fiestas de fin de curso. Se repiten cada año, en las mismas fechas.' },
            { que: 'DJs y grupos', como: 'Tienen lo suyo, pero les falta para un sitio grande. Trátalos bien: alquilan muchas veces y te traen a sus clientes.' },
            { que: 'Wedding planners', como: 'Micro para la ceremonia en el jardín, sin cables a la vista. Un equipo a batería se amortiza con ellas.' },
          ]} />
          <H2 id="precio">Cómo poner el precio</H2>
          <P>Cuenta el equipo, el transporte, el montaje y la recogida por separado, y enséñalo así. Cuando el cliente ve que recoger a las cuatro de la mañana tiene un precio, a veces decide que se recoge el domingo, y ganáis los dos.</P>
          <P>Para saber cuánto cobrar por día, divide lo que te costó el equipo entre los alquileres que esperas hacer con él antes de cambiarlo, y suma reparaciones. Si el número te sale más alto que el de la competencia, mira cuántos días lo tienes parado, no el precio.</P>
          <Invitacion color={C} titulo="Tu material, donde lo buscan" texto="Fotos, para cuánta gente sirve y si vas tú a montarlo." boton="Crear mi perfil de alquiler" href="/auth?mode=register&role=alquiler" />
        </> },
        { id: 'necesito', titulo: 'Necesito equipo', Icon: PartyPopper, color: '#1D4ED8', indice: [{ id: 'pedir', label: 'Cómo pedirlo' }], contenido: <>
          <H2 id="pedir">Cómo pedirlo sin saber de sonido</H2>
          <P>No hace falta que sepas nombres ni vatios. Manda un vídeo de quince segundos dando una vuelta por el sitio y estos cuatro datos:</P>
          <Lista color="#1D4ED8" filas={[
            { que: 'Gente', como: 'Cuántos vais a ser y si van a bailar o a escuchar.' },
            { que: 'Sitio', como: 'Dentro o fuera, y si hay vecinos cerca.' },
            { que: 'Uso', como: 'Música del móvil, un DJ, alguien que habla o un grupo.' },
            { que: 'Enchufe', como: 'Dónde está el más cercano. Haz una foto.' },
          ]} />
          <Invitacion color="#1D4ED8" titulo="Mira quién alquila cerca" texto="Guarda varios con el botón «+» y pregúntales a todos con un solo formulario." boton="Ver alquiler de equipos" href="/directorio/alquiler-equipos" />
        </> },
      ]}
      faqs={[
        { q: '¿Quién alquila equipo de sonido para eventos?', a: 'Particulares que organizan fiestas, DJs y músicos que necesitan más material, colegios y empresas que hacen eventos en espacios sin equipo propio.' },
        { q: '¿Conviene pedir fianza?', a: 'Es lo habitual y protege a las dos partes. Deja por escrito la cantidad, el material entregado, su estado y cuándo la devuelves.' },
        { q: '¿Hace falta incluir un técnico?', a: 'Para una pareja de altavoces con el móvil, no. En cuanto hay varios micros, un grupo o más de cien personas, ofrécelo: evita averías y llamadas a medianoche.' },
        { q: '¿Cómo consigo más alquileres?', a: 'Presenta el material por tipo de fiesta y número de personas, contesta rápido con dos preguntas y crea tu perfil donde los organizadores buscan equipo por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-trabajar-de-tecnico-de-sonido-eventos">cómo trabajar de técnico de sonido</A> o con <A href="/blog/tecnico-de-sonido-para-eventos">cuánto cuesta un técnico</A>.</>} tag="Eventos"
    >
      <H2 id="preguntas-tres">Las tres preguntas que cierran un alquiler</H2>
      <P>Quien te escribe no busca un altavoz de doce pulgadas. <S>Busca que se oiga y que alguien le diga que con eso vale.</S> Contéstale en cinco minutos con esto:</P>
      <Lista color={C} filas={[
        { que: '¿Cuántos sois?', como: 'Decide el tamaño. Cuenta a los que bailan, no a los invitados.' },
        { que: '¿Dentro o fuera?', como: 'Al aire libre el sonido se va y no vuelve. El equipo que sobra en un salón se queda corto en un jardín.' },
        { que: '¿Quién lo enchufa?', como: 'Si la respuesta es «mi cuñado», ofrece el montaje. Te evitas una llamada a las once de la noche.' },
      ]} />
      <H2 id="packs">Tres paquetes con nombre de fiesta</H2>
      <P>Nadie entiende «2.1 activo de 2.400 W». Todo el mundo entiende «cumpleaños en el garaje». Pon el nombre de la fiesta delante y los modelos debajo, para quien sepa.</P>
      <Lista color={C} filas={[
        { que: 'Cumpleaños en casa', como: 'Dos altavoces, un micro y un cable para el móvil. Cabe en un coche y lo recoge el cliente.' },
        { que: 'Boda en el jardín', como: 'Altavoces con graves aparte, un equipo pequeño a batería para la ceremonia y dos micros sin cable. Con montaje.' },
        { que: 'Fiesta del pueblo', como: 'Lo anterior por dos, torres de luz y una persona que se queda hasta el final. Siempre con técnico.' },
      ]} />
      <FotoGrande foto={foto('tecnico-2', 'Mesa de sonido grande en un teatro')} pie="Una mesa así asusta a un cliente. Enséñale la foto de la pista llena y guarda esta para los técnicos." />
      <H2 id="papel">La hoja de entrega</H2>
      <P>Una página, dos copias. Material con su número, estado de cada pieza, hora de recogida, fianza y qué pasa si algo vuelve roto o mojado. Haz fotos al entregarlo, delante de la persona, y mándaselas en ese momento.</P>
      <P>Apunta los cables uno a uno. Los altavoces vuelven siempre; los cables, no.</P>
    </GuiaRevista>
  );
}
