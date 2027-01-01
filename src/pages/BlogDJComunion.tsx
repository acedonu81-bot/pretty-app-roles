import { Church, Headphones } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SeLaPonemos from '@/components/blog-guia/SeLaPonemos';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { discoMovilTexto, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/dj-para-comunion-precio';
const C = '#075985';

export default function BlogDJComunion() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para comunión: precio 2027 y qué música poner" h1="DJ para una comunión: cuánto cuesta y qué música se pone"
      metaDesc="Cuánto cuesta un DJ para una comunión en 2027, cuántas horas hacen falta y qué hacer cuando los niños piden canciones con la letra subida de tono."
      entradilla="Los niños van a pedir canciones toda la tarde. Algunas no se pueden poner con la abuela delante."
      publicada="2026-05-27" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Comuniones' }]}
      foto={foto('djcom-1', 'Una niña con vestido de comunión y corona de flores sonríe en un jardín', '50% 30%')} color={C}
      pieza={<SeLaPonemos articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Se la ponemos?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'tarde', label: 'La tarde, hora a hora' }, { id: 'equipo', label: 'DJ o disco móvil' }, { id: 'lista', label: 'La lista de la familia' }]}
      pregunta="¿Organizas la comunión o pinchas?"
      caminos={[
        { id: 'familia', titulo: 'Es la de mi hijo', Icon: Church, color: C, indice: [{ id: 'decir', label: 'Qué decirle al DJ' }], contenido: <>
          <H2 id="decir">Qué decirle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Dónde está tu límite', como: '«Nada con aviso de letra explícita» es una frase que entiende y cumple.' },
            { que: 'Cuántos niños y de qué edad', como: 'Con ocho de tu hijo y dos bebés la pista es otra que con treinta de su clase.' },
            { que: 'Hasta qué hora os dejan', como: 'Muchos restaurantes doblan la sala. Si hay cena detrás, a las siete se acaba.' },
            { que: 'Dos canciones que no pueden faltar', como: 'La del niño y la de los abuelos. El resto, que lo lleve él.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántos sois" texto="Los DJs que están libres te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9D174D', indice: [{ id: 'ninos', label: 'Pinchar para niños' }], contenido: <>
          <H2 id="ninos">Pinchar para niños</H2>
          <P>Ten hecha una carpeta con versiones limpias y otra con instrumentales de lo que bailan en el móvil. Cuando pidan la que no puede ser, tienes salida sin decir que no.</P>
          <P>Canciones cortas: a los dos minutos ya quieren otra. Y un juego cada media hora, con la música parando de golpe. No falla.</P>
          <Invitacion color="#9D174D" titulo="Que te llamen en mayo" texto="Di que haces comuniones y desde cuánto." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una comunión?', a: `${soloDjTexto(4)}. Si tiene que traer el equipo, ${discoMovilTexto(4)}. Si el restaurante ya tiene sonido, te basta con el DJ.` },
        { q: '¿Cuántas horas hacen falta?', a: 'Tres o cuatro. Desde los postres hasta que os echen. En el cóctel y la comida vale con una lista suave por los altavoces del restaurante.' },
        { q: '¿Qué música se pone en una comunión?', a: 'Primero los niños, con lo que bailan ellos, media hora. Luego una tanda para todos: verbena, los 80 y los 90. Y se vuelve a los niños antes de que se aburran.' },
        { q: '¿Cómo sé si una canción tiene la letra fuerte?', a: 'Deezer, Apple Music y Spotify la marcan con una E o con la palabra explícito. Ojo: si no lleva marca, la letra todavía puede ir con segundas.' },
        { q: '¿DJ o animador?', a: 'Si la mayoría tiene menos de ocho años, animador. Si tienen de nueve para arriba, DJ. Con muchos niños y presupuesto, los dos: uno en el jardín y otro dentro.' },
      ]}
      sigue={<>Sigue con <A href="/blog/disco-movil-para-comuniones">disco móvil para comuniones</A> o con <A href="/blog/cuanto-cuesta-una-comunion-en-espana">cuánto cuesta una comunión entera</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ para una comunión</H2>
      <PreciosDj grande fuentes={['xpeak', 'disco']} filas={[
        { que: 'Solo el DJ, 3 horas', precio: rangoHoras(3) },
        { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
        { que: 'Disco móvil, 3 horas', precio: rangoDiscoMovil(3) },
        { que: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4) },
      ]}>
        <P>Las comuniones se concentran en los sábados y domingos de mayo. <S>Quien tenga libre el tuyo en abril será quien quede, no quien quieras.</S> Resérvalo en enero o febrero.</P>
      </PreciosDj>
      <H2 id="tarde">La tarde, hora a hora</H2>
      <Lista color={C} filas={[
        { que: '14:00, llegan', como: 'Música bajita, sin letra o en otro idioma. Se están saludando.' },
        { que: '15:00, comen', como: 'Igual de baja. Los niños acaban en veinte minutos y ya están de pie.' },
        { que: '16:30, tarta', como: 'Una sola canción, la que elija el protagonista. Luces apagadas y todos mirando.' },
        { que: '17:00, pista', como: 'Ahora sí. Media hora seguida para ellos y luego una para que salgan las tías.' },
        { que: '19:00, últimas', como: 'Tres canciones conocidas y se avisa. Acabar arriba evita los lloros.' },
      ]} />
      <FotoGrande foto={foto('djcom-2', 'Tres niños pequeños corren y gritan entre pompas de jabón en la calle', '50% 55%')} pie="Una máquina de pompas junto a la pista cuesta poco y salva la primera media hora." />
      <H2 id="equipo">DJ o disco móvil</H2>
      <P>Si el restaurante tiene altavoces buenos y te deja usarlos, basta con el DJ. Si el sonido es el del hilo musical, pide una disco móvil: es el DJ con su equipo y sus luces.</P>
      <P>Pregunta al restaurante tres cosas: si hay limitador, dónde está el enchufe y si se puede poner humo. Lo del humo casi siempre es que no, por los detectores.</P>
      <H2 id="lista">La lista de la familia</H2>
      <P>Haced una lista entre todos con diez canciones, no con cien. El DJ la usa de guía y rellena. Con cien ya no hay DJ, hay un reproductor.</P>
      <P>Y una segunda lista, más corta, con las que no. Ahí va la que le recuerda a alguien que ya no está, la del divorcio y la que os tiene aburridos desde hace tres veranos.</P>
    </GuiaRevista>
  );
}
