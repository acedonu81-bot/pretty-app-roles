import { Footprints, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DaPalmas from '@/components/blog-guia/DaPalmas';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-bailarin-en-eventos';
const C = '#9F1239';

export default function BlogTrabajarBailarinEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de bailarín en eventos: shows, bodas y clases" h1="Cómo trabajar de bailarín o bailarina en eventos"
      metaDesc="Guía para bailarines que quieren trabajar en eventos en España: shows para bodas y empresas, clases de salsa y bachata, cómo preparar tu material y conseguir contratos."
      entradilla="Un teatro tiene suelo de madera, camerino y un técnico. Una boda tiene césped, un baño compartido y una lámpara muy baja. Quien sabe bailar en los dos sitios trabaja todo el año."
      publicada="2026-10-26" migas={[{ nombre: 'Bailarines', href: '/directorio/bailarin' }, { nombre: 'Trabajar en eventos' }]}
      foto={foto('baile-1', 'La bailaora Paula Comitre en el escenario', '60% 30%')} color={C}
      pieza={<DaPalmas articulo={path} />}
      indice={[{ id: 'pieza', label: 'Dieciséis palmas a compás' }, { id: 'cuatro', label: 'Cuatro trabajos distintos' }, { id: 'suelo', label: 'El suelo, el techo y el camerino' }]}
      pregunta="¿Bailas o buscas quien baile?"
      caminos={[
        { id: 'bailo', titulo: 'Bailo', Icon: Footprints, color: C, indice: [{ id: 'video', label: 'Un vídeo que se vea en el móvil' }, { id: 'pactar', label: 'Lo que hay que dejar hablado' }], contenido: <>
          <H2 id="video">Un vídeo que se vea en el móvil</H2>
          <P>Lo va a mirar alguien en el metro, sin sonido y en vertical. Cuarenta segundos, cuerpo entero siempre dentro del cuadro y lo mejor al principio. Si puede ser, que se vea al público de fondo: contratan lo que provocas, no solo lo que haces.</P>
          <P>Graba también la versión pequeña, la que cabe en tres por tres metros. Es la que más vas a vender.</P>
          <H2 id="pactar">Lo que hay que dejar hablado</H2>
          <Lista color={C} filas={[
            { que: 'La hora', como: 'A qué hora sales y qué pasa si la cena se retrasa. Pon un límite y un precio a partir de él.' },
            { que: 'La música', como: 'Mándala tú, en un archivo y con el volumen igualado. Lleva otra copia en el bolsillo.' },
            { que: 'El vestuario', como: 'Cuántos cambios y dónde te cambias. Que no sea el almacén de las sillas.' },
            { que: 'Los vídeos', como: 'Si te pueden grabar y si tú puedes publicar.' },
            { que: 'Las lesiones', como: 'Quién te sustituye. En pareja, esto se habla antes de cobrar la señal.' },
          ]} />
          <Invitacion color={C} titulo="Enséñales la versión de tres metros" texto="Tu estilo, si vas en solitario, en pareja o en grupo, y si das clases." boton="Crear mi perfil de bailarín" href="/auth?mode=register&role=bailarin" />
        </> },
        { id: 'busco', titulo: 'Busco bailarines', Icon: PartyPopper, color: '#0F766E', indice: [{ id: 'preparar', label: 'Qué tener preparado' }], contenido: <>
          <H2 id="preparar">Qué tener preparado</H2>
          <Lista color="#0F766E" filas={[
            { que: 'El suelo', como: 'Liso, seco y sin moqueta. Un tablao de alquiler arregla un jardín.' },
            { que: 'El momento', como: 'Entre el postre y el baile. Diez o doce minutos bastan y la gente se levanta sola.' },
            { que: 'La luz', como: 'Que la sala baje y ellos se vean. Con un foco es suficiente.' },
          ]} />
          <P>Más ideas y precios en <A href="/blog/bailarines-para-eventos">bailarines para eventos</A>.</P>
          <Invitacion color="#0F766E" titulo="Mira cómo bailan" boton="Ver bailarines" href="/directorio/bailarin" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué eventos contratan bailarines?', a: 'Bodas, fiestas y cenas de empresa, galas, presentaciones de producto, festivales y despedidas. También se contratan clases y talleres para grupos.' },
        { q: '¿Puedo trabajar en eventos y dar clases a la vez?', a: 'Sí, y es habitual: las clases llenan la agenda entre semana y los eventos se concentran en fines de semana.' },
        { q: '¿Cuánto debe durar un show en una boda?', a: 'Entre ocho y quince minutos. Si os piden más, partidlo en dos salidas con cambio de vestuario: la segunda sorprende otra vez.' },
        { q: '¿Cómo consigo mis primeros eventos como bailarín?', a: 'Graba un vídeo de muestra, actúa en eventos de tu entorno y crea tu perfil donde los organizadores buscan bailarines por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-bailarin-instructor-salsa-bachata">cuánto cobra un instructor de salsa y bachata</A> o con <A href="/blog/bailarines-para-eventos">bailarines para eventos</A>.</>} tag="Bailarin"
    >
      <P>El compás ya lo tienes. Lo que cambia en un evento es para quién bailas: gente sentada a dos metros, con una copa, que hasta hace un segundo hablaba de su hipoteca. <S>Tienes ocho compases para que dejen de hablar.</S></P>
      <H2 id="cuatro">Cuatro trabajos distintos con el mismo cuerpo</H2>
      <Lista color={C} filas={[
        { que: 'El show', como: 'Diez minutos que abren la fiesta. Ensayado, con vestuario y con un final claro, para que sepan cuándo aplaudir.' },
        { que: 'La animación', como: 'Sacar a bailar a quien dice que no sabe. Se te contrata por tu paciencia, no por tus giros.' },
        { que: 'El primer baile', como: 'Cuatro o cinco clases con dos personas nerviosas. Que lo hagan fácil y bien: la abuela va a llorar igual.' },
        { que: 'El taller', como: 'Salsa, bachata o sevillanas para un equipo de empresa o una despedida. Llena los jueves y trae alumnos a tu escuela.' },
      ]} />
      <FotoGrande foto={foto('baile-2', 'Bailarina ensayando frente a los espejos de una sala')} pie="Ensaya también sin espejo. En un evento no hay, y se nota quién lo busca." />
      <H2 id="suelo">El suelo, el techo y el camerino</H2>
      <P>Pide una foto del sitio antes de dar precio. Mira tres cosas: si el suelo resbala o engancha, si con los brazos arriba tocas la lámpara y por dónde entras sin que te vean. Una cinta en el suelo marca tu espacio y evita que un camarero cruce por medio.</P>
      <P>Llega con tiempo para calentar. En las cenas hace frío o hace mucho calor, nunca lo que necesita un músculo.</P>
    </GuiaRevista>
  );
}
