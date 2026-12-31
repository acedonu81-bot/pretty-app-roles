import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import SombraComunion from '@/components/blog-fotografos/SombraComunion';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, Cifra, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { foto } from '@/components/blog-guia/fotos';
import { COMUNION_FOTO, PARK_GUELL } from '@/data/preciosFotografo';

const path = '/blog/fotografo-comunion-barcelona';
const C = '#BE185D';
const { cronoshare, bankinter } = COMUNION_FOTO;

export default function BlogFotografoComunionBarcelona() {
  return (
    <ArticuloFotografo
      comunion path={path} ciudad="Barcelona" slug="barcelona" publicada="2026-06-08" color={C}
      titulo="Fotógrafo de comunión en Barcelona: precio y guía 2027" h1="Fotógrafo de comunión en Barcelona: precio de una sesión y dónde hacerla"
      metaDesc="Cuánto cuesta un fotógrafo de comunión en Barcelona con su fuente, estudio o calle, qué sitios funcionan con niños y qué preguntar antes de reservar."
      entradilla="En estudio dura veinte minutos. En la calle, lo que tarde en ver una paloma."
      foto={COMMONS.sitges('La iglesia de Sitges sobre la muralla, con palmeras', '50% 45%')}
      pieza={<SombraComunion articulo={path} sitio={{ nombre: 'Barcelona', lat: 41.39, lon: 2.17 }} color="#831843" foto={COMMONS.barcelonaArco('El Arc de Triomf de Barcelona con gente paseando', '50% 45%')}
        titulo="Cuando salís de misa, el sol está arriba" intro="La misa acaba a la hora en que peor luz hay de todo el día. Mueve la hora y mira cuánto mide la sombra del niño." sombra="debajo de los plátanos del paseo" />}
      indice={[{ id: 'pieza', label: 'El sol a la salida' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'estudio', label: 'Estudio o calle' }, { id: 'sitios', label: 'Dónde ir con un niño' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Antes de decir que sí' }], titulo: 'Compara lo que se lleva cada sesión', texto: 'Mira las fotos y las tarifas y pregunta por tu fecha.', contenido: <>
        <H2 id="elegir">Antes de decir que sí</H2>
        <Lista color={C} filas={[
          { que: 'Minutos', como: 'Veinte y una hora no son lo mismo, aunque las dos se llamen «sesión de comunión».' },
          { que: 'Archivos', como: 'Si te dan las fotos en grande o solo el álbum. Hay sitios donde cada archivo se cobra aparte.' },
          { que: 'Cambios', como: 'Si el niño amanece con fiebre, qué pasa con la señal.' },
          { que: 'Permiso', como: 'Quién decide si esas fotos salen en su Instagram. Tú, y por escrito.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Que te encuentren las familias', texto: 'Tus sesiones con niños, lo que incluyen y cuánto valen.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Haz dos precios y ya: sesión corta en estudio y sesión larga en exterior. Con cinco paquetes los padres se bloquean y no contestan.</P>
        <P>Enseña niños que se ríen. Casi todos los escaparates tienen niños serios mirando al cielo, y los padres buscan reconocer al suyo.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de comunión en Barcelona?', a: `Según Cronoshare, desde ${cronoshare.barcelona20} por una sesión de veinte minutos. En toda España el rango va de ${cronoshare.espana}.` },
        { q: '¿Se pueden hacer las fotos en el Park Güell?', a: 'No como sesión organizada. El parque solo autoriza peticiones científicas o de formación sobre el patrimonio.' },
        { q: '¿Cuándo hago la sesión para tener recordatorios?', a: 'Entre mes y medio y dos meses antes. Hay que elegir la foto, retocarla, imprimir y repartir.' },
        { q: '¿Estudio o exterior?', a: 'Estudio si tiene prisa, vergüenza o llueve. Exterior si no para quieto: corriendo se le olvida la cámara.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-para-comunion-precio">qué incluye un fotógrafo de comunión</A> o con <A href="/blog/fotografo-comunion-madrid">si hacerlo antes o ese día</A>.</>}
    >
      <P>Vas a ver sesiones de todos los precios, y las fotos de muestra son siempre preciosas. <S>Mira los minutos</S>: es lo que separa una sesión de otra.</P>
      <H2 id="precio">Cuánto cuesta en Barcelona</H2>
      <Cifra n={`Desde ${cronoshare.barcelona20}`} color={C}>por una sesión de veinte minutos, según <A href={cronoshare.url}>{cronoshare.nombre}</A>. En toda España da de {cronoshare.espana}, y <A href={bankinter.url}>{bankinter.nombre}</A> calcula unos {bankinter.media} de media.</Cifra>
      <P>Si además quieres misa y banquete, ya no es una sesión: son horas, y se parece más a una boda pequeña. Pide ese precio aparte.</P>
      <H2 id="estudio">Estudio o calle</H2>
      <Lista color={C} filas={[
        { que: 'Estudio', como: 'Rápido, sin lluvia y sin gente. El fondo es liso, así que manda la cara. Pide que no lo pongan a rezar si no reza nunca.' },
        { que: 'Calle', como: 'Se mueve, se ríe y sale él. Necesitas una hora buena y un plan por si llueve.' },
        { que: 'En casa', como: 'Junto a una ventana, con su cama y su desorden. Casi nadie lo pide, y es la que más emociona cuando ya son mayores.' },
      ]} />
      <FotoGrande foto={foto('comunion-1', 'Una niña y un niño vestidos de fiesta, de la mano y de espaldas', '50% 30%')} pie="De espaldas, de la mano, sin mirar a nadie. No hace falta más." />
      <H2 id="sitios">Dónde ir con un niño</H2>
      <P>El parque de la Ciutadella tiene sombra, espacio y un estanque. El Arc de Triomf está al lado, con globos y músicos que lo entretienen. En los jardines de Montjuïc hay menos gente y se puede correr.</P>
      <P>El <A href={PARK_GUELL}>Park Güell no autoriza sesiones</A> de este tipo. Y la playa, sin zapatos y a última hora: vuelve con arena, pero vuelve contento.</P>
    </ArticuloFotografo>
  );
}
