import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { MEZQUITA } from '@/data/preciosFotografo';

const path = '/blog/fotografo-boda-cordoba';
const C = '#1D4ED8';

export default function BlogFotografoBodaCordoba() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Córdoba" slug="cordoba" publicada="2026-06-08" color={C}
      titulo="Fotógrafo para bodas en Córdoba: precio y guía 2027" h1="Fotógrafo para bodas en Córdoba: precio, patios y Mezquita"
      metaDesc="Cuánto cuesta un fotógrafo de boda en Córdoba, cómo hacer fotos en un patio, qué pide la Mezquita-Catedral y por qué mayo es un mes complicado."
      entradilla="El patio que os gusta es la casa de alguien. Se llama al timbre y se pregunta."
      foto={COMMONS.cordobaPatio('Patio cordobés con macetas azules llenas de flores en la pared blanca', '60% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Córdoba', lat: 37.88, lon: -4.78 }} color="#1E3A8A" foto={COMMONS.cordobaFlores('Gitanillas rojas y rosas de un patio contra el cielo', '50% 60%')} mes={4}
        titulo="El sol también entra en los patios" intro="Un patio es un pozo de luz: a mediodía entra a plomo y por la tarde queda todo en sombra suave. Mira a qué hora saldríais." escapada="a un patio" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'patios', label: 'Fotos en un patio' }, { id: 'mezquita', label: 'La Mezquita y el centro' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué preguntarle' }], titulo: 'Escríbele antes de cerrar mayo', texto: 'Compara reportajes y tarifas y habla con quien te guste.', contenido: <>
        <H2 id="elegir">Qué preguntarle</H2>
        <Lista color={C} filas={[
          { que: 'Qué patio', como: 'Si ya conoce a algún dueño que deje pasar. Los que trabajan aquí suelen tener dos o tres sitios hablados.' },
          { que: 'Si llueve', como: 'En abril cae agua. Que te diga adónde iríais, con nombre y apellidos.' },
          { que: 'Cuándo entrega', como: 'Una fecha, no «en unas semanas». Y cuántas fotos editadas te llevas.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Que te encuentre quien se casa en Córdoba', texto: 'Tus reportajes, tu tarifa y tu zona en un solo enlace.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Lleva fotos impresas a los dueños de los patios. Les has pedido un favor y casi nadie vuelve. El año que viene te abren la puerta a ti.</P>
        <P>Si te piden la Mezquita, no digas que sí sin más. Cuenta que hay solicitud, que hay tarifa y que la última palabra es del Cabildo. Quedas mejor avisando en febrero que explicándolo en mayo.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Córdoba?', a: 'No hemos encontrado una media publicada solo para Córdoba, así que en el artículo damos la española con su fuente. Los extras más pedidos son la sesión de preboda y el álbum.' },
        { q: '¿Se pueden hacer fotos de boda en la Mezquita?', a: `Hay que pedirlo al Cabildo con un mes. Sus condiciones hablan de producciones fotográficas, a ${MEZQUITA.precio} por hora o fracción y cámara, y piden que las fotos se centren en el monumento. No mencionan las bodas, así que pregunta antes de contar con ello.` },
        { q: '¿Cuándo son los patios de Córdoba?', a: 'La fiesta se celebra en mayo. Los patios que participan abren al público esos días y hay colas, así que es mal momento para una sesión tranquila. El resto del año muchos dueños dejan pasar si se lo pides.' },
        { q: '¿Es buena idea casarse en verano en Córdoba?', a: 'Por las fotos, solo si es tarde. En julio el sol se pone sobre las nueve y media largas y hasta entonces hace mucho calor. Mejor ceremonia a última hora y fotos de pareja al final.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">cuánto cuesta un fotógrafo de boda</A> o mira <A href="/blog/fotografo-boda-sevilla">lo que cambia en Sevilla</A>.</>}
    >
      <P>Cal blanca, macetas azules, geranios. Las fotos de boda en Córdoba salen solas, siempre que alguien haya hecho una cosa antes: <S>pedir permiso</S>.</P>
      <H2 id="patios">Fotos en un patio</H2>
      <P>La mayoría son viviendas. Dentro hay gente comiendo, durmiendo la siesta y regando. Los hay de tres clases:</P>
      <Lista color={C} filas={[
        { que: 'Los del concurso', como: 'Abren en mayo, con cola en la puerta. Para verlos, perfecto. Para posar, casi imposible.' },
        { que: 'Los de una casa', como: 'Se pregunta otro día, sin traje, y se deja claro cuántos vais a ser y cuánto rato. Llevad algo para darles las gracias.' },
        { que: 'El de tu hotel', como: 'Muchos hoteles y restaurantes del centro tienen el suyo. Si os vestís o cenáis allí, ya lo tenéis resuelto.' },
      ]} />
      <P>La pared blanca hace de reflector gigante. Con el patio en sombra no hace falta ni un flash.</P>
      <H2 id="mezquita">La Mezquita y el centro</H2>
      <P>Para fotografiar dentro hay que pedirlo con un mes. <A href={MEZQUITA.url}>Las condiciones del Cabildo</A> ponen {MEZQUITA.precio} por hora o fracción y cámara para las producciones fotográficas, y no dicen nada de bodas. No lo deis por hecho hasta tener la respuesta.</P>
      <FotoGrande foto={COMMONS.cordobaCalleja('La calleja de las Flores, estrecha y con macetas azules, y la torre de la Mezquita al fondo')} pie="La calleja de las Flores. A media mañana hay fila para la foto." />
      <P>La calleja de las Flores enmarca la torre al fondo, y por eso está llena. Id pronto. El puente romano, al revés: a última hora, con la ciudad iluminándose detrás.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Córdoba</H2>
      <Precio ciudad="Córdoba" color={C} extras={[
        { id: 'preboda', como: 'Una mañana de marzo o abril en la Judería, sin prisa y sin calor.' },
        { id: 'album', como: 'Pide verlo y tocarlo antes de pagarlo.' },
        { id: 'video', como: 'Pregunta si son la misma empresa o dos que se conocen ese día.' },
      ]} />
    </ArticuloFotografo>
  );
}
