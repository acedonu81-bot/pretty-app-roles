import { Music, Search } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TocaElSaxo from '@/components/blog-guia/TocaElSaxo';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { rangoHoras } from '@/data/tarifasDj';
import { EN_VIVO } from '@/data/preciosDjFuentes';

const path = '/blog/saxofonista-precio-espana';
const C = '#7F1D1D';

export default function BlogSaxofonistaEventosPrecio() {
  return (
    <GuiaRevista
      path={path} titulo="Cuánto cobra un saxofonista para eventos en 2027" h1="Cuánto cobra un saxofonista para eventos"
      metaDesc="Precio de un saxofonista en 2027, solo, en dúo o con DJ, qué lo encarece, qué va incluido y qué preguntarle antes de un cóctel, una cena o una inauguración."
      entradilla="Un saxo llena una sala él solo. Por eso lo que cuenta es lo que no toca."
      publicada="2026-06-01" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Música"
      migas={[{ nombre: 'Música en directo', href: '/contratar-grupo-musical' }, { nombre: 'Saxofonista' }]}
      foto={foto('saxof-1', 'Un saxofonista con chaleco toca en un local con bombillas', '50% 35%')} color={C}
      pieza={<TocaElSaxo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Toca tú el saxo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sube', label: 'Qué lo encarece' }, { id: 'evento', label: 'Según el evento' }, { id: 'sonido', label: 'El sonido' }, { id: 'video', label: 'Cómo elegirlo' }]}
      pregunta="¿Lo buscas o lo tocas?"
      caminos={[
        { id: 'busco', titulo: 'Busco saxofonista', Icon: Search, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntarle' }], contenido: <>
          <H2 id="preguntar">Qué preguntarle</H2>
      <Lista color={C} filas={[
        { que: '¿Cuántos ratos tocas?', como: 'Tres de veinte minutos lucen más que una hora seguida. Y la gente aplaude tres veces.' },
        { que: '¿Traes altavoz?', como: 'Para cuarenta personas puede sobrar. Para doscientas o al aire libre, no.' },
        { que: '¿Tocas sobre música grabada?', como: 'Es lo normal si va solo. Pide oír las bases: unas suenan a disco y otras a karaoke.' },
        { que: '¿Te mueves?', como: 'Con micro sin cable puede pasear entre las mesas. Con cable, se queda donde el enchufe.' },
      ]} />
          <Invitacion color={C} titulo="Escríbeles con la fecha" texto="Ves a los músicos que hay y les cuentas qué es." boton="Ver músicos y grupos" href="/directorio/grupo-musical" />
        </> },
        { id: 'toco', titulo: 'Toco el saxo', Icon: Music, color: '#1E3A5F', indice: [{ id: 'precio-tuyo', label: 'Pon dos precios, no uno' }], contenido: <>
          <H2 id="precio-tuyo">Pon dos precios, no uno</H2>
          <P>Un rato suelto y una noche entera son dos trabajos distintos. Quien pide «un saxo para la inauguración» quiere cuarenta minutos. Si solo le das el precio de cuatro horas, no contesta.</P>
          <P>Escribe aparte el viaje, el altavoz grande y la canción nueva que te piden aprender. Son las tres cosas que se dan por hechas y luego se discuten.</P>
          <Invitacion color={"#1E3A5F"} titulo="Que te oigan antes de escribirte" texto="Tu vídeo tocando, tu zona y tus dos precios." boton="Crear mi perfil" href="/auth?mode=register&role=grupo-musical" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un saxofonista por un evento?', a: `No hay una tarifa oficial. Como referencia, un músico solo cuesta ${EN_VIVO.solista} y un dúo ${EN_VIVO.duo}, según la guía de Musiqua. El viaje y el sonido para mucha gente pueden ir aparte.` },
        { q: '¿Cuánto tiempo toca?', a: 'Entre cuarenta y noventa minutos, repartidos en dos o tres ratos. Soplar cansa: nadie toca bien tres horas seguidas.' },
        { q: '¿Qué sale mejor, saxo solo o con DJ?', a: 'Para un cóctel, solo o con una guitarra. Si quieres que se baile, con DJ: él lleva la base y el saxo entra a ratos.' },
        { q: '¿Necesita enchufe?', a: 'El saxo no. El altavoz con la música de fondo, sí. Deja una toma cerca y un metro y medio libre.' },
        { q: '¿Con cuánto tiempo lo reservo?', a: 'Un sábado de mayo, junio o septiembre, tres meses. Un jueves de empresa en noviembre, con unas semanas suele bastar.' },
      ]}
      sigue={<>Si es para una boda, mejor <A href="/blog/saxofonista-para-bodas-precio">la guía del saxofonista de boda</A>. Y si dudas del formato, <A href="/blog/musica-en-vivo-para-bodas">qué músicos poner en cada rato</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un saxofonista</H2>
      <PreciosDj grande filas={[
        { que: 'Él solo, con música de fondo', precio: EN_VIVO.solista },
        { que: 'Con otro músico, piano o guitarra', precio: EN_VIVO.duo },
        { que: 'En un trío', precio: EN_VIVO.trio },
        { que: 'El DJ que le acompaña, 4 horas, aparte', precio: rangoHoras(4) },
      ]} fuentes={['vivo', 'xpeak']}>
        <P>Son precios de música en directo en general. Nadie publica una tarifa solo de saxo. <S>Úsalos para saber si lo que te piden es raro.</S></P>
      </PreciosDj>
      <H2 id="sube">Qué lo encarece</H2>
      <Lista color={C} filas={[
        { que: 'El viaje', como: 'A partir de una hora de coche casi todos lo cobran. De noche y lejos, también la cama.' },
        { que: 'La espera', como: 'Si toca a las siete y otra vez a las doce, son cinco horas allí, aunque toque una.' },
        { que: 'La canción a medida', como: 'Sacarse un tema que no lleva es una tarde de trabajo. Uno suele entrar. Cinco, no.' },
        { que: 'El sonido grande', como: 'Altavoces para doscientas personas en un jardín. A veces lo pone el DJ y sale mejor.' },
      ]} />
      <FotoGrande foto={foto('saxof-2', 'Manos sobre las llaves de un saxofón, en blanco y negro', '50% 50%')} pie="Lo que pagas son los años que hay detrás de esas manos. La hora es lo de menos." />
      <H2 id="evento">Según el evento</H2>
      <Lista color={C} filas={[
        { que: 'Cóctel de empresa', como: 'Jazz y bossa, sin ponerse delante de nadie. Que empiece cuando ya hay veinte personas, no con la sala vacía.' },
        { que: 'Inauguración o tienda', como: 'Cuarenta minutos en la puerta. Se oye desde la esquina y la gente se acerca a mirar.' },
        { que: 'Cena de gala', como: 'Entre plato y plato, nunca durante un discurso. Pásale el horario.' },
        { que: 'Hotel o terraza', como: 'Al atardecer, una hora. Pregunta al local por el límite de ruido: el saxo atraviesa paredes.' },
        { que: 'Cumpleaños', como: 'Una sorpresa de tres canciones cuando sale la tarta. Es lo más barato y lo que más se graba.' },
      ]} />
      <H2 id="sonido">El sonido</H2>
      <P>Sin micro, un saxo ya se oye por encima de una conversación. El problema es al revés: que la música de fondo no le llegue. Ahí es donde hace falta un altavoz decente.</P>
      <P>Si hay DJ, el saxo se enchufa en su mesa. Que hablen dos días antes de cables y volumen. Diez minutos de llamada ahorran media hora de pitidos.</P>
      <H2 id="video">Cómo elegirlo</H2>
      <P>Pide un vídeo grabado en un evento, con gente hablando de fondo. Mira si deja huecos, como en el juego de arriba. Si en un minuto no ha parado ni una vez, en tu cóctel tampoco parará.</P>
      <P>Y pregúntale qué haría en el tuyo. El bueno te dirá dos temas y dónde se pondría. El otro te manda la lista de precios.</P>
    </GuiaRevista>
  );
}
