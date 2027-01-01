import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EscribeLaCopla from '@/components/blog-guia/EscribeLaCopla';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=9434&k=arn';
const JOTA = 'https://es.wikipedia.org/wiki/Jota_aragonesa';

const path = '/blog/dj-bodas-zaragoza';
const C = '#8A1538';

export default function BlogDJBodaZaragoza() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Zaragoza: precio 2027 y una jota para los novios" h1="DJ para bodas en Zaragoza: cuánto cuesta y cómo meter una jota"
      metaDesc="Cuánto cuesta un DJ para una boda en Zaragoza en 2027, cómo escribir y colocar una jota para los novios y qué hacer con el cierzo en la ceremonia."
      entradilla="En una boda de aquí siempre hay alguien que canta. Escríbele la copla y que la saque después de la tarta."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Zaragoza' }]}
      foto={fotoCiudad('zaragoza')!} color={C}
      pieza={<EscribeLaCopla articulo={path} />}
      indice={[{ id: 'pieza', label: 'Escribe una jota' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'cuando', label: 'Cuándo se canta' }, { id: 'cierzo', label: 'El cierzo' }, { id: 'sitio', label: 'Ciudad, viñas o pueblo' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si ha trabajado con rondalla', como: 'Bandurria, laúd y guitarra necesitan micro cada uno. Si lleva dos entradas, no llega.' },
            { que: 'Cómo entra después de la jota', como: 'El momento está arriba. Lo siguiente tiene que ser para bailar todos, no un tema suave.' },
            { que: 'Qué hace con viento', como: 'Pesos en los trípodes y funda en el micro. Si no lo menciona él, pregúntaselo.' },
            { que: 'Hasta dónde va', como: 'Cariñena, Calatayud o el Moncayo son viaje. Que esté dentro del precio o que lo diga.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#0F766E', indice: [{ id: 'rondalla', label: 'Con una rondalla' }], contenido: <>
          <H2 id="rondalla">Con una rondalla al lado</H2>
          <P>Pregunta cuántos son y si cantan con micro. Prueba el volumen con ellos tocando, no hablando: una bandurria corta mucho más que una voz.</P>
          <P>Baja las luces de color mientras cantan y deja una fija. Cuando acaben, tres segundos de aplauso y entras. Ni antes ni después.</P>
          <Invitacion color="#0F766E" titulo="Que te escriban las parejas de Zaragoza" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Zaragoza?', a: respuestaPrecioBoda('zaragoza') },
        { q: '¿Cuándo se canta la jota en una boda?', a: 'Al salir de la iglesia o después de la tarta. En la salida es corta, una o dos coplas. Después de cenar caben tres o cuatro, y se acaba con una rápida.' },
        { q: '¿Cómo se escribe una copla de jota?', a: 'Cuatro versos de ocho sílabas y rima en el segundo y el cuarto, aunque solo coincidan las vocales. Al cantarla se convierte en siete frases, porque se repiten versos.' },
        { q: '¿Se puede hacer la ceremonia fuera con cierzo?', a: 'Sí, si hay un muro o una fila de árboles detrás. Poned a la gente de espaldas al viento y nada de arcos con tela sin anclar.' },
        { q: '¿Qué fechas hay que evitar?', a: 'La semana del Pilar, alrededor del 12 de octubre. Los hoteles se llenan y los músicos están todos ocupados.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Zaragoza</H2>
      <PreciosBodaCiudad ciudad="zaragoza" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Zaragoza con el precio publicado. <S>La rondalla va aparte: pide precio a los dos a la vez.</S></P>
      </PreciosBodaCiudad>
      <H2 id="cuando">Cuándo se canta</H2>
      <P>La copla son cuatro versos, pero <A href={JOTA}>cantada son siete frases</A>: lo normal es empezar por el segundo verso y repetir al final el cuarto y el primero. Por eso una copla de cuatro líneas dura más de medio minuto.</P>
      <Lista color={C} filas={[
        { que: 'A la salida', como: 'Una copla, sin micro, con la gente en corro. Que sea antes del arroz, no durante.' },
        { que: 'Después de la tarta', como: 'El mejor sitio. Todos sentados, copa en la mano y el móvil preparado.' },
        { que: 'Para abrir el baile', como: 'Solo si alguno de los dos baila jota de verdad. Si no, queda forzado.' },
        { que: 'A las tres de la mañana', como: 'La canta el tío sin que nadie se lo pida. El DJ baja la música y le deja el micro.' },
      ]} />
      <FotoGrande foto={foto('djzar-2', 'La plaza del Pilar de Zaragoza casi vacía, con la torre de La Seo al fondo', '50% 60%')} pie="La plaza del Pilar. Si os hacéis las fotos aquí, que alguien sujete el velo." />
      <H2 id="cierzo">El cierzo</H2>
      <P>Sopla del noroeste, seco y seguido. No hace falta que sea fuerte para tirar un altavoz en un trípode o llevarse las servilletas. En la finca, pregunta de qué lado viene antes de decidir dónde va el altar.</P>
      <Lista color={C} filas={[
        { que: 'El altar', como: 'Con una pared detrás. El viento da en la pared y no en los micros.' },
        { que: 'Los altavoces', como: 'Bajos y con peso. Si hay que elegir, mejor dos pequeños cerca que uno grande lejos.' },
        { que: 'Los papeles', como: 'Las lecturas, en carpeta rígida. Un folio suelto acaba en Huesca.' },
      ]} />
      <H2 id="sitio">Ciudad, viñas o pueblo</H2>
      <Lista color={C} filas={[
        { que: 'Zaragoza ciudad', como: 'Hoteles y salones con buen acceso. Casi todos con limitador: pregunta a qué nivel está puesto.' },
        { que: 'Bodegas de Cariñena o Campo de Borja', como: 'Naves con eco y suelo de cemento. Las alfombras y la gente arreglan la mitad.' },
        { que: 'Un pueblo', como: 'Pabellón o plaza. Aquí el DJ trae todo, luces incluidas. Hablad con el ayuntamiento de la luz y de la hora.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>La máxima media de Zaragoza es de 32,4 grados en julio y 27,1 en septiembre, según <A href={CLIMA}>AEMET</A>. Mayo es muy agradable, pero llueve 6,4 días de media y hay tormenta en 4.</P>
      <P>Septiembre gana casi siempre: llueve la mitad que en mayo y todavía se cena fuera.</P>
    </GuiaRevista>
  );
}
