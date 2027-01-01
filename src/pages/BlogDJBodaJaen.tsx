import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import VareaAlRitmo from '@/components/blog-guia/VareaAlRitmo';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=5270B&k=and';

const path = '/blog/dj-bodas-jaen';
const C = '#3F5212';

export default function BlogDJBodaJaen() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Jaén: precio 2027 y cómo llevar la pista" h1="DJ para bodas en Jaén: cuánto cuesta y cómo se lleva una pista"
      metaDesc="Cuánto cuesta un DJ para una boda en Jaén en 2027, por qué no se puede ir a tope seis horas y qué cambia entre un cortijo, Úbeda, Baeza o la capital."
      entradilla="Varear y pinchar se parecen: si aprietas todo el rato, te quedas sin brazos. Coge la vara."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Jaén' }]}
      foto={fotoCiudad('jaen')!} color={C}
      pieza={<VareaAlRitmo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Varea al ritmo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'pista', label: 'Cómo se lleva la pista' }, { id: 'cortijo', label: 'Una boda en un cortijo' }, { id: 'calor', label: 'El calor' }, { id: 'fechas', label: 'Bodas y aceituna' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cómo reparte la noche', como: 'Que te cuente por qué estilo empieza y cuándo aprieta. Si dice «según vea», que te ponga un ejemplo.' },
            { que: 'Si trae generador', como: 'En un cortijo la luz llega justa. Cocina, cámara y altavoces a la vez pueden con ella.' },
            { que: 'Cuánto cable lleva', como: 'Del cuadro de luz a la pista puede haber cincuenta metros.' },
            { que: 'Si el viaje va aparte', como: 'De la capital a Cazorla o a Segura hay un buen rato de curvas, y a la vuelta son las seis.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'tandas', label: 'Pinchar por tandas' }], contenido: <>
          <H2 id="tandas">Pinchar por tandas</H2>
          <P>Cuatro o cinco canciones arriba y una para respirar. En esa la gente va a la barra, se sienta un momento y vuelve. Si no se la das, se la toma igual y ya no vuelve.</P>
          <P>Mira los zapatos. Cuando ves a tres descalzas en un lateral, es hora de bajar.</P>
          <Invitacion color="#9A3412" titulo="Que te escriban las parejas de Jaén" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Jaén?', a: respuestaPrecioBoda('jaen') },
        { q: '¿Cuántas horas de DJ se contratan?', a: 'Seis de fiesta es lo normal. Si pone también la ceremonia y el cóctel, serán nueve o diez.' },
        { q: '¿Hace falta generador en un cortijo?', a: 'Depende de la luz contratada. Pídele al dueño los kilovatios y al DJ lo que consume, y que hablen entre ellos. Si va justo, un generador pequeño solo para la música.' },
        { q: '¿A qué hora conviene casarse en verano?', a: 'A las ocho y media de la tarde. En julio la máxima media es de 33,7 grados y por la noche no baja de 21, así que se cena fuera sin chaqueta.' },
        { q: '¿Qué meses son mejores?', a: 'Mayo, junio, septiembre y principios de octubre. Desde noviembre, la aceituna ocupa a media provincia y los fines de semana también se trabaja.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-granada">cómo se hace en Granada</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Jaén</H2>
      <PreciosBodaCiudad ciudad="jaen" grande>
        <P>Son tarifas de DJs de Andalucía. <S>Muchos vendrán de Granada o de Córdoba: pregunta por el viaje antes de comparar.</S></P>
      </PreciosBodaCiudad>
      <H2 id="pista">Cómo se lleva la pista</H2>
      <Lista color={C} filas={[
        { que: 'La primera media hora', como: 'Canciones que sabe todo el mundo. Aquí no se luce nadie, se llena la pista.' },
        { que: 'De una a tres', como: 'El tramo fuerte. Tandas de cuatro o cinco y un respiro. Reguetón, verbena y algo de house.' },
        { que: 'El bajón de las tres', como: 'Se van los mayores. Sale comida, baja el volumen diez minutos y se vuelve a empezar.' },
        { que: 'La última hora', como: 'Quedan treinta y lo quieren todo. Ahora sí se puede apretar sin parar.' },
      ]} />
      <H2 id="cortijo">Una boda en un cortijo</H2>
      <Lista color={C} filas={[
        { que: 'El camino', como: 'De tierra y sin luz. Manda la ubicación exacta y una foto de la entrada, al DJ y al autobús.' },
        { que: 'El suelo', como: 'Patio empedrado o albero. Una pista de madera de seis por seis cambia la noche y salva tacones.' },
        { que: 'Los vecinos', como: 'Aunque estén lejos, en el campo el bombo viaja. Los graves, mirando hacia la casa y no hacia el valle.' },
        { que: 'El polvo', como: 'El equipo se tapa hasta que empieza. Un plástico encima durante el cóctel es lo normal.' },
      ]} />
      <FotoGrande foto={foto('djjae-2', 'Cerros cubiertos de olivos en hileras hasta el horizonte, en la provincia de Jaén', '50% 70%')} pie="Olivos hasta donde llega la vista. El bombo también llega hasta ahí." />
      <H2 id="calor">El calor</H2>
      <P>La máxima media en Jaén es de 33,7 grados en julio y 32,9 en agosto, según <A href={CLIMA}>AEMET</A>. En mayo se queda en 23 y en septiembre en casi 28. En julio no llueve prácticamente nunca; en mayo y octubre, unos 6 días.</P>
      <P>Un portátil a pleno sol se apaga solo. Si la prueba de sonido es a las seis de la tarde, el DJ necesita sombra antes que los invitados.</P>
      <H2 id="fechas">Bodas y aceituna</H2>
      <P>De noviembre a enero, media provincia está en el campo. Si tu familia recoge, ya lo sabes: o te casas antes, o la mitad llega tarde y con las manos negras.</P>
      <P>A cambio, es la época con más DJs libres y con salones que bajan el precio. Una boda en Úbeda o en Baeza un sábado de enero, con chimenea, no se parece a ninguna otra.</P>
    </GuiaRevista>
  );
}
