import { ClipboardCheck, MicVocal } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LlenaElHueco from '@/components/blog-guia/LlenaElHueco';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-presentador-de-eventos';
const C = '#9D174D';

export default function BlogTrabajarPresentadorEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de presentador de eventos y maestro de ceremonias" h1="Cómo trabajar de presentador de eventos"
      metaDesc="Guía para presentadores, speakers y maestros de ceremonias que quieren trabajar en eventos en España: qué se espera de ti, cómo prepararte y cómo conseguir los primeros contratos."
      entradilla="Hablar bien lo hace mucha gente. Cobrar por hablar es otra cosa: te pagan por lo que haces cuando el ponente no ha llegado, el vídeo no arranca y la sala te está mirando."
      publicada="2026-10-26" migas={[{ nombre: 'Presentadores', href: '/directorio/speaker' }, { nombre: 'Cómo empezar' }]}
      foto={foto('presentador-2', 'Una mujer presenta con micrófono delante del público')} color={C}
      pieza={<LlenaElHueco articulo={path} />}
      indice={[{ id: 'pieza', label: 'Se ha parado el vídeo' }, { id: 'antes', label: 'El trabajo que no se ve' }, { id: 'nombres', label: 'Los nombres' }, { id: 'boda', label: 'Presentar una boda' }]}
      pregunta="¿Presentas o buscas presentador?"
      caminos={[
        { id: 'presento', titulo: 'Quiero presentar', Icon: MicVocal, color: C, indice: [{ id: 'video', label: 'Tu vídeo de un minuto' }, { id: 'primeros', label: 'Los primeros contratos' }], contenido: <>
          <H2 id="video">Tu vídeo de un minuto</H2>
          <P>Quien contrata quiere comprobar tres cosas y no tiene más de un minuto. Dáselas en este orden:</P>
          <Lista color={C} filas={[
            { que: 'Segundo 0', como: 'Tú, en un escenario de verdad, con gente delante. Aunque sean cuarenta personas en la asociación del barrio.' },
            { que: 'Segundo 15', como: 'Presentas a alguien. Nombre, por qué importa y aplauso. Se nota enseguida quién sabe darle el foco a otro.' },
            { que: 'Segundo 35', como: 'Algo que no estaba previsto y cómo sales. Vale más que cualquier texto preparado.' },
            { que: 'Segundo 50', como: 'Los idiomas en los que presentas, dichos en esos idiomas.' },
          ]} />
          <H2 id="primeros">Los primeros contratos</H2>
          <P>Empieza por un sector que conozcas. Si has trabajado diez años en una farmacia, el congreso de farmacéuticos te va a preferir a ti antes que a alguien de la tele, porque sabes pronunciar los medicamentos.</P>
          <P>Ofrécete también donde ya hay público y nadie presenta: carreras populares, entregas de premios de la federación, galas de colegios. Cobra, aunque sea poco, y llévate el vídeo.</P>
          <P>El presupuesto, siempre por escrito: horas, si escribes tú el guion, cuántas reuniones hay antes, viaje y señal. El guion es trabajo aparte y se cobra.</P>
          <Invitacion color={C} titulo="Que te vean en un escenario" texto="Tu vídeo, tus idiomas y los eventos que mejor se te dan." boton="Crear mi perfil de presentador" href="/auth?mode=register&role=speaker" />
        </> },
        { id: 'busco', titulo: 'Busco presentador', Icon: ClipboardCheck, color: '#115E59', indice: [{ id: 'dale', label: 'Qué darle para que salga bien' }], contenido: <>
          <H2 id="dale">Qué darle para que salga bien</H2>
          <Lista color="#115E59" filas={[
            { que: 'Una semana antes', como: 'El orden, los nombres con su cargo y a quién hay que agradecer. Y quién decide si algo se alarga.' },
            { que: 'El día antes', como: 'El último cambio de programa. Uno solo, en un único documento.' },
            { que: 'Media hora antes', como: 'Presentarle a la persona de sonido y a los ponentes, uno a uno.' },
            { que: 'Durante', como: 'Alguien en primera fila que le haga señas con el tiempo. Un papel con un «5» grande sirve.' },
          ]} />
          <P>Si aún estás eligiendo, mira <A href="/blog/como-elegir-presentador-evento-empresa">cómo elegir presentador para un evento de empresa</A> y <A href="/blog/cuanto-cobra-un-speaker-de-eventos">cuánto cobra un speaker</A>.</P>
          <Invitacion color="#115E59" titulo="Escúchalos antes de llamar" boton="Ver presentadores" href="/directorio/speaker" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué diferencia hay entre presentador y speaker?', a: 'El presentador conduce el evento y da paso a los demás. El speaker o ponente da una charla propia sobre un tema. Algunas personas hacen las dos cosas.' },
        { q: '¿Hace falta experiencia en televisión o radio?', a: 'No es imprescindible. Ayuda, pero lo que convence al cliente es verte presentar un evento parecido al suyo.' },
        { q: '¿Qué hago si el evento va con retraso?', a: 'Pregunta a la persona que organiza qué se puede quitar, no lo decidas tú. Mientras, acorta tus propias intervenciones: es lo primero que se recorta y nadie lo nota.' },
        { q: '¿Cómo consigo mis primeros eventos como presentador?', a: 'Graba tus presentaciones, empieza por eventos de tu entorno o de tu sector y crea tu perfil donde los organizadores buscan presentadores por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-speaker-de-eventos">cuánto cobra un speaker</A> o con <A href="/blog/como-trabajar-de-humorista-en-eventos">cómo trabajar de humorista en eventos</A>.</>} tag="Speaker"
    >
      <H2 id="antes">El trabajo que no se ve</H2>
      <P>Una gala de dos horas tiene detrás un día entero tuyo. <S>El escenario es la parte corta.</S> El resto es saber qué pasa en cada minuto mejor que quien lo organiza.</P>
      <Lista color={C} filas={[
        { que: 'La reunión', como: 'Pregunta qué quieren que la gente recuerde al salir. Con esa frase decides el tono, las bromas y el cierre.' },
        { que: 'La escaleta', como: 'Una hoja con hora, quién sale, por dónde entra y con qué música. Pide la de sonido, no la bonita que han mandado a los invitados.' },
        { que: 'Las tarjetas', como: 'Una por cada intervención, en cartulina y numeradas. El móvil en la mano queda mal y se apaga la pantalla.' },
        { que: 'El plan B', como: 'Tres minutos preparados que sirvan en cualquier momento: una pregunta a la sala, una historia del sitio y un agradecimiento que siempre falta por dar.' },
      ]} />
      <H2 id="nombres">Los nombres, uno por uno</H2>
      <P>Nadie recuerda tu mejor frase. Todos recuerdan que dijiste mal el apellido de la premiada. Media hora antes busca a cada persona, pregúntale cómo se dice y escríbelo como suena. Si el apellido es difícil, repítelo delante de ella hasta que asienta.</P>
      <FotoGrande foto={foto('presentador-1', 'Una persona en el escenario de un teatro bajo los focos')} pie="Desde ahí arriba casi no se ve al público. Por eso conviene tener a alguien en primera fila haciéndote señas." />
      <H2 id="boda">Presentar una boda es otra cosa</H2>
      <P>En una boda no manda el horario, mandan las personas. El maestro de ceremonias lleva la ceremonia civil, cuida las lecturas y avisa a quien va a hablar cuando faltan cinco minutos. Habla más despacio que en una gala y deja silencios largos: son para llorar.</P>
      <P>Conoce a la pareja antes, por separado si puede ser. Pide a cada uno la misma historia y cuenta las dos versiones. Es la forma más fácil de hacer reír sin inventarte nada.</P>
    </GuiaRevista>
  );
}
