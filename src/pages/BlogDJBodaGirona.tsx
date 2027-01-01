import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import HazteUnHueco from '@/components/blog-guia/HazteUnHueco';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=0367&k=cat';
const SARDANA = 'https://es.wikipedia.org/wiki/Sardana';

const path = '/blog/dj-bodas-girona';
const C = '#7F1D1D';

export default function BlogDJBodaGirona() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Girona: precio 2027, masías y Costa Brava" h1="DJ para bodas en Girona: cuánto cuesta y cómo mezclar sardana y pista"
      metaDesc="Cuánto cuesta un DJ para una boda en Girona en 2027, cómo encajar una sardana antes del baile y qué cambia entre masía, Costa Brava y montaña."
      entradilla="Media familia sabe bailar sardanas y la otra media no ha visto una. En un corro caben todos."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Girona' }]}
      foto={fotoCiudad('girona')!} color={C}
      pieza={<HazteUnHueco articulo={path} />}
      indice={[{ id: 'pieza', label: 'Hazte un hueco' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sardana', label: 'Una sardana en la boda' }, { id: 'sitio', label: 'Masía, costa o Garrotxa' }, { id: 'tormenta', label: 'Tormentas de tarde' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si presenta en catalán y en castellano', como: 'Y en francés, si viene familia del otro lado. Que te mande un audio, no un «sí, claro».' },
            { que: 'Cómo monta en una masía', como: 'Cocina en un lado, comedor en otro y pista en la era. Pregunta cuántos altavoces lleva para tres sitios.' },
            { que: 'Si sabe meter una sardana', como: 'Lleva entrada, cortos y largos. Cortarla por la mitad delante de la abuela no tiene arreglo.' },
            { que: 'Qué hace con la tramontana', como: 'En el Empordà sopla fuerte. Trípodes con peso y nada colgado.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#155E75', indice: [{ id: 'masia', label: 'Una masía, tres sitios' }], contenido: <>
          <H2 id="masia">Una masía, tres sitios</H2>
          <P>La ceremonia es en el jardín, el banquete en la nave y el baile en la era. Lleva dos equipos pequeños antes que uno grande, y nadie espera mientras mueves cables.</P>
          <P>Pregunta si va a haber cobla en directo. Si la hay, tu música para diez minutos antes y vuelve con algo suave: once músicos de viento dejan el listón muy alto.</P>
          <Invitacion color="#155E75" titulo="Que te escriban las parejas de Girona" texto="Tu tarifa, tus sesiones y los idiomas que hablas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Girona?', a: respuestaPrecioBoda('girona') },
        { q: '¿Se puede bailar una sardana en la boda sin saber?', a: 'Sí, si alguien que sepa se pone en el corro y va contando en voz alta. Con una basta. La segunda ya la bailan solo los que saben.' },
        { q: '¿Hay que contratar una cobla?', a: 'No hace falta. Un DJ puede poner una sardana grabada. Una cobla en directo es otra cosa, son once músicos, y se reserva con meses.' },
        { q: '¿Qué mes es mejor para casarse en Girona?', a: 'Junio y septiembre, con 26 grados. En julio llueve menos, 3 días, pero la máxima media ya es de 30.' },
        { q: '¿Ciudad, costa o masía?', a: 'En la costa se paga la vista y hay vecinos. En una masía del interior se baila hasta más tarde. En la ciudad, los invitados van a pie.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-lleida">cómo se hace en Lleida</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Girona</H2>
      <PreciosBodaCiudad ciudad="girona" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Girona con el precio publicado. <S>En una masía con tres espacios, pregunta si el segundo equipo va incluido.</S></P>
      </PreciosBodaCiudad>
      <H2 id="sardana">Una sardana en la boda</H2>
      <P>El corro se abre para cualquiera, con <A href={SARDANA}>una regla de educación</A>: no separar a una pareja. En una boda funciona mejor que una coreografía, porque nadie tiene que ensayar.</P>
      <Lista color={C} filas={[
        { que: 'Cuándo', como: 'Al acabar el banquete y antes de la primera canción de baile. La gente está de pie y todavía no ha cogido copa.' },
        { que: 'Cuántas', como: 'Una. Dos si la familia la pide. Dura más de lo que recuerdas.' },
        { que: 'Quién la empieza', como: 'Cuatro que sepan, repartidos por el corro. Los demás copian los pies del de al lado.' },
        { que: 'Qué va después', como: 'Una rumba catalana. El corro se deshace solo y ya estáis bailando.' },
      ]} />
      <FotoGrande foto={foto('djgir-2', 'Siete músicos de una cobla tocan sentados en una tarima en Besalú', '50% 45%')} pie="Una cobla en Besalú. En directo no hace falta altavoz." />
      <H2 id="sitio">Masía, costa o Garrotxa</H2>
      <Lista color={C} filas={[
        { que: 'Una masía del Empordà', como: 'Era, pinos y piedra. Es donde se baila hasta más tarde. Ojo con la tramontana.' },
        { que: 'Costa Brava', como: 'Calas y hoteles con terraza. Poco sitio para aparcar y música fuera solo hasta la hora que diga el pueblo.' },
        { que: 'Girona ciudad', como: 'Barri Vell, patios y salas pequeñas. Escaleras: pregunta por el montacargas.' },
        { que: 'La Garrotxa y el Ripollès', como: 'Verde, fresco y con lluvia. Un salón cerrado, aunque sea agosto.' },
      ]} />
      <H2 id="tormenta">Tormentas de tarde</H2>
      <P>En el interior, una mañana de sol puede acabar en chaparrón a las seis. Mayo tiene 7,3 días de lluvia y junio 5,1, según <A href={CLIMA}>AEMET</A>. Agosto, también 5,1.</P>
      <P>Deja la ceremonia en un sitio que se pueda trasladar en veinte minutos. Sillas plegables, un altavoz con batería y alguien que mire el radar mientras vosotros os hacéis fotos.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Junio está en 26,6 grados y septiembre en 26,1, con noches de 14. Julio es el mes más seco y el de más calor: 30,1.</P>
      <P>En mayo la ciudad se llena de flores con Temps de Flors, y también de gente. Precioso para las fotos y malísimo para encontrar hotel. Octubre, con 21,8 grados, se reserva mucho más fácil.</P>
    </GuiaRevista>
  );
}
