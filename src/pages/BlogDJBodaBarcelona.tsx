import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LoQueHayDeCamino from '@/components/blog-guia/LoQueHayDeCamino';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const path = '/blog/dj-bodas-barcelona';
const C = '#075985';
const HORARIOS = 'https://www.viladecans.cat/sites/default/files/requisits_i_horaris_2026.pdf';

export default function BlogDJBodaBarcelona() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Barcelona y el Maresme: precio 2027" h1="DJ para bodas en Barcelona, el Maresme y el Penedès: precio y qué mirar en cada sitio"
      metaDesc="Cuánto cuesta un DJ de boda en Barcelona en 2027, cuánto es normal pagar por el desplazamiento al Maresme, el Penedès o Sitges y hasta qué hora puede sonar la música."
      entradilla="Te casas «en Barcelona», pero la finca está a cincuenta kilómetros. El DJ lo sabe y tú deberías saber cuánto cuesta ese viaje."
      publicada="2026-05-28" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Barcelona' }]}
      foto={foto('bcnboda-1', 'Olas en una playa del Maresme', '50% 45%')} color={C}
      pieza={<LoQueHayDeCamino articulo={path} />}
      indice={[{ id: 'pieza', label: 'De camino a la boda' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'hora', label: 'Hasta qué hora suena' }, { id: 'pista', label: 'Una pista, tres idiomas' }, { id: 'maresme', label: 'Bodas y comuniones en el Maresme' }]}
      pregunta="¿Te casas o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'cerrar', label: 'Lo que hay que cerrar' }], contenido: <>
          <H2 id="cerrar">Lo que hay que cerrar</H2>
          <Lista color={C} filas={[
            { que: 'El viaje', como: 'Que el precio ponga «desplazamiento incluido» o la cifra. Peajes también.' },
            { que: 'La visita', como: 'Si no ha estado en la finca, un vídeo andando por ella con los enchufes y la puerta de carga. Un minuto basta.' },
            { que: 'El limitador', como: 'Muchos sitios tienen un aparato que corta la música si te pasas. Pregunta a cuántos decibelios está puesto y pásaselo al DJ.' },
            { que: 'La hora extra', como: 'Cuánto vale y quién la autoriza, porque la finca también tiene que querer.' },
          ]} />
          <Invitacion color={C} titulo="Pon la fecha y el pueblo" texto="Te contestan los DJs que van hasta allí, con el viaje contado." boton="Ver DJs en Barcelona" href="/contratar-dj/barcelona" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'cobrar', label: 'Cómo cobrar el viaje' }], contenido: <>
          <H2 id="cobrar">Cómo cobrar el viaje</H2>
          <P>Dilo antes de que lo pregunten. «Hasta 30 kilómetros, incluido; a partir de ahí, tanto por kilómetro» se entiende a la primera. Lo que molesta no es pagarlo, es encontrárselo en la factura.</P>
          <P>Cuenta también tu tiempo: a Vilafranca y vuelta es más de hora y media de carretera, y la vuelta la haces a las cuatro de la mañana.</P>
          <Invitacion color="#9A3412" titulo="Enseña hasta dónde llegas" texto="Pon tu zona, tu tarifa y tus sesiones, y te escribirán bodas que te cuadran." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Barcelona?', a: respuestaPrecioBoda('barcelona') },
        { q: '¿Cobran desplazamiento por ir al Maresme o al Penedès?', a: 'Unos lo incluyen y otros no. Calella y Vilafranca están a unos 54 kilómetros de Barcelona. En la parte de arriba del artículo está lo que cuesta ese viaje en coche, para comparar con lo que te pidan.' },
        { q: '¿Hasta qué hora puede haber música en una boda en Cataluña?', a: 'Depende de la licencia del sitio. Un restaurante cierra a las 2:30 entre semana y a las 3:00 los viernes, sábados y vísperas de festivo. Otros locales tienen otro horario, y el ayuntamiento puede recortarlo. Pídeselo a la finca por escrito.' },
        { q: '¿Hay DJs para una comunión en el Maresme?', a: 'Sí, y es más fácil que para una boda: es de día, son menos horas y muchas veces el restaurante ya tiene sonido. Di que hay niños para que traiga juegos y micro.' },
        { q: '¿Con cuánta antelación se reserva?', a: 'En cuanto tengáis fecha y finca. Un DJ solo puede estar en una boda a la vez, y los sábados de junio y septiembre son los primeros que se van.' },
      ]}
      sigue={<>Sigue con <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A> o con <A href="/blog/dj-para-comunion-precio">el DJ para una comunión</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Barcelona</H2>
      <PreciosBodaCiudad ciudad="barcelona" grande>
        <P>La horquilla es ancha porque en Barcelona conviven el DJ de bodas de toda la vida y el que pincha en clubes. <S>Caro no quiere decir mejor para tu boda</S>: pide que te enseñe una, no una sesión de sala.</P>
      </PreciosBodaCiudad>
      <H2 id="hora">Hasta qué hora suena</H2>
      <P>Esto se pregunta tarde y es lo que más duele. En Cataluña cada tipo de local tiene su hora de cierre. Si la boda es en un restaurante, son las 2:30 entre semana y las 3:00 los viernes, los sábados y las vísperas de festivo, según la <A href={HORARIOS}>Orden INT/358/2011, que resume el Ayuntamiento de Viladecans</A>.</P>
      <P>Una finca puede tener otra licencia y otro horario. Y en la terraza manda la ordenanza del pueblo, que casi siempre corta antes. Lo que se suele hacer es bailar fuera hasta esa hora y seguir dentro.</P>
      <FotoGrande foto={foto('bcnboda-2', 'Filas de viñas en Castellví de la Marca, en el Penedès', '50% 60%')} pie="Castellví de la Marca, en el Penedès. Vecinos, pocos. Enchufes, también." />
      <H2 id="pista">Una pista, tres idiomas</H2>
      <P>En las bodas de aquí se mezclan la familia de Vic, los amigos de Madrid y media mesa que vino de fuera a trabajar y se quedó. El DJ que solo lleva éxitos en castellano pierde a un tercio.</P>
      <Lista color={C} filas={[
        { que: 'Para abrir', como: 'Rumba catalana. La baila todo el mundo, sepa o no, y no hace falta explicarla.' },
        { que: 'Para juntar', como: 'Clásicos que se saben los de aquí y los de fuera. Es donde se decide si la noche va a funcionar.' },
        { que: 'Para acabar', como: 'Lo vuestro. Los padres ya se han ido en el autobús de las dos.' },
      ]} />
      <H2 id="maresme">Bodas y comuniones en el Maresme</H2>
      <P>De Montgat a Malgrat hay restaurantes con jardín, masías y chiringuitos. Para una comunión, lo más cómodo es el restaurante: hay techo, hay luz y a veces hay altavoces, y el DJ solo trae la mesa y el micro.</P>
      <P>En la playa es distinto. Montar un altavoz en la arena necesita permiso del ayuntamiento, y se pide con meses. Si os hace ilusión el mar, buscad una terraza de cara a él y ahorraos el papeleo.</P>
    </GuiaRevista>
  );
}
