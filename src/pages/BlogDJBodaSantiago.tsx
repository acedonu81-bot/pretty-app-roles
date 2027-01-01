import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DaUnaPalmada from '@/components/blog-guia/DaUnaPalmada';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=1428&k=gal';

const path = '/blog/dj-bodas-santiago';
const C = '#14532D';

export default function BlogDJBodaSantiago() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Santiago de Compostela: precio 2027" h1="DJ para bodas en Santiago: cuánto cuesta y cómo suena la piedra"
      metaDesc="Cuánto cuesta un DJ para una boda en Santiago de Compostela en 2027, cómo suena la música en un claustro, un pazo o una carballeira y qué hacer si llueve."
      entradilla="En Santiago te casas entre piedra. Queda precioso y suena raro. Da una palmada y verás por qué."
      publicada="2026-06-07" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Santiago' }]}
      foto={fotoCiudad('santiago')!} color={C}
      pieza={<DaUnaPalmada articulo={path} />}
      indice={[{ id: 'pieza', label: 'Da una palmada' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'piedra', label: 'Bailar entre piedra' }, { id: 'lluvia', label: 'Si llueve' }, { id: 'musica', label: 'De la gaita al reguetón' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si ha pinchado en ese sitio', como: 'Y si no, si puede ir a verlo un día. En un pazo cambia mucho dónde se ponen los altavoces.' },
            { que: 'Qué hace si llueve', como: 'Quieres oír un plan, no un «ya veremos». Dónde se mueve la mesa y cuánto tarda.' },
            { que: 'Quién pone la luz', como: 'En una casa antigua, la caldera, la cocina del catering y los altavoces tiran del mismo cuadro. Que hable con la casa.' },
            { que: 'Hasta qué hora', como: 'Cada pazo tiene la suya. Cierra también el precio de la hora extra.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7C2D12', indice: [{ id: 'claustro', label: 'Pinchar en un claustro' }], contenido: <>
          <H2 id="claustro">Pinchar en un claustro</H2>
          <P>Cuatro altavoces pequeños repartidos suenan mejor que dos grandes en una punta. Cada uno llega a su gente a poco volumen y la piedra devuelve menos.</P>
          <P>Baja los graves antes que el volumen. Y elige temas con pocos instrumentos: entre bóvedas, una producción muy cargada se vuelve una bola.</P>
          <Invitacion color="#7C2D12" titulo="Que te escriban las parejas de Galicia" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Santiago?', a: respuestaPrecioBoda('santiago') },
        { q: '¿Se puede poner un DJ en un claustro o un pazo?', a: 'Casi siempre en el pazo, y en un claustro depende de quien lo gestiona. Pregunta tres cosas antes de firmar: hasta qué hora hay música, a qué volumen y por dónde se descarga el equipo.' },
        { q: '¿Qué mes llueve menos en Santiago?', a: 'Agosto, con una media de 5 o 6 días de lluvia, y julio casi igual. En mayo son casi 13 y en octubre 14, según AEMET.' },
        { q: '¿Puede el DJ coordinarse con un gaiteiro?', a: 'Sí. Dile a qué hora entra la gaita y por dónde. Mientras toca, el DJ calla del todo: las gaitas van afinadas a su manera y no casan con música debajo.' },
        { q: '¿Cuántas horas de DJ hacen falta?', a: 'Con ceremonia, cóctel y baile, entre seis y ocho. Si solo queréis el baile, cuatro. Contad también la hora larga que tarda en montar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A> o mira <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Santiago</H2>
      <PreciosBodaCiudad ciudad="santiago" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Santiago con el precio publicado. <S>Si el DJ viene de Coruña o de Vigo, pregunta por el viaje antes de comparar.</S></P>
      </PreciosBodaCiudad>
      <H2 id="piedra">Bailar entre piedra</H2>
      <P>La piedra no se traga el sonido, lo devuelve. Una canción de baile lleva un golpe cada medio segundo. Si el eco dura cuatro, cuando suena uno todavía oyes los ocho anteriores.</P>
      <Lista color={C} filas={[
        { que: 'En la ceremonia', como: 'Voz con micro y música lenta. Un violín o una gaita llenan la iglesia sin ayuda.' },
        { que: 'En el claustro', como: 'Ideal para el cóctel. Música tranquila, altavoces pequeños y que se pueda hablar.' },
        { que: 'Para el baile', como: 'Una sala con techo bajo, cortinas y gente. Si es de piedra, telas en una pared y alfombra bajo la mesa del DJ ayudan más que otro altavoz.' },
      ]} />
      <FotoGrande foto={foto('djsan-2', 'Galería de un claustro gótico con el sol entrando entre los arcos', '50% 60%')} pie="Un sitio así pide un cóctel, no una discoteca." />
      <H2 id="lluvia">Si llueve</H2>
      <P>En agosto llueve 5 o 6 días de media; en mayo, casi 13, según <A href={CLIMA}>los datos de AEMET</A> del aeropuerto. Con esos números no se espera a ver qué pasa: se decide antes.</P>
      <Lista color={C} filas={[
        { que: 'Una hora límite', como: 'Las doce del mediodía, por ejemplo. Si a esa hora pinta mal, se monta dentro y nadie lo discute.' },
        { que: 'Una carpa con suelo', como: 'El techo salva a los invitados. El suelo salva los zapatos y los cables.' },
        { que: 'El equipo, siempre a cubierto', como: 'Aunque no llueva. El orballo no se oye y moja igual.' },
      ]} />
      <H2 id="musica">De la gaita al reguetón</H2>
      <P>Una muiñeira al salir de la iglesia, algo tranquilo en el cóctel y, en el baile, primero lo que conocen todos. Dejad las canciones de vuestra pandilla para la última hora, cuando ya se han ido los tíos.</P>
      <P>Si queréis una queimada, que el DJ lo sepa: hay que apagar luces, bajar la música y dejarle el micro a quien lee el conxuro.</P>
    </GuiaRevista>
  );
}
