import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElPapamoscas from '@/components/blog-guia/ElPapamoscas';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=2331&k=cle';
const PAPA = 'https://es.wikipedia.org/wiki/Papamoscas_de_Burgos';

const path = '/blog/dj-bodas-burgos';
const C = '#6B2D1A';

export default function BlogDJBodaBurgos() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Burgos: precio 2027 y hora de cierre" h1="DJ para bodas en Burgos: cuánto cuesta y cómo pactar la hora"
      metaDesc="Cuánto cuesta un DJ para una boda en Burgos en 2027, cómo dejar cerrada la hora de fin y qué hacer con el frío de noche, también en pleno agosto."
      entradilla="En Burgos la hora la da un señor de madera con la boca abierta. En vuestra boda, mejor por escrito."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Burgos' }]}
      foto={fotoCiudad('burgos')!} color={C}
      pieza={<ElPapamoscas articulo={path} />}
      indice={[{ id: 'pieza', label: 'Cuenta las campanadas' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'hora', label: 'Pactar la hora' }, { id: 'frio', label: 'El frío, también en agosto' }, { id: 'sitio', label: 'Ribera, ciudad o norte' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'A qué hora apaga', como: 'Que lo ponga el contrato con un número, no con «hasta el final». Y a qué hora ha recogido.' },
            { que: 'Cuánto vale otra hora', como: 'Pregúntalo ahora. A las tres de la mañana nadie negocia bien.' },
            { que: 'Quién decide alargar', como: 'Una sola persona, con nombre. Si no, lo decide el primo más animado.' },
            { que: 'Qué hace si entra frío', como: 'Que tenga pensado cómo pasar el baile de fuera adentro sin parar la música.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A5F', indice: [{ id: 'aviso', label: 'Avisar sin cortar' }], contenido: <>
          <H2 id="aviso">Avisar sin cortar el rollo</H2>
          <P>Di la hora tres veces: cuando quede una hora, al novio; cuando queden treinta minutos, a la finca; cuando quede una canción, a todos.</P>
          <P>Al micro no digas que se acaba. Di cuál es la última y por quién suena. Se van cantando y no mirando el reloj.</P>
          <Invitacion color="#1E3A5F" titulo="Que te escriban las parejas de Burgos" texto="Tu tarifa, tus sesiones y lo que cobras por alargar." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Burgos?', a: respuestaPrecioBoda('burgos') },
        { q: '¿Cuándo sale el Papamoscas?', a: 'A las horas en punto: abre la boca y toca la campana. A las doce del mediodía lo hace doce veces. Si os casáis en la catedral, avisad a los invitados para que levanten la cabeza.' },
        { q: '¿Qué se pone en el contrato sobre la hora?', a: 'La hora de inicio, la de fin, la de recogida y el precio de cada hora de más. Y quién puede pedirla.' },
        { q: '¿Se puede hacer la fiesta al aire libre en Burgos?', a: 'De día, sí. De noche se pasa dentro incluso en agosto, con 11,5 grados de mínima media.' },
        { q: '¿Hasta qué hora puede sonar la música?', a: 'Depende de la licencia del sitio y de si hay casas cerca. Que la finca os lo escriba, y dad ese papel al DJ.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-valladolid">cómo se hace en Valladolid</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Burgos</H2>
      <PreciosBodaCiudad ciudad="burgos" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Burgos con el precio publicado. <S>Pregunta en el mismo mensaje cuánto cuesta una hora más.</S></P>
      </PreciosBodaCiudad>
      <H2 id="hora">Pactar la hora</H2>
      <P>El <A href={PAPA}>Papamoscas</A> lleva desde el siglo XVIII abriendo la boca a cada hora en la catedral. Da la misma hora para todos y nadie se la discute. En una boda hay cuatro horas distintas, y conviene escribirlas.</P>
      <Lista color={C} filas={[
        { que: 'La de la música', como: 'Cuando suena la última canción. La pone la licencia del sitio, no el DJ.' },
        { que: 'La de las luces', como: 'Un cuarto de hora después. Da tiempo a buscar el bolso y despedirse.' },
        { que: 'La del autobús', como: 'Que salga diez minutos después de las luces. Si sale antes, se lleva media pista.' },
        { que: 'La de la furgoneta', como: 'Una hora para recoger. Preguntad si la finca la cobra.' },
      ]} />
      <FotoGrande foto={foto('djbur-2', 'La catedral de Burgos iluminada de noche', '50% 45%')} pie="La catedral de Burgos de noche, en agosto de 2026. Las fotos aquí, con abrigo." />
      <H2 id="frio">El frío, también en agosto</H2>
      <P>En agosto se llega a 27,5 grados de máxima media y se baja a 11,5 de mínima, según <A href={CLIMA}>AEMET</A>. Son dieciséis grados de diferencia en el mismo día.</P>
      <P>El aperitivo fuera, la cena dentro y el baile también. Si queréis una copa al aire libre, estufas y un cesto de mantas junto a la puerta.</P>
      <H2 id="sitio">Ribera, ciudad o norte</H2>
      <Lista color={C} filas={[
        { que: 'Burgos capital', como: 'Hoteles cerca de la catedral. Poco sitio para la furgoneta: que el DJ descargue antes de comer.' },
        { que: 'Aranda y la Ribera', como: 'Bodegas y asador. La comida manda y se alarga, así que el baile empieza tarde.' },
        { que: 'Las Merindades', como: 'Torres y casas de piedra entre montes. Mirad la cobertura y el camino de noche.' },
        { que: 'La Lora y los páramos', como: 'Espacio de sobra, viento de sobra. Carpa bien anclada o dentro.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>Julio y agosto, con 3 días y medio de lluvia cada uno. Mayo tiene más de 9 y todavía puede helar alguna noche. En septiembre se está bien de día, con 23,3 grados.</P>
      <P>En enero hiela 18 noches de media. Una boda de invierno aquí es chimenea, cordero y pista pequeña. Y sale muy bien, porque nadie se va al jardín.</P>
    </GuiaRevista>
  );
}
