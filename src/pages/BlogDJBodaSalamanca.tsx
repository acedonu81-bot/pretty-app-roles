import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaTunaSinEnchufe from '@/components/blog-guia/LaTunaSinEnchufe';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=2867&k=cle';

const path = '/blog/dj-bodas-salamanca';
const C = '#7F1D1D';

export default function BlogDJBodaSalamanca() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Salamanca: precio 2027 y qué hacer con la tuna" h1="DJ para bodas en Salamanca: cuánto cuesta y cómo dar paso a la tuna"
      metaDesc="Cuánto cuesta un DJ para una boda en Salamanca en 2027, cómo bajar la música cuando entra la tuna y qué cambia entre la ciudad, la sierra y una finca."
      entradilla="Veinte personas cantando sin micro contra un altavoz. Baja tú la música a tiempo."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Salamanca' }]}
      foto={fotoCiudad('salamanca')!} color={C}
      pieza={<LaTunaSinEnchufe articulo={path} />}
      indice={[{ id: 'pieza', label: 'La tuna no lleva enchufe' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'tuna', label: 'Cuándo entra la tuna' }, { id: 'sitio', label: 'Ciudad, finca o sierra' }, { id: 'frio', label: 'La noche refresca' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cómo recibe a la tuna', como: 'Bajando la música antes de que abran la puerta. Si dice «les pongo un micro», que lo pruebe antes con ellos.' },
            { que: 'Qué pone cuando se van', como: 'Algo que siga arriba. Después de «Clavelitos» no puede venir un tema de discoteca sin avisar.' },
            { que: 'Si conoce el centro', como: 'Hay calles sin coches. Que sepa por dónde entra la furgoneta y a qué hora.' },
            { que: 'Si tiene luz cálida', como: 'La piedra de Villamayor es dorada. Un foco azul la deja gris en todas las fotos.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Salamanca" href="/contratar-dj/salamanca" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'dejar', label: 'Dejarles sitio' }], contenido: <>
          <H2 id="dejar">Dejarles sitio</H2>
          <P>Pide el teléfono del que manda en la tuna y acuerda una canción de entrada y una de salida. Así sabes cuándo volver sin que nadie te haga gestos.</P>
          <P>Mientras tocan, no apagues el equipo: solo baja el canal. Si cantan en un salón grande, un micro de ambiente delante de las voces ayuda. Uno por cabeza es un lío.</P>
          <Invitacion color="#1E3A8A" titulo="Que te escriban las parejas de Salamanca" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Salamanca?', a: respuestaPrecioBoda('salamanca') },
        { q: '¿Cuánto rato se queda la tuna en una boda?', a: 'Tres o cuatro canciones, unos quince minutos. Más, y la gente vuelve a hablar. Es mejor que se vayan con los invitados pidiendo otra.' },
        { q: '¿Hay que ponerle micro a la tuna?', a: 'En un patio o un salón pequeño, no. Con más de cien personas en una sala grande, uno o dos micros delante del grupo. Se prueban antes, nunca delante de todos.' },
        { q: '¿Puede ser sorpresa?', a: 'Para la pareja, sí. Para el DJ y para la finca, nunca. Si no lo saben, entrarán cantando con la música puesta.' },
        { q: '¿Qué fechas hay que evitar?', a: 'Los fines de semana de graduaciones, en mayo y junio. La ciudad se llena de familias y cuesta encontrar hotel. También las ferias de septiembre.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-valladolid">cómo se hace en Valladolid</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Salamanca</H2>
      <PreciosBodaCiudad ciudad="salamanca" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Salamanca con el precio publicado. <S>La tuna se paga aparte y se habla con ella. Al DJ solo hay que decirle la hora.</S></P>
      </PreciosBodaCiudad>
      <H2 id="tuna">Cuándo entra la tuna</H2>
      <Lista color={C} filas={[
        { que: 'Al salir de la iglesia', como: 'Queda precioso en la calle, pero la gente está saludando y nadie escucha. Una canción y andando.' },
        { que: 'En el aperitivo', como: 'Van de corro en corro. No hay que parar nada, solo apagar la música del jardín.' },
        { que: 'Entre el postre y el baile', como: 'El mejor sitio. Están todos sentados, hay silencio y después la pista se abre sola.' },
        { que: 'A mitad del baile', como: 'Como en el vídeo de arriba. Funciona si el DJ baja poco a poco y vuelve con una que se cante.' },
      ]} />
      <FotoGrande foto={foto('djsal-2', 'La tuna con capas y cintas rodea a una pareja de novios en la Plaza Mayor de Salamanca', '50% 55%')} pie="En la Plaza Mayor, a una pareja de recién casados. Aquí pasa sin que lo encargues." />
      <H2 id="sitio">Ciudad, finca o sierra</H2>
      <Lista color={C} filas={[
        { que: 'El centro', como: 'Hoteles y salones en edificios antiguos. Techos altos, mucho eco y vecinos: graves bajos y ventanas cerradas a partir de las doce.' },
        { que: 'Fincas del Campo Charro', como: 'Espacio de sobra y nadie cerca. A cambio, generador o una línea de luz justa: pregunta cuánta potencia hay.' },
        { que: 'La Alberca y la sierra', como: 'Calles empedradas donde la furgoneta no entra. Equipo ligero y dos viajes a pie.' },
        { que: 'Ciudad Rodrigo', como: 'Una hora de viaje desde la capital. Que el presupuesto lleve la vuelta de madrugada o una noche de hotel.' },
      ]} />
      <H2 id="frio">La noche refresca</H2>
      <P>En julio la máxima media es de 30 grados y la mínima, de 12,9, según <A href={CLIMA}>AEMET</A>. Son diecisiete grados menos entre la ceremonia y el baile.</P>
      <P>Cenad fuera y bailad dentro. Y si la tuna entra a medianoche en el jardín, que sea de pie y cerca: con frío, los dedos en la guitarra van más lentos.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Julio y agosto son los más secos. En mayo llueve casi 8 días de media y en septiembre, 4. Septiembre, pasadas las ferias, es el mes en el que menos cosas salen mal.</P>
    </GuiaRevista>
  );
}
