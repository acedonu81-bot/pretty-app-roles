import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { PARK_GUELL } from '@/data/preciosFotografo';

const path = '/blog/fotografo-boda-barcelona';
const C = '#BE123C';

export default function BlogFotografoBodaBarcelona() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Barcelona" slug="barcelona" publicada="2026-06-02" color={C}
      titulo="Fotógrafo para bodas en Barcelona: precio y guía 2027" h1="Fotógrafo para bodas en Barcelona: precio y dónde se puede hacer fotos"
      metaDesc="Precio medio de un fotógrafo de boda en Barcelona con su fuente, por qué no podrás posar en el Park Güell y qué sitios funcionan a cada hora."
      entradilla="Aquí el sol sale por el mar y se esconde por Collserola. La foto de la playa al atardecer existe, pero mirando al revés."
      foto={COMMONS.barcelonaArco('El Arc de Triomf de Barcelona entre palmeras', '50% 45%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Barcelona', lat: 41.39, lon: 2.17 }} color="#881337" foto={COMMONS.sitges('La iglesia de Sitges sobre la muralla, junto al mar', '50% 40%')}
        titulo="Antes de que se vaya por detrás" intro="La sierra tapa el sol un poco antes de la hora oficial. Quítale unos minutos a lo que veas aquí." escapada="al paseo" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'sitios', label: 'Dónde sí y dónde no' }, { id: 'madrugar', label: 'El truco de madrugar' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Cómo comparar dos precios' }], titulo: 'Compara con las horas delante', texto: 'Mira reportajes y tarifas, y pregunta lo que te falte por el chat.', contenido: <>
        <H2 id="elegir">Cómo comparar dos precios</H2>
        <P>En Barcelona hay tarifas para todo, y dos presupuestos con el mismo número pueden no parecerse en nada. Pon estas cuatro cosas en una línea y compara eso:</P>
        <Lista color={C} filas={[
          { que: 'Horas', como: 'De qué hora a qué hora. «Boda completa» puede acabar en la tarta.' },
          { que: 'Personas', como: 'Uno o dos. Y si el que te ha atendido es el que va.' },
          { que: 'Fotos', como: 'Cuántas editadas, en qué tamaño y si puedes imprimirlas donde quieras.' },
          { que: 'IVA', como: 'Si está dentro del precio. En una boda, esa diferencia paga el fotomatón.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Un enlace con tu trabajo y tu tarifa', texto: 'Para que te encuentre la pareja que busca tu estilo.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Hay mucha oferta y mucha se parece. Escoge: bodas en catalán y en masía, bodas pequeñas en el registro, parejas extranjeras en Sitges. Con un tipo claro en la primera foto, el que lo busca se para.</P>
        <P>Y ten sitios de repuesto. Medio Eixample pide lo mismo que tú el mismo sábado.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Barcelona?', a: 'Es de las provincias más caras de España. La media y el rango que publicó boda.es en octubre de 2026 están en el artículo.' },
        { q: '¿Se pueden hacer fotos de boda en el Park Güell?', a: 'No en una sesión organizada: el parque solo autoriza peticiones científicas o de formación sobre el patrimonio. Lo dice en su web.' },
        { q: '¿Dónde hacer fotos de boda en Barcelona sin gente?', a: 'En casi cualquier sitio, a las siete de la mañana. De día, prueba los jardines de Montjuïc, que son grandes y tienen sombra. Pregunta antes al Ayuntamiento si vais con equipo.' },
        { q: '¿Con cuánta antelación se reserva?', a: 'En cuanto tengas fecha y sitio, sobre todo si es un sábado entre mayo y octubre. Para un viernes o para invierno hay más margen.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué estilo de fotógrafo te pega</A> o con <A href="/blog/fotografo-comunion-barcelona">las comuniones en Barcelona</A>.</>}
    >
      <P>Media ciudad es escenario y la otra media está en obras. <S>El fotógrafo bueno en Barcelona es el que sabe adónde no llevarte</S>.</P>
      <H2 id="sitios">Dónde sí y dónde no</H2>
      <Lista color={C} filas={[
        { que: 'Park Güell', como: <>No. <A href={PARK_GUELL}>Solo autorizan</A> peticiones científicas o de formación sobre el patrimonio. Si un blog te lo recomienda, es viejo. El nuestro también lo hacía.</> },
        { que: 'Gótico', como: 'Piedra, arcos y sombra todo el día. Pasadas las once, también excursiones con paraguas.' },
        { que: 'Arc de Triomf', como: 'Palmeras y mucho espacio. Con el sol bajo el ladrillo se pone naranja.' },
        { que: 'Sitges', como: 'Si os casáis hacia el sur, tenéis la iglesia sobre el mar y un paseo entero. Fuera de temporada, vacío.' },
        { que: 'Una masía', como: 'Viñas, piedra y nadie mirando. Si ya estáis allí, no volváis a la ciudad por una foto.' },
      ]} />
      <FotoGrande foto={COMMONS.barcelonaTarde('Cielo naranja y morado sobre el Moll de la Fusta')} pie="El cielo de otoño en el Moll de la Fusta, con el sol ya escondido." />
      <H2 id="madrugar">El truco de madrugar</H2>
      <P>En la Barceloneta el sol sale del agua. A esa hora solo hay gente corriendo y algún perro. Hay parejas que se ponen el traje otra vez a los dos días, hacen esas fotos en cuarenta minutos y se van a desayunar vestidos de novios.</P>
      <P>No le quitas ni un minuto a la fiesta. Y si el vestido acaba con arena, ya da igual.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Barcelona</H2>
      <Precio ciudad="Barcelona" provincia="Barcelona" color={C} extras={[
        { id: 'preboda', como: 'O postboda, que es la del amanecer. Pregunta por las dos.' },
        { id: 'segundo', como: 'Con cien invitados o más, compensa.' },
        { id: 'album', como: 'Se puede dejar para más adelante. Pide que te guarden el precio.' },
      ]} />
    </ArticuloFotografo>
  );
}
