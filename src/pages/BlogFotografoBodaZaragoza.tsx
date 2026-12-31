import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';

const path = '/blog/fotografo-boda-zaragoza';
const C = '#7E22CE';

export default function BlogFotografoBodaZaragoza() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Zaragoza" slug="zaragoza" publicada="2026-06-08" color={C}
      titulo="Fotógrafo para bodas en Zaragoza: precio y guía 2027" h1="Fotógrafo para bodas en Zaragoza: precio, el Pilar y el cierzo"
      metaDesc="Cuánto cuesta un fotógrafo de boda en Zaragoza, desde dónde sale mejor el Pilar al atardecer y qué hacer con el velo cuando sopla el cierzo."
      entradilla="Hay una invitada que no está en la lista y viene igual: se llama cierzo y se va a llevar el velo."
      foto={COMMONS.zaragozaTarde('El Pilar y el puente de Piedra recortados contra un cielo dorado', '40% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Zaragoza', lat: 41.65, lon: -0.88 }} color="#581C87" foto={COMMONS.zaragozaDia('La basílica del Pilar desde la otra orilla del Ebro', '50% 45%')} mes={8} hora={18 * 60}
        titulo="El Pilar, a contraluz" intro="Desde la otra orilla, río abajo, el sol se pone detrás de las torres. Hay que estar allí antes, no a la vez." escapada="a la otra orilla del Ebro" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'cierzo', label: 'El cierzo' }, { id: 'pilar', label: 'La foto del Pilar' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué preguntarle' }], titulo: 'Mira quién hace bodas en Zaragoza', texto: 'Con su tarifa y su trabajo delante. Le escribes tú, sin nadie en medio.', contenido: <>
        <H2 id="elegir">Qué preguntarle</H2>
        <Lista color={C} filas={[
          { que: 'Si sopla', como: 'Adónde va con aire fuerte. La respuesta buena tiene el nombre de una calle.' },
          { que: 'La comida', como: 'En Aragón las sobremesas son largas. Pregunta hasta qué hora está y cuánto cuesta alargarlo.' },
          { que: 'El pueblo', como: 'Si la boda es en Cariñena, en Calatayud o en Tarazona, si el viaje está incluido y si vuelve esa noche.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Tu perfil para Zaragoza y sus pueblos', texto: 'Pon hasta dónde vas y cuánto cobras. Lo demás lo cuentan tus fotos.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Lleva horquillas y una mano libre para el velo. Y enseña una foto con cierzo que haya salido bien: es la prueba de que sabes trabajar aquí.</P>
        <P>En invierno, con la niebla del Ebro, tienes la ciudad para ti y a poca gente ofreciendo esa foto. Haz una sesión de muestra y cuélgala.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Zaragoza?', a: 'No hay una media publicada solo para Zaragoza que hayamos podido comprobar. En el artículo damos la española y lo que se paga por unas diez horas, con su fuente.' },
        { q: '¿Desde dónde se hace la foto del Pilar?', a: 'Desde el puente de Piedra o desde la orilla de enfrente, en el Arrabal. En la plaza no os cabe entero y además está llena.' },
        { q: '¿Se pueden hacer fotos de boda en la Aljafería?', a: 'Es un monumento y también la sede de las Cortes de Aragón. Hay que preguntar antes y no hemos encontrado una tarifa pública para sesiones de boda.' },
        { q: '¿Qué hago si hace cierzo el día de la boda?', a: 'Buscar calles que no den al río, poner el velo con más sujeción o quitarlo para esas fotos, y dejar la del puente para cuando afloje. Suele notarse menos en los patios y en las calles del casco antiguo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">cuánto cuesta un fotógrafo de boda</A> o con <A href="/blog/fotografo-boda-madrid">las bodas en Madrid</A>.</>}
    >
      <P>Un fotógrafo de Zaragoza mira dos cosas en el móvil la semana de antes: la lluvia, por educación, y el viento, por necesidad. <S>El cierzo te deja un cielo limpísimo y el peinado hecho polvo</S>.</P>
      <H2 id="cierzo">El cierzo</H2>
      <Lista color={C} filas={[
        { que: 'El velo', como: 'O lo sujeta alguien o se suelta a propósito. Volando de lado es la foto del álbum. Pegado a la cara, no.' },
        { que: 'El sitio', como: 'Viene del noroeste y baja por el río. En las calles estrechas de detrás de la Seo se está mucho mejor que en el puente.' },
        { que: 'El grupo', como: 'Fotos de familia al abrigo de un edificio. Con treinta personas y viento, siempre hay uno con el pelo en la boca.' },
        { que: 'La espalda', como: 'Ponte de cara al viento, con el pelo hacia atrás. Suena al revés, pero de espaldas se te viene todo encima.' },
      ]} />
      <H2 id="pilar">La foto del Pilar</H2>
      <P>No se hace en la plaza del Pilar. Se hace desde el otro lado: el puente de Piedra, con las torres detrás, o la orilla del Arrabal, si queréis el reflejo en el agua.</P>
      <FotoGrande foto={COMMONS.zaragozaNoche('El Ebro al anochecer, con las torres del Pilar y la Seo al fondo')} pie="El Ebro cuando ya no hay sol. Un cuarto de hora de azul y se acabó." />
      <P>Si os sobra una mañana, los viñedos de Cariñena en octubre están rojos y no hay que pelearse con ningún autobús.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Zaragoza</H2>
      <Precio ciudad="Zaragoza" color={C} extras={[
        { id: 'preboda', como: 'Te sirve de plan B: si ese día sopla, la foto del puente ya la tienes.' },
        { id: 'segundo', como: 'Uno en la mesa de los novios y otro en las demás.' },
        { id: 'album', como: 'Que te digan el papel y las páginas, no solo «álbum».' },
      ]} />
    </ArticuloFotografo>
  );
}
