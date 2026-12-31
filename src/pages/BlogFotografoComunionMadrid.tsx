import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import SombraComunion from '@/components/blog-fotografos/SombraComunion';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, Cifra, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { foto } from '@/components/blog-guia/fotos';
import { COMUNION_FOTO } from '@/data/preciosFotografo';

const path = '/blog/fotografo-comunion-madrid';
const C = '#0F766E';
const { cronoshare, bankinter } = COMUNION_FOTO;

export default function BlogFotografoComunionMadrid() {
  return (
    <ArticuloFotografo
      comunion path={path} ciudad="Madrid" slug="madrid" publicada="2026-05-28" color={C}
      titulo="Fotógrafo de comunión en Madrid: precio y guía 2027" h1="Fotógrafo de comunión en Madrid: precio y si hacerlo antes o ese día"
      metaDesc="Cuánto cuesta un fotógrafo de comunión en Madrid con su fuente, por qué conviene hacer la sesión otro día y a qué hora no poner al niño al sol."
      entradilla="Tiene nueve años, un traje que pica y a sus primos esperando. Te va a dar diez minutos buenos. Gástalos bien."
      foto={foto('comunion-1', 'Una niña y un niño vestidos de fiesta, de la mano y de espaldas', '50% 60%')}
      pieza={<SombraComunion articulo={path} sitio={{ nombre: 'Madrid', lat: 40.42, lon: -3.7 }} color="#134E4A" foto={COMMONS.madridRetiro('El estanque del Retiro con barcas', '60% 45%')}
        titulo="Mírale la sombra" intro="Es el truco más viejo de los fotógrafos: si la sombra del niño es más corta que él, no es hora de fotos. Mueve la hora." sombra="debajo de un árbol o a un portal" />}
      indice={[{ id: 'pieza', label: 'Mírale la sombra' }, { id: 'cuando', label: 'Antes o ese día' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'nino', label: 'Que no lo odie' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué dejar claro' }], titulo: 'Dile si es la sesión, la misa o todo', texto: 'Mira tarifas y fotos de quien trabaja en Madrid y escríbele.', contenido: <>
        <H2 id="elegir">Qué dejar claro</H2>
        <Lista color={C} filas={[
          { que: 'La iglesia', como: 'Muchas parroquias ponen un fotógrafo para todos y no dejan entrar a otro. Pregunta allí antes de contratar a nadie.' },
          { que: 'Los hermanos', como: 'Si salen en la sesión o cuestan más.' },
          { que: 'Los recordatorios', como: 'Si los quieres con foto, la sesión tiene que ser semanas antes. Que te digan cuándo te da el archivo.' },
          { que: 'Internet', como: 'Si puede publicar las fotos del niño. Decidís vosotros, y por escrito.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Llena los sábados de abril', texto: 'Con tu tarifa de comuniones y tus fotos de niños a la vista.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Las comuniones caen casi todas en los mismos cuatro o cinco fines de semana. Ofrece las sesiones entre semana de marzo y abril, por la tarde, y haces cuatro donde ese sábado harías una.</P>
        <P>Pide permiso firmado a los padres para enseñar las fotos. Son menores, y no vale con que te digan que sí en la puerta.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de comunión en Madrid?', a: `Según Cronoshare, una sesión en Madrid cuesta entre ${cronoshare.madrid.replace('-', ' y ')}. Si quieres también la misa y el banquete, sube, porque son más horas.` },
        { q: '¿Cuándo hay que reservar?', a: 'En cuanto la parroquia te dé la fecha. Mayo se llena, y si además quieres recordatorios con foto necesitas la sesión hecha en marzo o abril.' },
        { q: '¿Se pueden hacer fotos dentro de la iglesia?', a: 'Depende de cada parroquia. Algunas solo dejan a un fotógrafo oficial. Pregunta en la primera reunión de padres.' },
        { q: '¿Cuánto dura una sesión de comunión?', a: 'Entre cuarenta minutos y una hora y media. A partir de ahí el niño se cansa y se le nota en la cara.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-para-comunion-precio">qué incluye un fotógrafo de comunión</A> o con <A href="/blog/fotografo-comunion-barcelona">los precios en Barcelona</A>.</>}
    >
      <P>El día de la comunión hay misa a las doce, vermú a la una y media y niños corriendo a las cuatro. <S>La foto del marco no cabe en ese día</S>. Por eso casi todos los fotógrafos te van a proponer otro.</P>
      <H2 id="cuando">Antes o ese día</H2>
      <Lista color={C} filas={[
        { que: 'Semanas antes', como: 'El traje limpio, el niño descansado y la luz que elijáis. Y llegáis a tiempo para los recordatorios. Es lo que hace más gente.' },
        { que: 'Ese mismo día', como: 'Sale la verdad: los abuelos, los nervios, la tarta. Para eso necesitas a alguien varias horas, y se paga.' },
        { que: 'Después', como: 'Más barato de agenda y sin miedo a la mancha. Ojo si ha dado el estirón: el pantalón ya no llega.' },
      ]} />
      <H2 id="precio">Cuánto cuesta en Madrid</H2>
      <Cifra n={cronoshare.madrid} color={C}>es lo que cuesta en Madrid una sesión de comunión, según <A href={cronoshare.url}>{cronoshare.nombre}</A>. En toda España da de {cronoshare.espana}. <A href={bankinter.url}>{bankinter.nombre}</A> calcula unos {bankinter.media} de media.</Cifra>
      <P>Mira qué hay dentro: cuántas fotos te dan retocadas, si llevan álbum, si te quedas los archivos y si los recordatorios están incluidos. Con eso se explican casi todas las diferencias.</P>
      <H2 id="nino">Que no lo odie</H2>
      <Lista color={C} filas={[
        { que: 'Merendado', como: 'Con hambre no hay foto. Algo que no manche.' },
        { que: 'Con algo suyo', como: 'El balón, la guitarra, el perro. Dentro de diez años os hará más gracia que el rosario en la mano.' },
        { que: 'Sin público', como: 'Un adulto. Si detrás del fotógrafo hay cinco diciendo «sonríe», no sonríe.' },
        { que: 'Cerca de casa', como: 'El parque de tu barrio le gusta más que el Retiro, y no hay que aparcar.' },
      ]} />
    </ArticuloFotografo>
  );
}
