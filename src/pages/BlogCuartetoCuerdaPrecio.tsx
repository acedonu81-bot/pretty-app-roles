import { Heart, Music } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaUltimaFila from '@/components/blog-guia/LaUltimaFila';
import { foto } from '@/components/blog-guia/fotos';
import { EN_VIVO } from '@/data/preciosDjFuentes';

const path = '/blog/cuarteto-cuerda-boda-precio';
const C = '#14532D';
/** Deamare, Madrid. Precios publicados en su web, leídos el 31 dic 2026. */
const DEAMARE = 'https://www.deamare.es/cuarteto-de-cuerda';

export default function BlogCuartetoCuerdaPrecio() {
  return (
    <GuiaRevista
      path={path} titulo="Cuarteto de cuerda para boda: precio 2027" h1="Cuánto cuesta un cuarteto de cuerda para una boda en 2027"
      metaDesc="Un cuarteto de cuerda para boda sale desde 1.205 € la ceremonia y 1.660 € con el cóctel, según una web de Madrid. Cuándo hace falta altavoz y qué pedir."
      entradilla="Dos violines, una viola y un violonchelo, sin un solo cable. En una iglesia llenan la sala. En un jardín, según dónde te sientes. Compruébalo."
      publicada="2026-06-14" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Cuarteto de cuerda' }]}
      foto={foto('cuarteto-1', 'Un cuarteto de cuerda sentado en el escenario, con los atriles delante', '50% 60%')} color={C}
      pieza={<LaUltimaFila articulo={path} />}
      indice={[{ id: 'pieza', label: 'Siéntate en la última fila' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'altavoz', label: '¿Hace falta altavoz?' }, { id: 'menos', label: 'Si es mucho dinero' }]}
      pregunta="¿Te casas o tocas?"
      caminos={[
        { id: 'boda', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'pedir', label: 'Qué decirles al escribir' }], contenido: <>
          <H2 id="pedir">Qué decirles en el primer mensaje</H2>
          <P>Con estos cinco datos te dan un precio de verdad, no un «desde».</P>
          <Lista color={C} filas={[
            { que: 'Dónde se sientan', como: 'Coro, altar, césped o grava. En el césped las sillas se hunden y el violonchelo también. Que haya una tarima o una alfombra.' },
            { que: 'A la sombra', como: 'Un violín de madera al sol de agosto se desafina, y algunos músicos directamente no tocan. Pon una sombrilla en el plano de la finca.' },
            { que: 'Tres canciones', como: 'La de entrar, la de los anillos y la de salir. El resto déjaselo a ellos.' },
            { que: 'La canción rara', como: 'Si quieres algo que no tienen, pregunta si lo preparan y cuánto cuesta. Hay cuartetos que meten dos canciones nuevas sin cobrarlas aparte.' },
            { que: 'Cuánto camináis', como: 'Mide el pasillo andando despacio. Si son veinte segundos y la canción dura cuatro minutos, tienen que saber dónde cortar.' },
          ]} />
          <Invitacion color={C} titulo="Pon música a tu boda" texto="Mira los grupos que hay y escríbeles con la fecha y el sitio." boton="Ver grupos y músicos" href="/directorio/grupo-musical" />
        </> },
        { id: 'musico', titulo: 'Toco en un cuarteto', Icon: Music, color: '#1E3A8A', indice: [{ id: 'vender', label: 'Que os elijan sin oíros en vivo' }], contenido: <>
          <H2 id="vender">Que os elijan sin oíros en vivo</H2>
          <P>Los novios no distinguen un buen cuarteto de uno normal por la afinación. Lo distinguen porque en el vídeo se imaginan entrando. Grabad un minuto de una boda real, desde la mitad del pasillo, con el ruido de la gente.</P>
          <P>Publicad el precio, aunque sea «desde». Casi nadie lo hace y por eso os llegan mensajes de gente que buscaba algo de trescientos euros. Y poned tres listas cortas: para entrar, para el cóctel y canciones de ahora. Nadie se lee un PDF con doscientas obras.</P>
          <P>Si también hacéis sesiones con cantante o con saxo, mirad <A href="/blog/musica-en-vivo-para-bodas">la guía de música en directo para bodas</A>.</P>
          <Invitacion color="#1E3A8A" titulo="Un vídeo y vuestro precio, en la misma página" boton="Crear nuestro perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un cuarteto de cuerda para una boda?', a: 'Pocos lo publican. Un cuarteto de Madrid pone en su web desde 1.205 € solo la ceremonia, desde 1.660 € ceremonia y cóctel, y desde 2.000 € si también tocan en el banquete. Leído el 31 de diciembre de 2026. Fuera de su zona se suma el viaje.' },
        { q: '¿Con cuánta antelación hay que contratar un cuarteto de cuerda?', a: 'En cuanto tengas fecha y hora, sobre todo si es un sábado de primavera o de otoño. Solo pueden tocar en una boda a la vez, y son cuatro agendas que cuadrar.' },
        { q: '¿Qué incluye el servicio de un cuarteto de cuerda?', a: 'Lo normal es que vengan los cuatro músicos con sus instrumentos y atriles y toquen lo que habéis hablado. Pregunta aparte por el altavoz, el viaje, las canciones que no tienen y cuánto rato esperan si la novia llega tarde.' },
        { q: '¿Es mejor un cuarteto, un trío o un dúo para una boda?', a: 'Para una iglesia grande o una boda con mucha gente, cuarteto. Para treinta personas en un patio, un dúo se oye igual y cuesta menos. Mira primero el sitio y luego el número de músicos.' },
        { q: '¿Un cuarteto de cuerda necesita altavoces?', a: 'En una iglesia o en un salón cerrado casi nunca. Al aire libre o en un cóctel con mucha gente hablando, un micro y un altavoz pequeño se agradecen. Decidlo antes, porque alguien tiene que llevarlo y hace falta un enchufe.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-en-vivo-para-bodas">música en vivo para bodas</A> o con <A href="/blog/cantante-para-bodas-precio">cuánto cuesta un cantante</A>.</>} tag="Bodas"
    >
      <Cifra n="1.205 €" color={C}>es el precio de salida por tocar solo en la ceremonia. Lo publica <A href={DEAMARE}>un cuarteto de Madrid</A> en su web.</Cifra>
      <P>Si has leído por ahí que un cuarteto sale por 350 €, echa la cuenta. Son cuatro personas, vestidas, con el viaje, la prueba y media tarde ocupada. <S>A 350 € tocan a 87 € cada una</S>. Nosotros también lo teníamos puesto, sin decir de dónde salía, y lo hemos quitado.</P>
      <H2 id="precio">Cuánto cuesta según el rato que se quedan</H2>
      <Lista color={C} filas={[
        { que: 'Solo la ceremonia', como: <>Desde 1.205 €. Entrada, lecturas, anillos y salida.</> },
        { que: 'Y el cóctel', como: <>Desde 1.660 €. Aquí es donde mejor sale: ya están allí, vestidos y afinados.</> },
        { que: 'Y el banquete', como: <>Desde 2.000 €. Piénsalo dos veces. Con cien personas cenando se oyen los cubiertos.</> },
      ]} />
      <P>Los tres precios son del <A href={DEAMARE}>mismo cuarteto</A>, mirados el 31 de diciembre de 2026. Es uno, no una media: te sirve para saber por dónde van los tiros. Pide otros dos con el mismo encargo.</P>
      <FotoGrande foto={foto('cuarteto-2', 'El pasillo de una iglesia pequeña, con bancos de madera y luz al fondo', '50% 45%')} pie="Techo alto, piedra y madera. Aquí cuatro instrumentos suenan como veinte." />
      <H2 id="altavoz">¿Hace falta altavoz?</H2>
      <P>Es lo que nadie te avisa y lo que más se nota ese día. El propio cuarteto de los precios dice que en la mayoría de ceremonias y cócteles no es necesario, y que lo valoran en sitios muy amplios o al aire libre.</P>
      <P>La prueba es fácil. Ponte donde van a tocar, que alguien se siente en la última silla y habla sin levantar la voz. Si te entiende, también oirá el violín. Si te pide que lo repitas, pregunta por el altavoz. Y por el enchufe, que en medio de un olivar no suele haber.</P>
      <H2 id="menos">Si es mucho dinero</H2>
      <P>Baja músicos antes que calidad. En una ceremonia corta, un violín y una guitarra emocionan igual. Estos son precios de música en directo de una <A href={EN_VIVO.url}>guía de Musiqua</A>, para cualquier estilo, no solo cuerda:</P>
      <Lista color={C} filas={[
        { que: 'Uno solo', como: <>{EN_VIVO.solista}. Un violín o un violonchelo para entrar y salir.</> },
        { que: 'Dos', como: <>{EN_VIVO.duo}. Violín y piano, o violín y guitarra. Lo mejor para menos de cincuenta personas.</> },
        { que: 'Tres', como: <>{EN_VIVO.trio}. Ya suena lleno. Es casi lo que cuesta un cuarteto, así que compara los dos.</> },
      ]} />
      <P>Otra idea: cuarteto en la ceremonia y DJ para todo lo demás. Te ahorras el segundo grupo y el que pone la música ya trae el altavoz que te hacía falta en el jardín.</P>
    </GuiaRevista>
  );
}
