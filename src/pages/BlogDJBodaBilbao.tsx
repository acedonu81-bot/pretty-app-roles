import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import BajaSinQueSeNote from '@/components/blog-guia/BajaSinQueSeNote';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=1082&k=pva';

const path = '/blog/dj-bodas-bilbao';
const C = '#166534';

export default function BlogDJBodaBilbao() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Bilbao: precio 2027 y el momento del aurresku" h1="DJ para bodas en Bilbao: cuánto cuesta y qué hace en el aurresku"
      metaDesc="Cuánto cuesta un DJ para una boda en Bilbao en 2027, cómo se prepara el momento del aurresku y en qué se diferencia un caserío de un salón junto a la ría."
      entradilla="En una boda vasca, lo mejor que hace el DJ es callarse a tiempo. Prueba a bajar tú la música."
      publicada="2026-06-03" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Bilbao' }]}
      foto={fotoCiudad('bilbao')!} color={C}
      pieza={<BajaSinQueSeNote articulo={path} />}
      indice={[{ id: 'pieza', label: 'Baja la música' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'aurresku', label: 'El aurresku' }, { id: 'sitio', label: 'Caserío, ría o costa' }, { id: 'musica', label: 'Qué suena después' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si ha estado en una boda con aurresku', como: 'Que te cuente qué hace mientras tanto. Si te dice que pone algo de fondo, dile que no.' },
            { que: 'Si presenta en euskera', como: 'Aunque sean dos frases. Si no lo habla, que lo haga alguien de la familia y él le abre el micro.' },
            { que: 'Qué pone para los amigos de la cuadrilla', como: 'Cada cuadrilla tiene su canción. Pásasela antes, con el minuto en el que entra lo bueno.' },
            { que: 'Hasta dónde va', como: 'De Bilbao a un caserío de Urdaibai hay curvas. Pregunta por el viaje y por la hora de montaje.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'silencio', label: 'Trabajar el silencio' }], contenido: <>
          <H2 id="silencio">Trabajar el silencio</H2>
          <P>Habla con el txistulari cuando llegue, no cuando empiece. Pregúntale por dónde entra, cuánto dura y qué gesto hace al acabar. Con eso sabes cuándo bajar y cuándo volver.</P>
          <P>Baja en catorce o quince segundos, sin tocar los graves de golpe. Y al terminar, deja los aplausos enteros. La música entra cuando empiezan a caer, no encima.</P>
          <Invitacion color="#9A3412" titulo="Que te escriban las parejas de Bizkaia" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Bilbao?', a: respuestaPrecioBoda('bilbao') },
        { q: '¿Cuándo se baila el aurresku en una boda?', a: 'Lo más habitual es al salir de la ceremonia, delante de los novios. También puede ir a la entrada del banquete. Decididlo con el dantzari y decídselo al DJ y al fotógrafo.' },
        { q: '¿El DJ pone la música del aurresku?', a: 'No hace falta: lo toca un txistulari en directo, con txistu y tamboril. El DJ deja la sala en silencio y, si el sitio es muy grande, le ofrece un micro.' },
        { q: '¿Qué hacemos si llueve?', a: 'Un plan dentro desde el primer día. En julio llueve de media 7 días y en mayo más de 10, según AEMET. Que el montaje pueda cambiar de sitio en una hora.' },
        { q: '¿Con cuánta antelación se reserva?', a: 'Para un sábado de junio a septiembre, entre seis meses y un año. Para un viernes o para el invierno, con dos o tres meses se encuentra.' },
      ]}
      sigue={<>Sigue con <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A> o mira <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Bilbao</H2>
      <PreciosBodaCiudad ciudad="bilbao" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Bilbao con el precio publicado. <S>Compara siempre con las mismas horas y con el mismo equipo.</S></P>
      </PreciosBodaCiudad>
      <H2 id="aurresku">El aurresku, minuto a minuto</H2>
      <P>Es un baile de honor. Un dantzari baila delante de los novios mientras un músico toca el txistu y el tamboril, <A href="https://es.wikipedia.org/wiki/Aurresku">a modo de reverencia</A>. La gente se pone en pie y calla.</P>
      <Lista color={C} filas={[
        { que: 'Un cuarto de hora antes', como: 'El DJ sabe por dónde entran y deja libre un pasillo. Los cables, fuera del suelo.' },
        { que: 'Quince segundos antes', como: 'La música empieza a bajar. Sin aviso por el micro: el silencio ya avisa.' },
        { que: 'Durante', como: 'Nada. Ni fondo, ni luces de colores. Una luz blanca fija si es de noche.' },
        { que: 'Al acabar', como: 'Aplausos enteros y, cuando bajan, la música del cóctel.' },
      ]} />
      <FotoGrande foto={foto('djbil-2', 'Las manos de un DJ sobre la mesa de mezclas, con luz azul', '55% 50%')} pie="Bajar un mando despacio parece fácil hasta que lo haces con cien personas delante." />
      <H2 id="sitio">Caserío, ría o costa</H2>
      <Lista color={C} filas={[
        { que: 'Un caserío', como: 'En Urdaibai, el Duranguesado o las Encartaciones. Techos de madera que suenan bien y poca potencia de luz: pregunta antes de llevar focos.' },
        { que: 'Un salón junto a la ría', como: 'Todo a mano y con vecinos. Suelen tener limitador, así que el DJ no decide el volumen.' },
        { que: 'La costa', como: 'Getxo, Bakio o Bermeo. Viento de cara al atardecer. Los altavoces, de espaldas al mar y sujetos.' },
      ]} />
      <P>En julio llueve de media 7 días, y en mayo más de 10, según <A href={CLIMA}>AEMET</A>. El plan de interior no es el plan B, es la mitad del plan.</P>
      <H2 id="musica">Qué suena después</H2>
      <P>Tras el banquete, primero lo que cantan las dos familias. El rock en euskera y los clásicos de verbena funcionan muy bien juntos si van en tandas cortas.</P>
      <P>Dejad una hora para las cuadrillas al final. Y si alguien quiere sacar la trikitixa, que el DJ tenga un micro preparado y ganas de escuchar.</P>
    </GuiaRevista>
  );
}
