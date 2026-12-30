import { PartyPopper, WandSparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TeVenDesdeAtras from '@/components/blog-guia/TeVenDesdeAtras';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-mago-en-eventos';
const C = '#0F5C4D';

export default function BlogTrabajarMagoEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de mago en eventos: bodas, cenas de empresa y cumpleaños" h1="Cómo trabajar de mago en eventos"
      metaDesc="Guía para magos que quieren vivir de los eventos en España: qué formatos se piden (magia de cerca, escenario, infantil), cómo preparar tu número y cómo conseguir clientes."
      entradilla="Tu mejor truco de cartas deja con la boca abierta a cuatro personas. En una cena hay ciento veinte. Antes de ensayar más, siéntate donde se va a sentar la tía de Cuenca y mira qué se ve."
      publicada="2026-10-26" migas={[{ nombre: 'Magos', href: '/directorio/mago' }, { nombre: 'Trabajar en eventos' }]}
      foto={foto('mago-2', 'Una mano sujeta varias cartas sobre una mesa de madera')} color={C}
      pieza={<TeVenDesdeAtras articulo={path} />}
      indice={[{ id: 'pieza', label: 'Desde la última mesa' }, { id: 'formatos', label: 'De cerca, escenario o niños' }, { id: 'mesas', label: 'Cómo entrar en una mesa' }, { id: 'medida', label: 'Hacerlo a medida' }]}
      pregunta="¿Haces magia o buscas mago?"
      caminos={[
        { id: 'hago', titulo: 'Hago magia', Icon: WandSparkles, color: C, indice: [{ id: 'video', label: 'Graba caras, no manos' }, { id: 'vender', label: 'Cómo se vende por mesas' }], contenido: <>
          <H2 id="video">Graba caras, no manos</H2>
          <P>En un vídeo todo el mundo piensa que hay truco de cámara. Las caras, en cambio, no se pueden fingir. Pide a alguien que grabe al público mientras actúas: el grito, la mano en la boca, el que se levanta. Treinta segundos así venden más que tu mejor juego.</P>
          <P>Pide permiso a quien salga. Y nunca publiques a un niño sin el de su familia.</P>
          <H2 id="vender">Cómo se vende por mesas</H2>
          <P>El cliente no sabe cuánto mago necesita, así que haz tú la cuenta. Unos seis o siete minutos por mesa, más el paseo entre una y otra. En una hora de cóctel llegas a siete u ocho grupos. Si hay veinte mesas, son dos horas y media, o dos magos. Dicho así, con números, nadie regatea.</P>
          <Lista color={C} filas={[
            { que: 'Por escrito', como: 'Horario, cuántas mesas, si hay micro, si cenas allí y qué pasa si se retrasa.' },
            { que: 'Precio', como: 'Por actuación, no por horas. Preparar algo a medida se cobra aparte.' },
            { que: 'Reseña', como: 'Pídela al día siguiente, cuando aún están contándolo.' },
          ]} />
          <Invitacion color={C} titulo="Que vean las caras" texto="Tu vídeo, tus formatos y tu zona." boton="Crear mi perfil de mago" href="/auth?mode=register&role=mago" />
        </> },
        { id: 'busco', titulo: 'Busco mago', Icon: PartyPopper, color: '#9D174D', indice: [{ id: 'elegir', label: 'Qué formato te va' }], contenido: <>
          <H2 id="elegir">Qué formato te va</H2>
          <Lista color="#9D174D" filas={[
            { que: 'Cóctel', como: 'Magia de cerca, de corro en corro. Rompe el hielo entre gente que no se conoce.' },
            { que: 'Cena', como: 'Por mesas, entre plato y plato. O un número para todos en el postre, si hay escenario y buena luz.' },
            { que: 'Niños', como: 'Alguien que haga magia infantil de verdad. Un buen mago de adultos puede pasarlo muy mal con veinte de seis años.' },
          ]} />
          <P>Tienes más en <A href="/blog/como-elegir-mago-para-tu-evento">cómo elegir mago para tu evento</A> y en <A href="/blog/mago-precio-eventos-espana">cuánto cuesta un mago</A>.</P>
          <Invitacion color="#9D174D" titulo="Mira vídeos antes de escribir" boton="Ver magos" href="/directorio/mago" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué tipo de magia se contrata más en eventos?', a: 'En bodas y cenas de empresa, la magia de cerca entre mesas durante el cóctel. En galas y convenciones, los shows de escenario. En cumpleaños y comuniones, la magia infantil.' },
        { q: '¿Necesito un título para trabajar de mago?', a: 'No hace falta ningún título oficial. Lo que te contratan es tu número, así que lo importante es tener vídeos y opiniones de clientes anteriores.' },
        { q: '¿Cuántas mesas puede hacer un mago en una hora?', a: 'Entre siete y ocho, a unos seis o siete minutos cada una con el paso de mesa a mesa. Para más de quince mesas conviene alargar el servicio o ir dos.' },
        { q: '¿Cómo consigo mis primeros eventos como mago?', a: 'Actúa en eventos de tu entorno, grábate con público real y crea tu perfil donde los organizadores buscan magos por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/mago-precio-eventos-espana">precios de magos para eventos</A> o con <A href="/blog/como-trabajar-de-humorista-en-eventos">cómo trabajar de humorista en eventos</A>.</>} tag="Mago"
    >
      <P>Lo que has visto arriba decide tu número. Un juego de cartas es perfecto para una mesa y desaparece en un escenario. <S>No hay que hacer mejor magia, hay que hacer la que se ve.</S></P>
      <H2 id="formatos">De cerca, de escenario o para niños</H2>
      <Lista color={C} filas={[
        { que: 'De cerca', como: 'Cartas, monedas y anillos prestados. Pasa en las manos de ellos, y por eso no lo olvidan. Es lo que más encaja en un cóctel.' },
        { que: 'De escenario', como: 'Objetos grandes, música y gente que sube a ayudarte. Veinte minutos con un principio y un final que se entiendan desde el fondo.' },
        { que: 'Para niños', como: 'Aquí el mago se equivoca y ellos lo saben antes que él. Ritmo, humor y cero esperas.' },
      ]} />
      <P>Elige uno y hazlo muy bien antes de ofrecer los tres. Quien dice que hace de todo no convence en ninguno.</P>
      <H2 id="mesas">Cómo entrar en una mesa que no te espera</H2>
      <P>Están hablando de sus cosas y apareces tú con una baraja. Los primeros diez segundos son más difíciles que cualquier truco. Espera a que alguien te mire. Preséntate por tu nombre y di quién te ha invitado: «Me ha pedido Laura que os robe tres minutos». Empieza por algo rápido que acabe en la mano de la persona más callada.</P>
      <P>Si llega el segundo plato, despídete a mitad y promete volver. Y vuelve.</P>
      <FotoGrande foto={foto('mago-3', 'Una mano corta la baraja sobre la mesa')} pie="De cerca, todo pasa a medio metro. Es el mejor asiento de la noche." />
      <H2 id="medida">Hacerlo a medida sin rehacer el número</H2>
      <P>La carta elegida aparece con la fecha de la boda. El billete desaparecido sale dentro de una caja con el logotipo de la empresa. El juego es el de siempre: cambia el último detalle. Pregunta dos datos al cliente una semana antes y con eso basta. Es lo único que contarán al día siguiente en la oficina.</P>
    </GuiaRevista>
  );
}
