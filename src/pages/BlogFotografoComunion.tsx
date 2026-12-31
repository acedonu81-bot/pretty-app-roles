import { Cake, Camera } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LosOjosCerrados from '@/components/blog-guia/LosOjosCerrados';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { COMUNION_FOTO } from '@/data/preciosFotografo';

const path = '/blog/fotografo-para-comunion-precio';
const C = '#3F6212';

export default function BlogFotografoComunion() {
  return (
    <GuiaRevista
      path={path} titulo="Reportaje de comunión: precio en 2027 y qué fotos pedir" h1="Fotógrafo de comunión: precio y qué fotos pedir"
      metaDesc="Cuánto cuesta un reportaje de comunión en 2027 en España, Madrid y Barcelona, qué incluye, cuándo hacer las fotos y cómo sacar bien la de toda la familia."
      entradilla="Lo que cuesta un reportaje, qué fotos merecen la pena y por qué en la de grupo siempre hay uno con los ojos cerrados."
      publicada="2026-05-27" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Fotografía"
      migas={[{ nombre: 'Comuniones', href: '/blog/comuniones-guia-completa' }, { nombre: 'Fotógrafo' }]}
      foto={foto('fotcom-1', 'Niñas con vestido blanco y corona de flores en su primera comunión', '50% 45%')} color={C}
      pieza={<LosOjosCerrados articulo={path} />}
      indice={[{ id: 'pieza', label: 'La foto de grupo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'cuando', label: 'Antes, en la iglesia o después' }, { id: 'fotos', label: 'Las fotos que se guardan' }, { id: 'preguntar', label: 'Qué preguntar' }]}
      pregunta="¿Celebras o haces las fotos?"
      caminos={[
        { id: 'familia', titulo: 'Preparo una comunión', Icon: Cake, color: C, indice: [{ id: 'nino', label: 'Que salga a gusto' }], contenido: <>
          <H2 id="nino">Que salga a gusto</H2>
          <P>Con traje nuevo, zapatos que aprietan y tres adultos diciendo «sonríe», no sonríe nadie. Que lleve los zapatos puestos por casa dos tardes. Y deja que elija una foto él: con el perro, con el balón o haciendo el tonto. Es la que acaba en el salón.</P>
          <P>Media hora basta. A partir de ahí las caras ya son de cansancio.</P>
          <Invitacion color={C} titulo="Di el día y la ciudad" texto="Te contestan los fotógrafos que tienen libre esa fecha." boton="Ver fotógrafos" href="/contratar-fotografo" />
        </> },
        { id: 'soy', titulo: 'Soy fotógrafo', Icon: Camera, color: '#9D174D', indice: [{ id: 'mayo', label: 'Llenar abril y mayo' }], contenido: <>
          <H2 id="mayo">Llenar abril y mayo</H2>
          <P>Las sesiones de estudio y de exterior se hacen semanas antes, entre semana y por la tarde. Véndelas en enero, con una fecha propuesta, y te quedan libres los domingos para la celebración.</P>
          <P>Publica el precio con el número de fotos. Las madres y los padres comparan eso, y quien no lo pone se queda fuera de la comparación.</P>
          <Invitacion color="#9D174D" titulo="Enseña tus comuniones" texto="Un perfil con tus fotos, tu precio y tu zona." boton="Crear mi perfil de fotógrafo" href="/auth?mode=register&role=fotografo" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un reportaje de comunión?', a: `En España lo habitual son ${COMUNION_FOTO.cronoshare.espana.replace('-', ' a ')}, según Cronoshare, y en Madrid ${COMUNION_FOTO.cronoshare.madrid.replace('-', ' a ')}. Bankinter calcula una media de ${COMUNION_FOTO.bankinter.media}, con las fotos y los recordatorios como gasto aparte del banquete.` },
        { q: '¿Cuándo se hacen las fotos de comunión?', a: 'El reportaje, dos o tres semanas antes, con el traje y sin prisa. El día de la ceremonia se hacen las de la iglesia, la familia y la fiesta. Si solo pagas una cosa, piensa cuál vas a mirar dentro de diez años.' },
        { q: '¿Dejan hacer fotos en la iglesia?', a: 'Depende de cada parroquia. Muchas tienen ya un fotógrafo para todos los niños y no dejan pasar a otro. Pregúntalo en la catequesis antes de contratar.' },
        { q: '¿Cuántas fotos entregan?', a: 'Lo normal en un reportaje corto son entre 20 y 50 retocadas. Más que el número, pregunta si puedes elegirlas tú y si te dan los archivos o solo el álbum.' },
        { q: '¿Con cuánto tiempo hay que reservar?', a: 'En enero o febrero para mayo. Las sesiones de antes tienen más hueco que los domingos de la ceremonia.' },
      ]}
      sigue={<>Sigue con <A href="/blog/comuniones-guia-completa">la guía de comuniones</A> o mira los fotógrafos de comunión <A href="/blog/fotografo-comunion-madrid">en Madrid</A> y <A href="/blog/fotografo-comunion-barcelona">en Barcelona</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande
        filas={[
          { que: 'Reportaje en España', precio: COMUNION_FOTO.cronoshare.espana },
          { que: 'Reportaje en Madrid', precio: COMUNION_FOTO.cronoshare.madrid },
          { que: 'Barcelona, 20 fotos', precio: COMUNION_FOTO.cronoshare.barcelona20 },
        ]}
        fuentes={['fotoComunion']}
      />
      <Cifra n={COMUNION_FOTO.bankinter.media} color={C}>Lo que calcula Bankinter que gasta una familia de media en las fotos. El precio cambia sobre todo por las horas y por el álbum, no por la cámara.</Cifra>
      <P>Una sesión de una hora antes de la comunión es lo más barato. Si además quieres la misa y la comida, es media jornada de trabajo más las horas de ordenador de después.</P>
      <H2 id="cuando">Antes, en la iglesia o después</H2>
      <Lista color={C} filas={[
        { que: 'Semanas antes', como: 'La mejor luz y cero nervios. Sirve para los recordatorios. Ojo con el traje: barro y césped no salen.' },
        { que: 'En la iglesia', como: 'Hay poca luz y poco sitio. Pregunta si el fotógrafo se puede mover o tiene que quedarse en un lateral.' },
        { que: 'Al salir', como: 'Es cuando están todos. Haz la foto de grupo en ese momento, porque en el restaurante ya no los juntas.' },
        { que: 'En la fiesta', como: 'Los primos corriendo, la abuela con la tarta. Las que nadie pide y luego todos quieren.' },
      ]} />
      <FotoGrande foto={foto('fotcom-3', 'Una niña con corona de flores recibe la comunión', '50% 45%')} pie="Dura dos segundos y no se repite. Por eso el fotógrafo se coloca antes." />
      <H2 id="fotos">Las fotos que se guardan</H2>
      <P>Una sola, de cuerpo entero. Una con los padres. Una con los hermanos en la que se ríen. Una con los abuelos, sentados y sin prisa. Y la de todos, en la escalera, con <S>una foto por cada tres personas</S> para que ninguna salga con los ojos cerrados.</P>
      <P>Haz la lista en un papel y dásela a un tío que conozca a todo el mundo. Él llama a la gente y el fotógrafo dispara.</P>
      <H2 id="preguntar">Qué preguntar antes de pagar</H2>
      <Lista color={C} filas={[
        { que: 'Qué entrega', como: 'Cuántas fotos retocadas, en qué tamaño y si el álbum va dentro.' },
        { que: 'Cuándo', como: 'En mayo tienen trabajo acumulado. Pide una fecha de entrega y que la escriba.' },
        { que: 'Dónde se publican', como: 'Es un menor. Si no quieres verlo en su Instagram, dilo antes. Necesita vuestro permiso.' },
        { que: 'Y si llueve', como: 'Si la sesión es en la calle, cambiar de día no debería costarte nada.' },
      ]} />
    </GuiaRevista>
  );
}
