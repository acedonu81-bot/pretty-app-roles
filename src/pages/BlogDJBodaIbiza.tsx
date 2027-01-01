import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AQueHoraSePone from '@/components/blog-guia/AQueHoraSePone';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=B954&k=bal';

const path = '/blog/dj-bodas-ibiza';
const C = '#9A3412';

export default function BlogDJBodaIbiza() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Ibiza: precio 2027, puesta de sol y villas" h1="DJ para bodas en Ibiza: cuánto cuesta y a qué hora se pone el sol"
      metaDesc="Cuánto cuesta un DJ para una boda en Ibiza en 2027, a qué hora se pone el sol cada día, qué preguntar en una villa y cómo encajar ceremonia, cena y baile."
      entradilla="El sol no espera al fotógrafo. Mira la hora de vuestro día y coloca lo demás alrededor."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Ibiza' }]}
      foto={fotoCiudad('ibiza')!} color={C}
      pieza={<AQueHoraSePone articulo={path} />}
      indice={[{ id: 'pieza', label: 'A qué hora se pone' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'villa', label: 'Música en una villa' }, { id: 'sitio', label: 'Norte, sur o San Antonio' }, { id: 'sonido', label: 'Qué suena al caer el sol' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si vive en la isla', como: 'Si viene de fuera, suma vuelo, hotel y equipo alquilado allí. Uno de Ibiza carga la furgoneta y ya.' },
            { que: 'Qué pone a la puesta de sol', como: 'Pídele cuarenta minutos grabados de ese rato. Ahí se ve el gusto, más que en la hora de bailar.' },
            { que: 'Si ha trabajado en esa villa', como: 'Hay caminos de tierra, cuestas y vecinos que llaman. Quien ya ha ido lo sabe.' },
            { que: 'Qué hace cuando hay que bajar', como: 'Seguir dentro o con auriculares. Que no lo decida a las doce con la policía en la puerta.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Ibiza" href="/contratar-dj/ibiza" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#0E4F6E', indice: [{ id: 'idiomas', label: 'Bodas de fuera' }], contenido: <>
          <H2 id="idiomas">Bodas de fuera</H2>
          <P>Muchas parejas vienen de otro país y no van a verte antes. Ten un vídeo corto en inglés, una tarifa con el equipo incluido y contesta el mismo día.</P>
          <P>Pide a cada familia cinco canciones de su casa. Con ingleses, alemanes y andaluces en la misma pista, eso vale más que tu mejor sesión.</P>
          <Invitacion color="#0E4F6E" titulo="Que te escriban las parejas de Ibiza" texto="Tu tarifa, tus sesiones y los idiomas que hablas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Ibiza?', a: respuestaPrecioBoda('ibiza') },
        { q: '¿A qué hora se pone el sol en Ibiza en verano?', a: 'A finales de junio, hacia las nueve y veinte de la noche. A mediados de septiembre ya es hacia las ocho. Arriba puedes ver la hora de vuestro día.' },
        { q: '¿Se puede poner música en una villa de Ibiza?', a: 'Depende de la villa y del ayuntamiento. Pregunta al dueño si permite fiestas con sonido, hasta qué hora y con qué límite, y que lo ponga en el contrato del alquiler.' },
        { q: '¿Hace falta un DJ de la isla?', a: 'No, pero sale más a cuenta. Si traes al tuyo, alquila allí el equipo y deja que llegue el día antes: los vuelos de verano se retrasan.' },
        { q: '¿Qué mes es mejor?', a: 'Junio y septiembre, con 27 o 28 grados y mar para bañarse. Julio y agosto tienen más gente, más precio y noches de 22 grados.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-mallorca">cómo se hace en Mallorca</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Ibiza</H2>
      <PreciosBodaCiudad ciudad="ibiza" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Ibiza con el precio publicado. <S>En la isla, en temporada, cuenta con que te pidan más, y con el equipo y el barco o el avión aparte si viene de fuera.</S></P>
      </PreciosBodaCiudad>
      <H2 id="villa">Música en una villa</H2>
      <Lista color={C} filas={[
        { que: 'Que sea legal', como: 'Hay casas que se alquilan para dormir y no para fiestas. Pide que el contrato diga «boda» y el número de invitados.' },
        { que: 'El vecino', como: 'En el campo, de noche, un altavoz se oye a un kilómetro. Cuatro pequeños alrededor de la pista molestan menos que dos grandes.' },
        { que: 'La corriente', como: 'Cocina, aire acondicionado, luces y sonido a la vez. Pregunta la potencia de la casa o alquila un generador silencioso.' },
        { que: 'El camino', como: 'Muchas villas están al final de una pista de tierra. Autobús pequeño para los invitados y la furgoneta, de día.' },
        { que: 'La piscina', como: 'Ningún cable cerca. Y una persona pendiente, porque alguien va a saltar.' },
      ]} />
      <FotoGrande foto={foto('djibi-2', 'Cielo naranja sobre el mar y un islote oscuro, desde San Antonio, Ibiza', '50% 55%')} pie="San Antonio, a la hora en que toda la isla mira al mismo sitio." />
      <H2 id="sitio">Norte, sur o San Antonio</H2>
      <Lista color={C} filas={[
        { que: 'San Antonio y el oeste', como: 'El sol se pone en el mar. Es la zona buena si la foto es lo primero.' },
        { que: 'Sant Josep y el sur', como: 'Calas, Es Vedrà enfrente y el aeropuerto cerca. Mirad los aviones antes de fijar la hora de los votos.' },
        { que: 'Santa Eulària', como: 'Hoteles y restaurantes con jardín. El sol se va por detrás, pero hay menos atasco.' },
        { que: 'Sant Joan y el norte', como: 'Iglesias blancas, pinos y silencio. Los invitados duermen lejos: contad con el autobús.' },
      ]} />
      <H2 id="sonido">Qué suena al caer el sol</H2>
      <P>Nada de subir de golpe. Hasta que toca el agua, música sin prisa y casi sin voces. Cuando desaparece, la gente aplaude: deja tres segundos de silencio y entonces pon la vuestra.</P>
      <P>El house de la isla llega después de cenar. Si lo pones a las nueve, a las once ya han oído lo mejor.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Junio tiene 26,8 grados y poco más de un día de lluvia, según <A href={CLIMA}>AEMET</A>. Agosto sube a 30,3 y de noche no baja de 22. Septiembre se queda en 27,7, con 4 días de lluvia.</P>
      <P>Mayo y octubre, entre 23 y 24 grados, son los meses de quien quiere la isla casi vacía. En octubre el sol se pone a las siete y media: la boda empieza a la hora de comer.</P>
    </GuiaRevista>
  );
}
