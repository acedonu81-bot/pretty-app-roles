import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DosAeropuertos from '@/components/blog-guia/DosAeropuertos';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const NORTE = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=C447A&k=coo';
const SUR = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=C429I&k=coo';

const path = '/blog/dj-bodas-tenerife';
const C = '#155E75';

export default function BlogDJBodaTenerife() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Tenerife: precio 2027, norte o sur" h1="DJ para bodas en Tenerife: cuánto cuesta y qué cambia del norte al sur"
      metaDesc="Cuánto cuesta un DJ para una boda en Tenerife en 2027, qué tiempo hace en el norte y en el sur, y cómo organizar a los invitados con dos aeropuertos."
      entradilla="Una isla, dos climas y dos aeropuertos. Lo primero que hay que decirle al DJ es en qué lado estáis."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Tenerife' }]}
      foto={fotoCiudad('tenerife')!} color={C}
      pieza={<DosAeropuertos articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Norte o sur?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'lados', label: 'Dos islas en una' }, { id: 'viaje', label: 'Distancias' }, { id: 'fuera', label: 'DJ de la isla o de fuera' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'En qué lado vive', como: 'De La Orotava a Adeje hay una hora larga. Pregunta si el viaje va en el precio y si se queda a dormir.' },
            { que: 'Si tiene el equipo en la isla', como: 'Si viene de la Península, los altavoces se alquilan aquí. Que diga a quién y quién los prueba.' },
            { que: 'Qué hace con el viento', como: 'En la costa sur sopla. Micro con espuma, soportes con peso y nada de papeles sueltos.' },
            { que: 'Cuántos idiomas presenta', como: 'Si media boda es inglesa, las canciones también. Dile de qué país y de qué edad son.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Tenerife" href="/contratar-dj/tenerife" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7C2D12', indice: [{ id: 'dos', label: 'Di de qué lado eres' }], contenido: <>
          <H2 id="dos">Di de qué lado eres</H2>
          <P>Pon en tu perfil si eres del norte o del sur, y qué cobras por cruzar. Las parejas de fuera miran el mapa y creen que todo está a diez minutos.</P>
          <P>Si haces bodas de extranjeros, súbelo con un vídeo presentando en inglés. Veinte segundos bastan para que te escriban a ti y no al del hotel.</P>
          <Invitacion color="#7C2D12" titulo="Que te escriban las parejas que vienen a la isla" texto="Tu tarifa, tus sesiones y en qué lado estás." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Tenerife?', a: respuestaPrecioBoda('tenerife') },
        { q: '¿Es mejor casarse en el norte o en el sur de Tenerife?', a: 'Si queréis sol casi seguro, el sur: 15 días de lluvia al año junto al aeropuerto. Si queréis verde, viñas y casonas, el norte, con una carpa reservada y una chaqueta.' },
        { q: '¿A qué aeropuerto tienen que volar los invitados?', a: 'Al que esté en el lado de la boda. El del norte es TFN y el del sur, TFS. Ponedlo en la invitación con las tres letras: están a 72 kilómetros.' },
        { q: '¿Se puede traer un DJ de la Península?', a: 'Sí. Contad el vuelo, el hotel y el alquiler del equipo, y que llegue el día antes. Con un DJ de la isla os ahorráis las tres cosas.' },
        { q: '¿Se puede celebrar una boda en el Teide?', a: 'Es parque nacional: una ceremonia o un equipo de música necesitan autorización. Lo normal es hacer allí solo las fotos, y también hay que pedir permiso.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-mallorca">cómo se hace en Mallorca</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Tenerife</H2>
      <PreciosBodaCiudad ciudad="tenerife" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Tenerife con el precio publicado. <S>Di el municipio al pedir precio. «En Tenerife» no le dice nada a quien tiene que cargar la furgoneta.</S></P>
      </PreciosBodaCiudad>
      <H2 id="lados">Dos islas en una</H2>
      <P>El aeropuerto del norte tiene 64 días de lluvia y 78 de niebla al año, según <A href={NORTE}>AEMET</A>. El <A href={SUR}>del sur</A>, 15 de lluvia y casi ninguno de niebla.</P>
      <Lista color={C} filas={[
        { que: 'El norte', como: 'La Orotava, La Laguna, Tacoronte. Casas con patio, viñas y el Teide encima. Fresco por la noche, también en agosto.' },
        { que: 'El sur', como: 'Adeje, Arona, Granadilla. Hoteles con sonido propio y horario cerrado. Pregunta si dejan entrar a vuestro DJ.' },
        { que: 'Masca y Teno', como: 'Carretera estrecha y con curvas. El equipo grande no sube, y los invitados suben despacio.' },
        { que: 'Santa Cruz', como: 'Salones y terrazas con vecinos. Pedid por escrito a qué hora baja el volumen.' },
      ]} />
      <FotoGrande foto={foto('djten-2', 'El barranco de Masca al atardecer, con el caserío entre montañas', '50% 50%')} pie="Masca. Para una boda de veinte, un sueño. Para un camión con altavoces, no tanto." />
      <H2 id="viaje">Distancias</H2>
      <Lista color={C} filas={[
        { que: 'De un aeropuerto al otro', como: '72 kilómetros y algo más de una hora, sin tráfico.' },
        { que: 'Del norte a Adeje', como: '84 kilómetros. Casi una hora.' },
        { que: 'Del sur a La Orotava', como: '93 kilómetros y una hora y veinte.' },
        { que: 'Del sur a Adeje', como: '21 kilómetros. Menos de media hora.' },
      ]} />
      <P>A eso súmale la autopista un viernes por la tarde. Un autobús desde el hotel sale mejor que treinta coches de alquiler, y nadie conduce a la vuelta.</P>
      <H2 id="fuera">DJ de la isla o de fuera</H2>
      <P>Uno de aquí conoce los hoteles, sabe por dónde se descarga y tiene a quién llamar si se rompe un cable. Con uno de fuera ganáis si es amigo vuestro o si ya os conoce la música.</P>
      <P>Si viene en avión, que lleve encima el ordenador y los auriculares, nunca en la bodega. Los altavoces, alquilados y probados la víspera.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>En el sur, julio, agosto y septiembre rondan los 28 grados de día y los 21 de noche, casi sin lluvia. En el norte se quedan en 25 de día y 16 de noche.</P>
      <P>Aquí no hay temporada mala, y eso tiene truco: los hoteles están llenos también en enero. En Carnaval, olvidaos de Santa Cruz salvo que queráis disfrazar a los invitados.</P>
    </GuiaRevista>
  );
}
