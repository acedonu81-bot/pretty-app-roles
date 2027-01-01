import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ParteElTurron from '@/components/blog-guia/ParteElTurron';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8025&k=val';
const ALCOY = 'https://es.wikipedia.org/wiki/Moros_y_Cristianos_de_Alcoy';

const path = '/blog/dj-bodas-alicante';
const C = '#92400E';

export default function BlogDJBodaAlicante() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Alicante: precio 2027, costa e interior" h1="DJ para bodas en Alicante: cuánto cuesta y cómo repartir la música"
      metaDesc="Cuánto cuesta un DJ para una boda en Alicante en 2027, cómo repartir la noche entre familias de varios países y qué cambia entre la costa y Alcoy."
      entradilla="Repartir una tableta entre doce es difícil. Repartir la música entre tres familias, también."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Alicante' }]}
      foto={fotoCiudad('alicante')!} color={C}
      pieza={<ParteElTurron articulo={path} />}
      indice={[{ id: 'pieza', label: 'Parte el turrón' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'repartir', label: 'Repartir la noche' }, { id: 'entrada', label: 'Entrar como una filà' }, { id: 'sitio', label: 'Costa, ciudad o interior' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cómo reparte las canciones', como: 'Si hay dos familias o dos países, que te diga cuántas de cada uno y en qué orden.' },
            { que: 'Si presenta en inglés', como: 'Pídele que te diga en voz alta cómo anunciaría la tarta. Se nota en diez segundos.' },
            { que: 'Si lleva equipo para la ceremonia', como: 'En la Costa Blanca suele ser en un sitio y la cena en otro. Son dos montajes.' },
            { que: 'A qué hora baja el volumen', como: 'En las urbanizaciones los vecinos llaman pronto. Que te cuente qué hace entonces.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Alicante" href="/contratar-dj/alicante" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#155E75', indice: [{ id: 'trozos', label: 'Trozos de tres canciones' }], contenido: <>
          <H2 id="trozos">Trozos de tres canciones</H2>
          <P>Una canción suelta de cada país no llena nada. Tres seguidas sí: la primera los levanta, la segunda los junta y en la tercera ya baila la otra mesa.</P>
          <P>Apunta qué grupo ha tenido ya su turno. A las dos de la mañana nadie se acuerda, y siempre hay alguien que lleva la cuenta.</P>
          <Invitacion color="#155E75" titulo="Que te escriban las parejas de Alicante" texto="Tu tarifa, tus sesiones y los idiomas en que presentas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Alicante?', a: respuestaPrecioBoda('alicante') },
        { q: '¿Hace falta un DJ que hable inglés?', a: 'Si vienen invitados de fuera, sí. En Jávea, Altea o Moraira es lo habitual. Basta con que presente los momentos importantes con claridad.' },
        { q: '¿Mejor un DJ de Alicante o de fuera?', a: 'Uno de la zona conoce las fincas y no suma hotel. Si queréis a alguien de fuera, pedid viaje y noche en el mismo presupuesto.' },
        { q: '¿Cuándo es mejor casarse en Alicante?', a: 'Junio, por la tarde. Hace 27,8 grados de máxima media y llueve menos de 2 días. En septiembre aún hace calor, pero pueden caer tormentas fuertes.' },
        { q: '¿Se puede entrar con una banda de moros y cristianos?', a: 'Sí, hay bandas que tocan marchas en bodas. El DJ se calla, la banda entra con vosotros y la música grabada vuelve cuando se sienta todo el mundo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-castellon">cómo se hace en Castellón</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Alicante</H2>
      <PreciosBodaCiudad ciudad="alicante" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Alicante con el precio publicado. <S>Si la ceremonia es en la playa y la cena en la finca, pregunta por los dos montajes.</S></P>
      </PreciosBodaCiudad>
      <H2 id="repartir">Repartir la noche</H2>
      <P>Pensad en la noche como en la tableta. Primero en dos mitades, antes y después de la recena. Luego cada mitad en trozos parecidos, uno por grupo.</P>
      <Lista color={C} filas={[
        { que: 'La familia de aquí', como: 'Pasodoble y lo que sonaba en las fiestas del pueblo. Al principio, que luego se van.' },
        { que: 'Los que vienen de fuera', como: 'Tres canciones que conozcan en su país. Preguntádselo al hermano, no a internet.' },
        { que: 'Los amigos', como: 'Lo que bailabais a los veinte. Es el trozo que más guerra da y el que más gritan.' },
        { que: 'Vosotros dos', como: 'Cinco canciones que suenan sí o sí. Escritas y dadas al DJ una semana antes.' },
      ]} />
      <H2 id="entrada">Entrar como una filà</H2>
      <P>En <A href={ALCOY}>Alcoy</A> los moros y cristianos salen del 22 al 24 de abril, y el 22 es el día de las entradas. Una marcha mora con los novios delante y los amigos del brazo detrás pone la piel de gallina.</P>
      <FotoGrande foto={foto('djali-2', 'Una fila de festeros con traje desfila hombro con hombro detrás de su cabo en Alcoy', '50% 45%')} pie="La filà Andaluces en Alcoy. Van despacio y pegados: ese es todo el secreto." />
      <P>Ensayadlo una vez. Se camina muy lento, hombro con hombro, y cuesta más de lo que parece. Con ocho amigos basta.</P>
      <H2 id="sitio">Costa, ciudad o interior</H2>
      <Lista color={C} filas={[
        { que: 'Jávea, Altea y Moraira', como: 'Villas con vistas y vecinos exigentes. Preguntad el límite de ruido de la urbanización.' },
        { que: 'Alicante capital', como: 'Hoteles y fincas cercanas. Para San Juan, el 24 de junio, la ciudad arde: no es buena fecha para descargar una furgoneta.' },
        { que: 'Costa sur', como: 'Salones grandes acostumbrados a bodas de trescientos. Comprobad que el sonido de la casa cubre el fondo.' },
        { que: 'Alcoy, Villena y el interior', como: 'Masías amplias y noches más frescas. Más metros por el mismo dinero.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>Julio es lo más seco, 0,6 días de lluvia, y agosto lo más caluroso, con 30,8 grados de máxima y 21,2 de mínima. Lo dice <A href={CLIMA}>AEMET</A>. Con esa noche, agua cerca de la pista.</P>
      <P>En septiembre caen 56 litros, el mes que más llueve del verano, y casi todos en pocas horas. Un plan bajo techo para todos los invitados, no solo para la mesa del DJ.</P>
    </GuiaRevista>
  );
}
