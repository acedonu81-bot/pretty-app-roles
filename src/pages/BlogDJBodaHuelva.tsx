import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CortaElJamon from '@/components/blog-guia/CortaElJamon';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=4642E&k=and';

const path = '/blog/dj-bodas-huelva';
const C = '#7C2D12';

export default function BlogDJBodaHuelva() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Huelva: precio 2027, playa y sierra" h1="DJ para bodas en Huelva: cuánto cuesta y qué poner mientras cortan jamón"
      metaDesc="Cuánto cuesta un DJ para una boda en Huelva en 2027, qué música va en el cóctel del jamón y qué cambia entre la costa, el Condado y la sierra."
      entradilla="En el cóctel manda el cortador. El DJ está para que nadie note que hay cola."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Huelva' }]}
      foto={fotoCiudad('huelva')!} color={C}
      pieza={<CortaElJamon articulo={path} />}
      indice={[{ id: 'pieza', label: 'Corta una loncha' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'coctel', label: 'El cóctel del jamón' }, { id: 'sitio', label: 'Costa, Condado o sierra' }, { id: 'rumba', label: 'Sevillanas y rumbas' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Dónde pone el altavoz del cóctel', como: 'Lejos del cortador. Alrededor del jamón se junta la gente y se habla mucho.' },
            { que: 'Si sabe de sevillanas', como: 'No basta con tener una lista. Son cuatro y se bailan seguidas: que no corte en la tercera.' },
            { que: 'Qué hace con la arena', como: 'En la costa se mete en todo. Mesa tapada hasta el último momento y cables por alto.' },
            { que: 'Si sube a la sierra', como: 'A Aracena hay hora y media desde la capital. Pregunta por el viaje y por la cama.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Huelva" href="/contratar-dj/huelva" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#155E75', indice: [{ id: 'sevillanas', label: 'Aprende a pinchar sevillanas' }], contenido: <>
          <H2 id="sevillanas">Aprende a pinchar sevillanas</H2>
          <P>Cuatro seguidas, del mismo grupo y sin mezclar por medio. Deja el silencio entre una y otra: la gente lo usa para cambiar de pareja. Un DJ de fuera lo llena con un efecto y le miran mal.</P>
          <P>Ten también las rumbas que vienen después. Es el puente más fácil que existe entre una abuela con abanico y una pista llena de treintañeros.</P>
          <Invitacion color="#155E75" titulo="Que te escriban las parejas de Huelva" texto="Tu tarifa, tus sesiones y si subes a la sierra." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Huelva?', a: respuestaPrecioBoda('huelva') },
        { q: '¿Qué música se pone en el cóctel de una boda?', a: 'Algo con ritmo y sin letra encima de la conversación: bossa, soul tranquilo, una guitarra. Bajita. En el cóctel se saluda a gente que no se ve desde hace años.' },
        { q: '¿Cuándo se pone el cortador de jamón?', a: 'Que empiece a cortar media hora antes de que lleguen los invitados, con varios platos hechos. Durante el cóctel sigue a su ritmo, y la cola es parte de la gracia.' },
        { q: '¿Se puede celebrar una boda en la playa en Huelva?', a: 'En la arena hace falta permiso, porque es dominio público. Muchas parejas se casan en un local a pie de playa, que ya tiene el suyo.' },
        { q: '¿Hace mucho calor en verano?', a: 'Julio llega a 32,7 grados de máxima media y no baja de 19 por la noche. Junto al mar corre aire. En el Condado, ceremonia a partir de las ocho.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-cadiz">cómo se hace en Cádiz</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Huelva</H2>
      <PreciosBodaCiudad ciudad="huelva" grande>
        <P>Son tarifas de toda Andalucía, porque todavía no hay bastantes DJs de Huelva con el precio publicado. <S>Si queréis sonido aparte para el cóctel, pedidlo desde el principio: es otro altavoz y otra hora de montaje.</S></P>
      </PreciosBodaCiudad>
      <H2 id="coctel">El cóctel del jamón</H2>
      <P>Una loncha fina no se hace con prisa. Si habéis probado arriba, ya sabéis por qué un cortador solo no da de comer a doscientos a la vez. La música puede ayudar a que no importe.</P>
      <Lista color={C} filas={[
        { que: 'Sin pista', como: 'Nadie baila con un plato en la mano. Temas tranquilos y sin subidones.' },
        { que: 'Dos sitios de comida', como: 'El jamón en una punta y las gambas en la otra. La gente se reparte sola.' },
        { que: 'Un músico cerca', como: 'Una guitarra a diez metros del cortador convierte la cola en un plan.' },
        { que: 'Un aviso a tiempo', como: 'Diez minutos antes de la cena, el DJ baja la música y da paso. Nadie deja un plato de jamón a medias por un grito.' },
      ]} />
      <FotoGrande foto={foto('djhue-2', 'La playa de Matalascañas con los restos de la Torre de la Higuera dentro del agua', '50% 55%')} pie="Matalascañas y la Torre de la Higuera, tumbada en la arena. Ella sí que aguanta el viento." />
      <H2 id="sitio">Costa, Condado o sierra</H2>
      <Lista color={C} filas={[
        { que: 'La costa', como: 'Punta Umbría, Isla Cristina, Matalascañas. Humedad y arena: el equipo, sobre tarima y con funda a mano.' },
        { que: 'El Condado', como: 'Haciendas y bodegas. Patios grandes donde se baila fuera, con la hora de cierre que marque cada pueblo.' },
        { que: 'La sierra', como: 'Aracena, Jabugo, Almonaster. Noches frescas y poca cobertura. La música, guardada.' },
        { que: 'El Rocío', como: 'En las semanas de la romería no intentéis nada cerca. Ni carreteras, ni hoteles, ni DJs.' },
      ]} />
      <H2 id="rumba">Sevillanas y rumbas</H2>
      <P>Ponedlas después del primer baile o al abrir la segunda hora, no al final. Las bailan los mayores, y los mayores se van antes que nadie.</P>
      <P>Cuatro sevillanas, tres rumbas y de ahí a lo que queráis. Si la mitad de los invitados viene de fuera, avisad a dos primas que sepan: sacan a los demás y en diez minutos hay corro.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Mayo y septiembre son los mejores meses: 25 y 29 grados de máxima media, con menos de cuatro días de lluvia, según <A href={CLIMA}>AEMET</A>. Octubre todavía llega a 25, pero con seis días de agua.</P>
      <P>En julio y agosto casi no llueve, pero la costa está llena. Reservad habitaciones para los invitados antes que el salón.</P>
    </GuiaRevista>
  );
}
