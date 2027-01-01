import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuienSeLevanta from '@/components/blog-guia/QuienSeLevanta';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=B278&k=bal';

const path = '/blog/dj-bodas-mallorca';
const C = '#155E75';

export default function BlogDJBodaMallorca() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Mallorca: precio 2027 e invitados de tres países" h1="DJ para bodas en Mallorca: cuánto cuesta y qué poner si vienen de tres países"
      metaDesc="Cuánto cuesta un DJ para una boda en Mallorca en 2027, qué canciones levantan a alemanes, ingleses y españoles a la vez y qué cambia según la zona."
      entradilla="En Mallorca se casa gente de media Europa. Hay canciones que levantan una mesa y canciones que las levantan todas."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Mallorca' }]}
      foto={fotoCiudad('mallorca')!} color={C}
      pieza={<QuienSeLevanta articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Quién se levanta?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'mezcla', label: 'Tres países, una pista' }, { id: 'sitio', label: 'Tramuntana, Palma o llano' }, { id: 'isla', label: 'Cosas de una isla' }, { id: 'calor', label: 'El calor' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'En qué idiomas habla por el micro', como: 'Que te mande un audio. Leer «Ladies and gentlemen» no es presentar una boda.' },
            { que: 'Cómo lleva el equipo', como: 'Si vive en la isla, en su furgoneta. Si viene de fuera, pregunta qué alquila allí y quién lo paga.' },
            { que: 'Qué hace con las peticiones', como: 'Un grupo inglés pide mucho. Que las apunte y las coloque, no que las ponga al instante.' },
            { que: 'Si ha estado en la finca', como: 'En las de la sierra, la última curva decide el tamaño de la furgoneta.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'lista', label: 'Tu lista de tres columnas' }], contenido: <>
          <H2 id="lista">Tu lista de tres columnas</H2>
          <P>Haz una lista con tres columnas: lo que conocen los de allí, lo que conocen los de aquí y lo que conocen todos. Empieza por la tercera. Si abres con una de un solo país, las otras mesas se quedan sentadas y cuesta media hora levantarlas.</P>
          <P>Pide a cada familia tres canciones un mes antes y escúchalas enteras. La que en Hamburgo cantan de pie aquí puede no conocerla nadie, y necesitas saber en qué segundo llega el estribillo.</P>
          <Invitacion color="#9A3412" titulo="Que te escriban las parejas de Mallorca" texto="Tu tarifa, tus sesiones y los idiomas que hablas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Mallorca?', a: respuestaPrecioBoda('mallorca') },
        { q: '¿Qué música se pone con invitados de varios países?', a: 'Empieza por las que fueron número uno en todos. Mambo No. 5 y Aserejé lo fueron en Alemania, Reino Unido y España. Cuando la pista esté llena, mete una de cada país.' },
        { q: '¿Hace falta un DJ que hable inglés o alemán?', a: 'Inglés, sí, en cuanto haya una mesa de fuera. Alemán ayuda si es la mitad de la boda. Los avisos se dan cortos y en dos idiomas, no en tres.' },
        { q: '¿Hasta qué hora se puede poner música en una finca?', a: 'Depende del municipio y de la licencia de la finca. Pedid que lo pongan en el contrato, con la hora de fuera y la de dentro, que suelen ser distintas.' },
        { q: '¿Qué mes es mejor?', a: 'Mayo, junio y septiembre. Octubre tiene 24 grados de máxima, pero llueve 6 días de media: con carpa o plan dentro.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-malaga">cómo se hace en Málaga</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Mallorca</H2>
      <PreciosBodaCiudad ciudad="mallorca" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Mallorca con el precio publicado. <S>Si el DJ viene de la península, súmale vuelo, hotel y el equipo alquilado en la isla.</S></P>
      </PreciosBodaCiudad>
      <H2 id="mezcla">Tres países, una pista</H2>
      <Lista color={C} filas={[
        { que: 'La cena', como: 'Nada que pida bailar. Versiones suaves de canciones que conozcan todos: se oye el murmullo en tres idiomas y está bien.' },
        { que: 'La primera', como: 'Una que fuera número uno en los tres. No es momento de descubrir nada.' },
        { que: 'La tanda de cada uno', como: 'Dos canciones por país, seguidas, cuando la pista ya esté llena. Los demás miran, aprenden y se ríen.' },
        { que: 'Los mayores', como: 'Los abuelos no tienen la culpa de que el vuelo saliera a las seis. Su música, antes de las doce.' },
        { que: 'Algo de aquí', como: 'Una boda en Mallorca sin nada de Mallorca es una boda en cualquier hotel. Un ball de bot al principio lo bailan hasta los suecos.' },
      ]} />
      <FotoGrande foto={foto('djpmi-2', 'Casa de piedra entre olivos viejos con sol de verano', '50% 55%')} pie="Una casa entre olivos pide altavoces pequeños y repartidos. La piedra rebota y los vecinos oyen más que los invitados." />
      <H2 id="sitio">Tramuntana, Palma o llano</H2>
      <Lista color={C} filas={[
        { que: 'La sierra de Tramuntana', como: 'Curvas, terrazas y vistas. Furgoneta pequeña y montaje por la mañana, antes de los autobuses de turistas.' },
        { que: 'Palma', como: 'Hoteles con sonido y limitador. Hay que reservar hueco para descargar en la calle.' },
        { que: 'El llano', como: 'Fincas grandes con aparcamiento. Es donde más fácil resulta todo, y donde la música viaja más lejos.' },
        { que: 'La costa de levante', como: 'Calas y hoteles. Con viento de mar, micro con funda y nada de telas altas.' },
      ]} />
      <H2 id="isla">Cosas de una isla</H2>
      <P>Si se rompe un cable un sábado a las nueve, no hay tienda abierta y de la península no llega otro a tiempo. El DJ tiene que llevar dos de todo lo pequeño: cables, micros y ordenador.</P>
      <P>Y el lunes vuelan todos. Haced la fiesta larga el sábado y algo tranquilo el domingo, con música baja y comida. Es cuando de verdad se habla con los que han venido de lejos.</P>
      <H2 id="calor">El calor</H2>
      <P>La máxima media en el aeropuerto de Palma es de 31,3 grados en agosto, y la mínima, de 18,9, según <A href={CLIMA}>AEMET</A>. En septiembre se queda en 27,9. En julio llueve medio día de media.</P>
      <P>El equipo tampoco aguanta el sol: un ordenador al sol de las cinco se apaga solo. Sombrilla para la mesa del DJ, que no es un capricho.</P>
    </GuiaRevista>
  );
}
