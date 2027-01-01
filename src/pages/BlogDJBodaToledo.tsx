import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CortaLaTarta from '@/components/blog-guia/CortaLaTarta';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=3260B&k=clm';
const ESPADAS = 'https://espadasdetoledo.com/en/hecho-a-mano-en-toledo/';

const path = '/blog/dj-bodas-toledo';
const C = '#7C2D12';

export default function BlogDJBodaToledo() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Toledo: precio 2027, cigarrales y calor" h1="DJ para bodas en Toledo: cuánto cuesta y cómo montar en un cigarral"
      metaDesc="Cuánto cuesta un DJ para una boda en Toledo en 2027, qué pasa al subir el equipo al casco, cómo es un cigarral y a qué hora casarse en julio."
      entradilla="Los cigarrales miran a la ciudad desde enfrente. La música tiene que llegar a la pista y quedarse ahí."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Toledo' }]}
      foto={fotoCiudad('toledo')!} color={C}
      pieza={<CortaLaTarta articulo={path} />}
      indice={[{ id: 'pieza', label: 'Corta la tarta' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'tarta', label: 'Música para la tarta' }, { id: 'sitio', label: 'Cigarral, casco o finca' }, { id: 'calor', label: 'El calor de julio' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cómo sube el equipo al casco', como: 'Calles estrechas, cuestas y coches con permiso. Que llame al sitio y pregunte hasta dónde llega la furgoneta.' },
            { que: 'Hacia dónde apunta los altavoces', como: 'En un cigarral, al jardín y no al río. El valle se lleva el sonido a la otra orilla.' },
            { que: 'Qué pone mientras cenáis', como: 'Con cien personas hablando en un patio de piedra, menos volumen se oye mejor.' },
            { que: 'Si viene de Madrid', como: 'Está a una hora larga. Pregunta si el viaje va en el precio y a qué hora llega.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Toledo" href="/contratar-dj/toledo" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#3F4A1E', indice: [{ id: 'casco', label: 'Trabajar en el casco' }], contenido: <>
          <H2 id="casco">Trabajar en el casco</H2>
          <P>Un carro con ruedas grandes y altavoces que puedas llevar tú. En una cuesta empedrada, las ruedas pequeñas se clavan en la primera junta.</P>
          <P>Llega antes de comer. Por la tarde, entre turistas y calor, los últimos doscientos metros cuestan el doble.</P>
          <Invitacion color="#3F4A1E" titulo="Que te escriban las parejas de Toledo" texto="Tu tarifa, tus sesiones y si bajas desde Madrid." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Toledo?', a: respuestaPrecioBoda('toledo') },
        { q: '¿Qué es un cigarral?', a: 'Una finca con casa y huerta en las laderas del Tajo, enfrente de la ciudad. Muchos se alquilan para bodas. Tienen jardín, vistas y, casi siempre, una hora límite para la música de fuera.' },
        { q: '¿Hasta qué hora se puede poner música en un cigarral?', a: 'Lo marca cada finca con su licencia. Pedid la hora por escrito y preguntad si hay salón cerrado para seguir después.' },
        { q: '¿Cuánto dura la canción de la tarta?', a: 'Un minuto sobra. Una espada, un corte, una foto y a repartir. Elegid el trozo de la canción que mejor suena y que el DJ empiece ahí.' },
        { q: '¿Se puede celebrar una boda en Toledo en agosto?', a: 'Sí, pero de noche. La máxima media es de 34 grados. Ceremonia a partir de las ocho y agua fría desde que llega el primer invitado.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-albacete">cómo se hace en Albacete</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Toledo</H2>
      <PreciosBodaCiudad ciudad="toledo" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Toledo con el precio publicado. <S>Si hay que subir a pie los últimos metros, dilo al pedir precio.</S></P>
      </PreciosBodaCiudad>
      <H2 id="tarta">Música para la tarta</H2>
      <P>En la ciudad todavía hay talleres que <A href={ESPADAS}>hacen espadas a mano</A>, y muchas parejas cortan la tarta con una. Son treinta segundos muy grabados, así que merece la pena prepararlos.</P>
      <Lista color={C} filas={[
        { que: 'Quién da la señal', como: 'El maître sale con la tarta y el DJ tiene que verlo. Un gesto pactado vale más que un grito.' },
        { que: 'Cuándo entra la canción', como: 'Cuando la espada toca la tarta, no cuando os levantáis. Hasta ahí, la música de la cena bajita.' },
        { que: 'Luces', como: 'Que no se apague todo. Con la sala a oscuras, los móviles graban una mancha.' },
        { que: 'Después', como: 'La siguiente canción ya es de baile. Es el mejor momento para levantar a la gente, porque media sala está de pie.' },
      ]} />
      <H2 id="sitio">Cigarral, casco o finca</H2>
      <Lista color={C} filas={[
        { que: 'Un cigarral', como: 'Jardín, piedra y la ciudad iluminada enfrente. Pregunta por el límite de ruido y por dónde se entra a descargar.' },
        { que: 'Patios y palacios del casco', como: 'Pequeños y preciosos. Hay vecinos pared con pared: fiesta corta o salón cerrado.' },
        { que: 'Fincas hacia La Sagra', como: 'Llano, sitio para aparcar y Madrid cerca. Es donde se baila hasta más tarde.' },
        { que: 'Montes de Toledo', como: 'Dehesa, ciervos y poca cobertura. El DJ, con la música guardada.' },
      ]} />
      <FotoGrande foto={foto('djtol-2', 'El Tajo a su paso por Toledo, con la muralla y el puente de San Martín', '50% 55%')} pie="El puente de San Martín. Lo que suena en una ladera se oye en la otra." />
      <H2 id="calor">El calor de julio</H2>
      <P>Julio llega a 34,6 grados de máxima media y no baja de 18,9 de noche, según <A href={CLIMA}>AEMET</A>. A las siete de la tarde la piedra todavía quema.</P>
      <P>Ceremonia a las ocho y media, cena tarde y un ventilador apuntando a la pista. El ordenador del DJ también necesita sombra: con el sol encima se apaga solo.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Junio y septiembre son los meses buenos: 30,5 y 29 grados, y menos de 3 días de lluvia cada uno. Octubre baja a 22 de día y 10 de noche, con casi 7 días de lluvia.</P>
      <P>El Corpus llena la ciudad, con las calles del centro cortadas por la procesión. Si vuestra fecha cae cerca, mirad por dónde entran los coches y reservad los hoteles pronto.</P>
    </GuiaRevista>
  );
}
