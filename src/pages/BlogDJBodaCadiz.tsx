import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SubeLaMarea from '@/components/blog-guia/SubeLaMarea';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=5973&k=and';
const MAREAS = 'https://es.windfinder.com/tide/cadiz_boya';
const COSTAS = 'https://www.consumer.es/economia-domestica/sociedad-consumo/bodas-en-la-playa.html';

const path = '/blog/dj-bodas-cadiz';
const C = '#0E4F6E';

export default function BlogDJBodaCadiz() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Cádiz: precio 2027, playa, marea y levante" h1="DJ para bodas en Cádiz: cuánto cuesta y dónde poner la mesa"
      metaDesc="Cuánto cuesta un DJ para una boda en Cádiz en 2027, qué permiso pide la playa, cuánto sube la marea y qué hacer si entra el levante."
      entradilla="La marea sube tres metros en seis horas. Coloca el arco y los altavoces donde no los moje."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Cádiz' }]}
      foto={fotoCiudad('cadiz')!} color={C}
      pieza={<SubeLaMarea articulo={path} />}
      indice={[{ id: 'pieza', label: 'Sube la marea' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'playa', label: 'Casarse en la playa' }, { id: 'viento', label: 'Levante y poniente' }, { id: 'sitio', label: 'Bahía, Jerez o Vejer' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Qué hace con levante', como: 'Peso en los trípodes, nada colgado y la mesa a resguardo. Si dice que nunca le ha tocado, no ha trabajado en Tarifa.' },
            { que: 'De dónde saca la luz en la playa', como: 'Batería para la ceremonia y corriente del chiringuito para el baile. Que lo mire antes, no ese día.' },
            { que: 'Cómo lleva el equipo por la arena', como: 'Un altavoz grande pesa más de veinte kilos. Pregunta a qué distancia se aparca.' },
            { que: 'Si sabe de compás', como: 'Aquí siempre hay un primo que canta. Que tenga un micro listo y sepa bajar la música a tiempo.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Cádiz" href="/contratar-dj/cadiz" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'arena', label: 'Montar con arena y viento' }], contenido: <>
          <H2 id="arena">Montar con arena y viento</H2>
          <P>La arena entra en los platos, en los deslizadores y en los conectores. Lleva una funda para cada cosa y una brocha blanda. Al acabar, se limpia antes de cerrar la maleta.</P>
          <P>Mira la tabla de mareas del día de la boda cuando firmes, no la víspera. Y pide a la pareja la hora exacta de la ceremonia, que es la que decide.</P>
          <Invitacion color="#9A3412" titulo="Que te escriban las parejas de Cádiz" texto="Tu tarifa, tus sesiones y si llevas equipo para playa." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Cádiz?', a: respuestaPrecioBoda('cadiz') },
        { q: '¿Hace falta permiso para casarse en la playa?', a: 'Sí, si montáis sillas, arco o sonido. Se pide con meses, y el ayuntamiento os dice por dónde empezar. Muchas parejas hacen la ceremonia en la arena y la fiesta en un local.' },
        { q: '¿Se puede bailar en la playa hasta tarde?', a: 'Depende del permiso y del pueblo. Lo habitual es acabar la música de la arena pronto y seguir en un sitio con licencia.' },
        { q: '¿Y si ese día sopla levante?', a: 'Ceremonia corta y en un sitio resguardado, pelo recogido y sin velo largo. Tened un patio o un salón hablado desde el principio.' },
        { q: '¿Cuánto sube la marea en Cádiz?', a: 'Algo más de tres metros entre la bajamar y la pleamar en los días de más diferencia. En una playa llana, eso son muchos metros de arena menos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-malaga">cómo se hace en Málaga</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Cádiz</H2>
      <PreciosBodaCiudad ciudad="cadiz" grande>
        <P>Son tarifas de DJs de Andalucía. <S>Para la playa, pregunta aparte por el altavoz con batería: es otro equipo.</S></P>
      </PreciosBodaCiudad>
      <H2 id="playa">Casarse en la playa</H2>
      <P>La playa es de todos, y por eso <A href={COSTAS}>hay que pedir autorización</A> para ocuparla con sillas, un arco o altavoces. Empezad por el ayuntamiento y con varios meses.</P>
      <Lista color={C} filas={[
        { que: 'Elegid la hora por la marea', como: <>En la boya de Cádiz la pleamar pasa de <A href={MAREAS}>los tres metros</A>. Buscad un día en que esté bajando a la hora del sí.</> },
        { que: 'Pocas sillas', como: 'Solo para los mayores. El resto, de pie: diez minutos se aguantan.' },
        { que: 'Un altavoz con batería', como: 'Y dos micros con espuma. El mar hace más ruido del que recordáis.' },
        { que: 'Un suelo para el arco', como: 'La arena mojada se lo traga. Estacas largas o bolsas de peso.' },
      ]} />
      <FotoGrande foto={foto('djcad-2', 'Olas rompiendo en la playa de La Caleta con barcas y el castillo al fondo', '50% 55%')} pie="La Caleta con la marea subiendo. Donde ahora hay olas, por la mañana había toallas." />
      <H2 id="viento">Levante y poniente</H2>
      <P>El poniente viene del mar y refresca. El levante viene de tierra, es seco y puede durar días. En Tarifa y en Vejer manda él y no el calendario.</P>
      <Lista color={C} filas={[
        { que: 'La mesa del DJ, a resguardo', como: 'Detrás de un muro o de una barra. De frente al viento no hay sonido que aguante.' },
        { que: 'Velas, no', como: 'Ni con vaso. Luces pequeñas a pilas, que no se apagan en la foto.' },
        { que: 'Papeles sujetos', como: 'Los votos en cartulina y no en folio. El plano de las mesas, clavado.' },
        { que: 'Decididlo por la mañana', como: 'A las once ya se sabe cómo viene el día. Una persona decide y avisa a todos.' },
      ]} />
      <H2 id="sitio">Bahía, Jerez o Vejer</H2>
      <Lista color={C} filas={[
        { que: 'Cádiz y la bahía', como: 'Poco sitio para aparcar y calles estrechas. El equipo, compacto y descargado por la mañana.' },
        { que: 'Jerez', como: 'Bodegas altas y frescas, muy bonitas y con mucho eco. Altavoces bajos y repartidos.' },
        { que: 'Vejer y Conil', como: 'Patios y cortijos blancos. Arriba sopla; en los patios, no tanto.' },
        { que: 'Tarifa y Bolonia', como: 'La más salvaje. Todo sujeto, y los invitados con chaqueta hasta en julio.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>En Cádiz ciudad la máxima media de agosto es de 27,9 grados y la mínima de 22, según <A href={CLIMA}>AEMET</A>. En Jerez, a media hora, agosto sube a 33,5. Para una boda de tarde se nota mucho.</P>
      <P>De junio a agosto casi no llueve. Septiembre tiene 26,3 grados, 2,5 días de lluvia y menos coches camino de la playa.</P>
    </GuiaRevista>
  );
}
