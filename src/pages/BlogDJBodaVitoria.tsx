import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import BajaCeledon from '@/components/blog-guia/BajaCeledon';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=9091O&k=pva';
const CELEDON = 'https://es.wikipedia.org/wiki/Celed%C3%B3n';

const path = '/blog/dj-bodas-vitoria';
const C = '#14532D';

export default function BlogDJBodaVitoria() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Vitoria: precio 2027, bodegas y fechas" h1="DJ para bodas en Vitoria: cuánto cuesta y cómo clavar la entrada"
      metaDesc="Cuánto cuesta un DJ para una boda en Vitoria-Gasteiz en 2027, cómo ensayar la entrada al salón y qué cambia en una bodega de Rioja Alavesa."
      entradilla="Celedón cruza la plaza colgado de un cable y llega cuando toca. Vuestra entrada al salón es lo mismo, sin paraguas."
      publicada="2026-06-04" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Vitoria' }]}
      foto={fotoCiudad('vitoria')!} color={C}
      pieza={<BajaCeledon articulo={path} />}
      indice={[{ id: 'pieza', label: 'Baja a Celedón' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'entrada', label: 'Clavar la entrada' }, { id: 'sitio', label: 'Ciudad, caserío o bodega' }, { id: 'frio', label: 'El frío de la noche' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cómo avisa de la entrada', como: 'Una seña con alguien de la puerta. Si solo mira si os ve, la música llega tarde.' },
            { que: 'Si pone música en euskera', como: 'Dile tres que no pueden faltar. Y si la cuadrilla baila, que tenga una kalejira a mano.' },
            { que: 'Qué lleva si la sala es de piedra', como: 'En un palacio o una bodega el sonido rebota. Dos altavoces pequeños más van mejor que dos grandes.' },
            { que: 'A qué hora puede montar', como: 'En muchos sitios entráis el mismo día. Que sepa si tiene una hora o tres.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1D4ED8', indice: [{ id: 'entrada-dj', label: 'Ensayar la entrada' }], contenido: <>
          <H2 id="entrada-dj">Ensayar la entrada</H2>
          <P>Pide la canción una semana antes y busca el segundo donde empieza lo bueno. Corta hasta ahí. Nadie quiere entrar en un salón con veinte segundos de piano.</P>
          <P>El día de la boda, anda tú el camino desde la puerta hasta la mesa y cuéntalo. Si son doce segundos, ya sabes cuándo tiene que subir.</P>
          <Invitacion color="#1D4ED8" titulo="Que te escriban las parejas de Álava" texto="Tu tarifa, tus sesiones y los estilos que tocas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Vitoria?', a: respuestaPrecioBoda('vitoria') },
        { q: '¿Se puede bailar en una bodega de Rioja Alavesa?', a: 'En muchas sí, en una sala aparte del vino. Preguntad hasta qué hora, a qué volumen y si os dejan llevar a vuestro DJ.' },
        { q: '¿Conviene casarse en las fiestas de la Virgen Blanca?', a: 'Del 4 al 9 de agosto la ciudad está llena. Es divertido para quien viene de fuera, y malo para aparcar y encontrar habitación. Una semana después está todo más tranquilo.' },
        { q: '¿Hace falta plan de lluvia?', a: 'Sí, también en verano. En junio llueve 6 días de media y en julio, 4. Una sala con puertas al jardín lo arregla sin carpa.' },
        { q: '¿Cuánto dura la canción de entrada?', a: 'Lo que tardéis en llegar a la mesa, unos diez o quince segundos, más un saludo. Se empieza por el estribillo y se baja cuando os sentáis.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-logrono">cómo se hace en Logroño, al otro lado del Ebro</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Vitoria</H2>
      <PreciosBodaCiudad ciudad="vitoria" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Vitoria con el precio publicado. <S>Si la boda es en Laguardia o Elciego, preguntad si el viaje va dentro.</S></P>
      </PreciosBodaCiudad>
      <H2 id="entrada">Clavar la entrada</H2>
      <P>El 4 de agosto, a las seis de la tarde, <A href={CELEDON}>Celedón baja desde la torre de San Miguel</A> con el paraguas abierto y empieza la fiesta. Toda la plaza sabe qué va a pasar y aun así funciona, porque llega en el momento justo.</P>
      <Lista color={C} filas={[
        { que: 'Elegid el segundo, no la canción', como: 'El punto donde entra la batería o el estribillo. Ahí se abre la puerta.' },
        { que: 'Alguien en la puerta', como: 'Un testigo con el móvil del DJ en llamada. Cuando os ve listos, lo dice.' },
        { que: 'Andad despacio', como: 'Con nervios se corre. Diez metros en quince segundos parece lento y en el vídeo queda perfecto.' },
        { que: 'Y al llegar, parad', como: 'Un beso, una copa o un saludo. La música baja cuando os sentáis, no antes.' },
      ]} />
      <FotoGrande foto={foto('djvit-2', 'El muñeco de Celedón baja colgado de un cable sobre la plaza de la Virgen Blanca llena de gente', '50% 45%')} pie="La bajada de Celedón sobre la plaza de la Virgen Blanca. Todo el mundo mira al mismo sitio a la vez." />
      <H2 id="sitio">Ciudad, caserío o bodega</H2>
      <Lista color={C} filas={[
        { que: 'Vitoria ciudad', como: 'Palacios del casco viejo y hoteles. Calles estrechas: el equipo entra por la mañana, antes de las terrazas.' },
        { que: 'La Llanada', como: 'Caseríos y fincas a diez minutos. Sitio de sobra y noches frescas.' },
        { que: 'Rioja Alavesa', como: 'Laguardia, Elciego y viñas. Más seco y más cálido que la capital, al otro lado de la sierra.' },
        { que: 'Hacia Urkiola y Gorbeia', como: 'Verde, niebla y prados. Precioso con paraguas: preguntad qué sala cubierta tienen.' },
      ]} />
      <H2 id="frio">El frío de la noche</H2>
      <P>En agosto la máxima media es de 25,9 grados y la mínima de 12,5, según <A href={CLIMA}>AEMET</A>. Trece grados menos entre la ceremonia y el baile.</P>
      <P>Si la pista está fuera, se vacía a medianoche. Cena y baile dentro, y el jardín para el aperitivo. O dejad una cesta con mantas junto a la puerta y avisad en la invitación de que traigan chaqueta.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Julio es el mes más seco, con 4,1 días de lluvia. Septiembre tiene 23,1 grados y 6,3 días, y en la Rioja Alavesa empieza la vendimia: muy bonito y con las bodegas trabajando.</P>
      <P>Mayo y octubre pasan de 9 días de lluvia. En enero hiela 12 noches. Se puede, con chimenea y todo en el mismo edificio.</P>
    </GuiaRevista>
  );
}
