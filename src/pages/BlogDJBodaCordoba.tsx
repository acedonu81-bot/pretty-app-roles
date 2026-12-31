import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaMesaAlSol from '@/components/blog-guia/LaMesaAlSol';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const path = '/blog/dj-bodas-cordoba';
const C = '#9F1239';

export default function BlogDJBodaCordoba() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Córdoba: precio 2027 y a qué hora empezar el baile" h1="DJ para bodas en Córdoba: cuánto cuesta y a qué hora empezar el baile"
      metaDesc="Cuánto cuesta un DJ para una boda en Córdoba en 2027, a qué hora se puede bailar en el patio cada mes con datos de AEMET y qué cambia en el centro, en un cortijo o en la sierra."
      entradilla="En julio, a las cinco de la tarde, el patio está precioso y vacío. La fiesta en Córdoba se organiza mirando el termómetro."
      publicada="2026-06-03" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Córdoba' }]}
      foto={fotoCiudad('cordoba')!} color={C}
      pieza={<LaMesaAlSol articulo={path} />}
      indice={[{ id: 'pieza', label: 'La hora del patio' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'calor', label: 'Una boda en verano' }, { id: 'sitio', label: 'Patio, cortijo o sierra' }, { id: 'musica', label: 'De la sevillana al reguetón' }]}
      pregunta="¿Te casas o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Dónde se pone', como: 'Pide sombra para él desde que monta, que es a las cuatro de la tarde. Si el sitio no la tiene, una sombrilla buena la arregla.' },
            { que: 'Qué más trae', como: 'Un segundo altavoz para el cóctel evita gritar. Y un micro inalámbrico para que el brindis se oiga en la última mesa.' },
            { que: 'Hasta qué hora', como: 'Si el baile empieza a las doce, tres horas se quedan cortas. Cierra el precio de la hora extra antes, no a las tres de la mañana.' },
            { que: 'Si conoce el sitio', como: 'En el casco histórico, por dónde se descarga. En un cortijo, cuánta luz hay.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio. Escuchas cómo pinchan y eliges." boton="Ver DJs en Córdoba" href="/contratar-dj/cordoba" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'verano', label: 'Pinchar un verano aquí' }], contenido: <>
          <H2 id="verano">Pinchar un verano aquí</H2>
          <P>Monta lo último lo que más calor coge: la mesa y el portátil. Los altavoces y los cables pueden ir antes. Tapa el equipo con una tela blanca hasta que baje el sol, sin cerrar las rejillas de ventilación.</P>
          <P>Ten una lista de reserva en un móvil conectado a la mesa. Si el reproductor se para, la música sigue mientras tú sonríes.</P>
          <Invitacion color="#1E3A8A" titulo="Que te escriban las parejas de toda la provincia" texto="Pon tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Córdoba?', a: respuestaPrecioBoda('cordoba') },
        { q: '¿Qué meses son mejores para casarse en Córdoba?', a: 'Mayo y octubre. La media de las máximas es de 27 grados en mayo y de 25 en octubre, según AEMET. En julio y agosto pasa de 36, y la boda tiene que ser de noche.' },
        { q: '¿A qué hora empieza el baile en una boda de verano?', a: 'Cuando se va el sol, que en julio es hacia las diez menos veinte. Contando la cena, lo normal es arrancar entre las doce y la una.' },
        { q: '¿Puede un DJ poner sevillanas y rumbas?', a: 'Sí. Díselo antes y dile cuáles: unas sevillanas para bailar no son las mismas que para escuchar. Lo mejor es ponerlas al principio, con los mayores todavía en pie.' },
        { q: '¿El calor puede parar el equipo de música?', a: 'Sí. Un reproductor de cabina como el CDJ-3000X está hecho para trabajar entre 5 y 35 grados, según su ficha. Al sol directo se pasa mucho antes, aunque el aire esté por debajo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A> o mira <A href="/blog/dj-bodas-sevilla">las bodas en Sevilla</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Córdoba</H2>
      <PreciosBodaCiudad ciudad="cordoba" grande>
        <P>Son las tarifas de DJs andaluces, no solo de la capital. <S>Lo que más sube la cuenta no es el DJ, son las horas</S>: una boda de noche empieza tarde y acaba más tarde.</P>
      </PreciosBodaCiudad>
      <H2 id="calor">Una boda en verano</H2>
      <P>Si os casáis entre junio y septiembre, dadle la vuelta al horario. Ceremonia con la última luz, cena larga y baile de madrugada.</P>
      <Lista color={C} filas={[
        { que: 'Las ocho', como: 'Ceremonia. Todavía hace calor, pero ya hay sombra en casi cualquier patio. Música bajita y abanicos en las sillas.' },
        { que: 'Las nueve y media', como: 'Cóctel. Aquí se bebe agua antes que vino. Un altavoz pequeño basta: la gente quiere hablar.' },
        { que: 'Las once', como: 'Cena. El DJ ya puede quitarle la tela a la mesa.' },
        { que: 'Las doce y media', como: 'Baile. Es la primera hora del día en la que apetece moverse.' },
      ]} />
      <FotoGrande foto={foto('cordobadj-2', 'Un DJ con gafas de sol pincha junto a un tejado, a pleno día', '40% 35%')} pie="A la sombra se pincha igual y la pantalla se ve." />
      <H2 id="sitio">Patio, cortijo o sierra</H2>
      <Lista color={C} filas={[
        { que: 'Casco histórico', como: 'Patios y casas palacio. Las paredes hacen rebotar la música, así que hace falta menos volumen, no más. Y hay que mirar cómo entra la furgoneta: en muchas calles no cabe.' },
        { que: 'Cortijo o hacienda', como: 'En la campiña o hacia Palma del Río. Espacio de sobra y pocos vecinos. Pregunta por la potencia de la luz: el aire acondicionado y los altavoces tiran a la vez.' },
        { que: 'Sierra Morena', como: 'Por la noche refresca y se agradece. A cambio hay curvas para el equipo y para los invitados: poned autobús.' },
      ]} />
      <H2 id="musica">De la sevillana al reguetón</H2>
      <P>En una boda de aquí caben cuatro generaciones y las cuatro quieren bailar. El orden lo es todo: primero sevillanas y rumbas, con los abuelos delante; después lo de vuestros padres; y al final, lo vuestro.</P>
      <P>Pasadle al DJ diez canciones que sí y tres que ni hablar. Con eso y un poco de vista tiene la noche hecha. En <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> hay más sobre cada momento.</P>
    </GuiaRevista>
  );
}
