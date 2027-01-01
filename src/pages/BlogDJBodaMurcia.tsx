import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LanzaElRamo from '@/components/blog-guia/LanzaElRamo';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=7178I&k=mur';

const path = '/blog/dj-bodas-murcia';
const C = '#9D174D';

export default function BlogDJBodaMurcia() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Murcia: precio 2027 y el momento del ramo" h1="DJ para bodas en Murcia: cuánto cuesta y cómo se clava un momento"
      metaDesc="Cuánto cuesta un DJ para una boda en Murcia en 2027, cómo se cuadra la música con el ramo o la entrada y a qué hora se puede estar fuera en julio."
      entradilla="El ramo, la entrada, la tarta. Todo queda mejor si cae con la música. Prueba a clavarlo."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Murcia' }]}
      foto={fotoCiudad('murcia')!} color={C}
      pieza={<LanzaElRamo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Lanza el ramo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'momentos', label: 'Cuadrar los momentos' }, { id: 'calor', label: 'A qué hora, con 34 grados' }, { id: 'sitio', label: 'Huerta, costa o ciudad' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Quién da la señal', como: 'Alguien tiene que levantar la mano. Que sea el DJ o el fotógrafo, pero uno solo.' },
            { que: 'Si corta las canciones', como: 'Para la entrada no necesitas cuatro minutos. Necesitas que lo bueno llegue cuando se abre la puerta.' },
            { que: 'Cómo protege el equipo del sol', como: 'Un ordenador a pleno sol en julio se apaga. Sombra propia, no la de un árbol.' },
            { que: 'Hasta dónde va', como: 'Del centro a Águilas o a La Manga hay una hora. Pregunta si el viaje va incluido.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#166534', indice: [{ id: 'cuenta', label: 'La cuenta atrás' }], contenido: <>
          <H2 id="cuenta">La cuenta atrás</H2>
          <P>Prepara una subida de ocho segundos y otra de dieciséis para cada momento. Si la novia tarda en colocarse, repites la larga. Si ya está lista, tiras de la corta.</P>
          <P>Da la señal un segundo antes del golpe, no en el golpe. Lo que hace una persona siempre llega tarde: el ramo cae, la puerta pesa, el cañón de confeti tiene retardo.</P>
          <Invitacion color="#166534" titulo="Que te escriban las parejas de Murcia" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Murcia?', a: respuestaPrecioBoda('murcia') },
        { q: '¿Qué música se pone para lanzar el ramo?', a: 'Una que tenga una subida clara y un golpe que todo el mundo reconozca. Importa menos la canción que empezar en el segundo correcto: pásale al DJ el minuto exacto.' },
        { q: '¿A qué hora conviene casarse en verano?', a: 'Con máximas medias de 34 grados en julio y agosto, la ceremonia al aire libre pide las ocho de la tarde. El cóctel sale ya con sombra y la cena, con fresco.' },
        { q: '¿Cuántas horas de DJ se contratan?', a: 'Seis de fiesta es lo normal. Con ceremonia y cóctel serán nueve o diez. Es más barato cerrarlo junto que pedir horas sueltas esa noche.' },
        { q: '¿Qué fechas se llenan antes?', a: 'Los sábados de mayo, junio, septiembre y octubre. En primavera, evita la semana de las Fiestas: con el Bando de la Huerta la ciudad se llena y cuesta encontrar hotel.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Murcia</H2>
      <PreciosBodaCiudad ciudad="murcia" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Murcia con el precio publicado. <S>Compara siempre con las mismas horas y con el mismo equipo.</S></P>
      </PreciosBodaCiudad>
      <H2 id="momentos">Cuadrar los momentos</H2>
      <Lista color={C} filas={[
        { que: 'La entrada al banquete', como: 'El golpe, cuando se abre la puerta, no cuando os ven en el pasillo. Alguien mira y avisa.' },
        { que: 'La tarta', como: 'Corta y alegre. Las bengalas duran menos de un minuto y la música tiene que acabar con ellas.' },
        { que: 'El ramo', como: 'Quien lanza cuenta hasta tres y suelta en el dos. Las que esperan ya están mirando arriba.' },
        { que: 'El primer baile', como: 'Dos minutos y medio. Después, una segunda canción que meta a todo el mundo en la pista.' },
      ]} />
      <FotoGrande foto={foto('djmur-2', 'Unos recién casados bailan de noche rodeados de invitados, bajo hileras de bombillas', '50% 65%')} pie="Invitados en círculo y cerca. Si la pista es muy grande, acercad las mesas." />
      <H2 id="calor">A qué hora, con 34 grados</H2>
      <P>La máxima media de Murcia es de 34 grados en julio y 34,2 en agosto, según <A href={CLIMA}>AEMET</A>. En mayo y en octubre se queda entre 25 y 27. En julio llueve menos de un día: el enemigo es el sol.</P>
      <P>Septiembre engaña. Baja el calor, pero llueve 3 días de media y cuando cae, cae de golpe. Tened una sala o una carpa apalabrada.</P>
      <H2 id="sitio">Huerta, costa o ciudad</H2>
      <Lista color={C} filas={[
        { que: 'Una finca en la huerta', como: 'Limoneros, acequia y mosquitos. Espacio para todo y vecinos lejos, pero comprueba cuánta luz hay contratada.' },
        { que: 'El Mar Menor o Cartagena', como: 'Brisa por la tarde y humedad de noche. El equipo, sobre tarima y con funda.' },
        { que: 'La ciudad', como: 'El Casino, hoteles y salones. Carga y descarga con horario y limitador de volumen casi siempre.' },
      ]} />
    </GuiaRevista>
  );
}
