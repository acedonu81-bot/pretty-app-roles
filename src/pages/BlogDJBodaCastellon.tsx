import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EnciendeLaTraca from '@/components/blog-guia/EnciendeLaTraca';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8500A&k=val';
const TRACA = 'https://es.wikipedia.org/wiki/Traca_(art%C3%ADculo_pirot%C3%A9cnico)';
const MAGDALENA = 'https://www.comunitatvalenciana.com/es/castello-castellon/castello-de-la-plana/festivals/fiestas-de-la-magdalena';

const path = '/blog/dj-bodas-castellon';
const C = '#9A3412';

export default function BlogDJBodaCastellon() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Castellón: precio 2027, traca y playa" h1="DJ para bodas en Castellón: cuánto cuesta y cómo entrar tras la traca"
      metaDesc="Cuánto cuesta un DJ para una boda en Castellón en 2027, cuándo meter la música después de la traca y qué cambia entre Benicàssim, Peñíscola y el interior."
      entradilla="Después de la traca hay dos segundos buenísimos. Intenta meter ahí la canción."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Castellón' }]}
      foto={fotoCiudad('castellon')!} color={C}
      pieza={<EnciendeLaTraca articulo={path} />}
      indice={[{ id: 'pieza', label: 'Enciende la traca' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'traca', label: 'La traca, bien hecha' }, { id: 'sitio', label: 'Playa, ciudad o interior' }, { id: 'calor', label: 'El calor de la noche' }, { id: 'fechas', label: 'Fechas y Magdalena' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si monta sonido en la iglesia', como: 'Para entrar justo después de la traca hace falta un altavoz con batería en la puerta. No todos lo llevan.' },
            { que: 'Quién le avisa', como: 'Alguien que vea la mecha y a él a la vez. Un gesto con el brazo vale más que un mensaje.' },
            { que: 'Qué canción entra', como: 'Una que empiece fuerte desde el primer segundo. Las que tardan veinte en arrancar se pierden en la calle.' },
            { que: 'Qué hace si hay viento de mar', como: 'Peso en los trípodes y funda en el micro. En Peñíscola hace falta casi siempre.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Castellón" href="/contratar-dj/castellon" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#155E75', indice: [{ id: 'puerta', label: 'Trabajar en la puerta' }], contenido: <>
          <H2 id="puerta">Trabajar en la puerta de la iglesia</H2>
          <P>Ponte donde veas el final de la traca, no el principio. Los petardos engañan: a mitad suele haber una parada y el más gordo llega después.</P>
          <P>Deja la canción lista en el segundo exacto en que arranca y prueba el altavoz antes de que salga nadie. Y guarda el equipo a diez metros, que los papelillos entran en todas partes.</P>
          <Invitacion color="#155E75" titulo="Que te escriban las parejas de Castellón" texto="Tu tarifa, tus sesiones y si llevas equipo con batería." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Castellón?', a: respuestaPrecioBoda('castellon') },
        { q: '¿Cuánto dura la traca de una boda?', a: 'Depende de lo larga que sea. La de esta página suena diez segundos. Lo normal son tiras de diez a cien metros, así que pregunta en la pirotecnia cuánto tarda la vuestra.' },
        { q: '¿Hace falta permiso para tirar una traca?', a: 'Preguntad en el ayuntamiento y en la parroquia antes de comprarla. En verano, cerca del monte, puede estar prohibida por el riesgo de incendio.' },
        { q: '¿Puede sonar música en la calle al salir de la iglesia?', a: 'Un par de canciones, casi siempre sí, si se pregunta antes. Un altavoz con batería basta. No lo montéis sin decírselo al cura y a los vecinos de enfrente.' },
        { q: '¿Qué fechas hay que evitar?', a: 'La Magdalena, que en 2027 va del 27 de febrero al 7 de marzo. Y agosto en la costa, si queréis que los invitados encuentren hotel.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-tarragona">cómo se hace en Tarragona</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Castellón</H2>
      <PreciosBodaCiudad ciudad="castellon" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Castellón con el precio publicado. <S>La música en la puerta de la iglesia suele ir aparte: pídela en el mismo presupuesto.</S></P>
      </PreciosBodaCiudad>
      <H2 id="traca">La traca, bien hecha</H2>
      <P>Es una tira de petardos unidos por una mecha, propia de la Comunidad Valenciana. Lo común son <A href={TRACA}>de diez a cien metros</A>, y acaba con los más fuertes todos juntos. Ese final es la señal del DJ.</P>
      <Lista color={C} filas={[
        { que: 'Antes', como: 'Alguien avisa a quien lleva bebés, perros o audífonos. Se apartan veinte metros y no pasa nada.' },
        { que: 'Quién la enciende', como: 'Una persona que lo haya hecho más veces, sin copa en la mano y con la calle despejada.' },
        { que: 'Los novios', como: 'Detrás de la línea de invitados, no delante. El vestido lleva capas que arden muy bien.' },
        { que: 'Al acabar', como: 'Nadie pisa el suelo hasta que se mira si ha quedado alguno sin explotar. Mientras, música.' },
      ]} />
      <FotoGrande foto={foto('djcas-2', 'Mascletà nocturna con humo iluminado y público mirando en Castellón', '50% 50%')} pie="Mascletà de noche en la Magdalena de 2022. Aquí el público entiende de pólvora: la vuestra la van a puntuar." />
      <H2 id="sitio">Playa, ciudad o interior</H2>
      <Lista color={C} filas={[
        { que: 'Benicàssim y Oropesa', como: 'Villas y hoteles junto al mar. Humedad en los cables desde las nueve de la noche: cajas cerradas y una lona a mano.' },
        { que: 'Peñíscola', como: 'El casco antiguo es cuesta y escalón. Cuenta con carretilla y con media hora más de montaje.' },
        { que: 'Castellón y la Plana', como: 'Masías entre naranjos. Se llega bien con furgoneta y suele haber casas cerca: pregunta la hora de cierre.' },
        { que: 'Morella y el Maestrat', como: 'Piedra, castillo y fresco. Carretera de curvas: que el DJ duerma allí y no conduzca a las cinco.' },
      ]} />
      <H2 id="calor">El calor de la noche</H2>
      <P>En agosto la máxima media es de 30,3 grados, nada raro. Lo que cuenta es la mínima: 20,9, según <A href={CLIMA}>AEMET</A>. De madrugada sigue haciendo calor y además es húmedo.</P>
      <P>La pista se vacía por sed, no por la música. Pon agua al lado de la pista, no en la otra punta, y alterna tres canciones de saltar con una de respirar.</P>
      <H2 id="fechas">Fechas y Magdalena</H2>
      <P>La <A href={MAGDALENA}>Magdalena de 2027</A> va del 27 de febrero al 7 de marzo. La ciudad está en la calle, los músicos ocupados y las pirotecnias sin un minuto.</P>
      <P>Para casarse al aire libre, junio y septiembre. En julio llueve 1,4 días de media; en septiembre y octubre, 5. Hasta octubre se aguanta fuera: 23,5 grados de máxima.</P>
    </GuiaRevista>
  );
}
