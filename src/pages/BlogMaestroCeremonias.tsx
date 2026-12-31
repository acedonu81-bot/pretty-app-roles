import { Heart, Mic } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PideSilencio from '@/components/blog-guia/PideSilencio';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/maestro-de-ceremonias-boda-precio-guia';
const C = '#7F1D1D';
/** Tu Maestro de Ceremonia, Madrid. Precio publicado en su web, leído el 31 dic 2026. */
const TMC = 'https://tumaestrodeceremonia.es/';

export default function BlogMaestroCeremonias() {
  return (
    <GuiaRevista
      path={path} titulo="Maestro de ceremonias: precio y guía 2027" h1="Maestro de ceremonias para bodas: precio y guía completa 2027"
      metaDesc="Cuánto cuesta un maestro de ceremonias para una boda en España. Funciones, diferencia con el wedding planner y cómo elegir el perfil correcto."
      entradilla="Ciento veinte personas hablando a la vez y alguien tiene que hacer que miren al mismo sitio. Coge la copa y ponte en su lugar."
      publicada="2026-05-16" migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Maestro de ceremonias' }]}
      foto={foto('ceremonias-1', 'Varias personas brindan con copas de champán')} color={C}
      pieza={<PideSilencio articulo={path} />}
      indice={[{ id: 'pieza', label: 'Haz que se callen' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'hace', label: 'Qué hace' }, { id: 'planner', label: 'No es el wedding planner' }]}
      pregunta="¿Te casas o coges el micro?"
      caminos={[
        { id: 'boda', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'elegir', label: 'Cómo elegirlo' }], contenido: <>
          <H2 id="elegir">Cómo elegirlo en una llamada</H2>
          <P>Llámale, no le escribas. En dos minutos ya sabes si esa voz te apetece el día de tu boda. Y luego pregunta:</P>
          <Lista color={C} filas={[
            { que: '¿Qué no harías?', como: 'Si contesta «lo que queráis», cuidado. Quien tiene oficio sabe qué chistes no cuenta.' },
            { que: '¿Quién escribe el texto?', como: 'Pregunta cuántas veces habláis antes y si podéis leerlo. No se improvisa sobre dos personas que no conoces.' },
            { que: '¿Y si alguien se alarga?', como: 'Un padrino con seis folios pasa en todas las bodas. Que te cuente cómo lo corta sin que se note.' },
            { que: '¿Traes micro?', como: 'En la ceremonia al aire libre casi nunca hay sonido puesto. Que lo hable con el DJ antes que contigo.' },
            { que: 'Un vídeo entero', como: 'No el resumen con música. Tres minutos seguidos, con gente de verdad delante.' },
          ]} />
          <Invitacion color={C} titulo="Busca una voz para tu boda" texto="Mira presentadores y escríbeles con la fecha y el sitio." boton="Ver presentadores" href="/contratar-speaker" />
        </> },
        { id: 'mc', titulo: 'Soy maestro de ceremonias', Icon: Mic, color: '#1E3A8A', indice: [{ id: 'cobrar', label: 'Qué meter en el precio' }], contenido: <>
          <H2 id="cobrar">Qué meter en el precio</H2>
          <P>La gente ve cuarenta minutos de micro. No ve las llamadas con los hermanos, el texto que reescribes tres veces ni la tarde del ensayo. Ponlo por escrito: cuántas reuniones, cuántas versiones del texto, hasta qué hora te quedas y qué cuesta el viaje.</P>
          <P>Y manda la voz antes que las palabras. Un audio de veinte segundos presentando a dos novios inventados vende más que una página sobre tu pasión por las bodas. Si también haces actos de empresa, mira <A href="/blog/como-trabajar-de-presentador-de-eventos">cómo trabajar de presentador</A>: ahí se paga de otra manera.</P>
          <Invitacion color="#1E3A8A" titulo="Que te oigan antes de llamarte" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un maestro de ceremonias para una boda?', a: 'Casi nadie publica el precio. El que sí hemos podido comprobar es de Madrid: 400 € por una ceremonia y 50 € más si es en dos idiomas, con el desplazamiento aparte fuera de la Comunidad de Madrid. Es solo la ceremonia, no la fiesta entera.' },
        { q: '¿Es obligatorio contratar un maestro de ceremonias para una boda?', a: 'No. En una boda pequeña lo puede hacer un amigo con buena voz y poco miedo. Compensa cuando la ceremonia es simbólica, porque nadie trae un guion, o cuando hay muchos invitados y varios discursos.' },
        { q: '¿Qué diferencia hay entre maestro de ceremonias, presentador y animador?', a: 'El maestro de ceremonias lleva el hilo de todo y habla con cocina, música y familia. El presentador da paso a los momentos con micro. El animador hace que la gente juegue o baile. A veces es la misma persona: pregúntalo.' },
        { q: '¿Cuánto tiempo antes hay que contratarlo?', a: 'Para un sábado de primavera o de verano, en cuanto tengas fecha y sitio. Solo puede estar en una boda a la vez. En otros meses hay más margen.' },
        { q: '¿El maestro de ceremonias trabaja con el DJ o son servicios separados?', a: 'Son dos servicios, pero tienen que hablar antes de la boda. El DJ necesita saber qué frase es la señal para poner cada canción.' },
        { q: '¿Cuántas horas incluye el servicio?', a: 'Depende. Hay quien hace solo la ceremonia, que dura menos de una hora, y quien se queda hasta que se abre el baile. Que lo ponga en el presupuesto con hora de llegada y de salida.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta una boda</A> o con <A href="/blog/cuanto-cobra-un-speaker-de-eventos">cuánto cobra un presentador de empresa</A>.</>} tag="Bodas"
    >
      <Cifra n="400 €" color={C}>por una ceremonia. Es lo que publica <A href={TMC}>un maestro de ceremonias de Madrid</A>. En dos idiomas, 50 € más. Fuera de la Comunidad, el viaje va aparte.</Cifra>
      <P>Es un precio de un solo profesional, no una media. <S>Lo ponemos porque es de los pocos que se pueden abrir y comprobar</S>.</P>
      <H2 id="precio">Cuánto cuesta y qué lo cambia</H2>
      <P>La mayoría contesta «depende», y es verdad. Depende de esto:</P>
      <Lista color={C} filas={[
        { que: 'Hasta qué hora', como: 'Solo la ceremonia, o también el cóctel, la cena y los discursos. Es lo que más mueve el precio.' },
        { que: 'El texto', como: 'No cuesta lo mismo leer uno que os habéis escrito que hablar con vosotros y hacerlo de cero.' },
        { que: 'El idioma', como: 'Si media familia viene de fuera, pide a alguien que lo haga en los dos, no un traductor detrás.' },
        { que: 'El viaje', como: 'Una finca a hora y media es una noche fuera de casa.' },
      ]} />
      <P>No te fíes de las tablas con precios por ciudad: casi ninguna dice de dónde salen, y las nuestras tampoco lo decían, así que las hemos quitado. Pide dos o tres presupuestos con el mismo encargo.</P>
      <FotoGrande foto={foto('ceremonias-2', 'Una mesa de celebración preparada para los invitados')} pie="Entre el segundo plato y el postre caben tres discursos. El cuarto se come frío." />
      <H2 id="hace">Qué hace mientras tú no miras</H2>
      <Lista color={C} filas={[
        { que: 'Antes', como: 'Recibe a la gente y la sienta. Sabe quién no se habla con quién.' },
        { que: 'La ceremonia', como: 'Da paso a las lecturas, los votos y los anillos. Y rellena el hueco cuando el anillo no aparece.' },
        { que: 'El cóctel', como: 'Avisa sin gritar de que hay que pasar al salón. Con cien personas y barra abierta, tiene mérito.' },
        { que: 'La cena', como: 'Habla con cocina antes de cada discurso, para que nadie brinde con el plato delante.' },
        { que: 'La música', como: 'Le hace la señal al DJ. Tú solo ves que la canción empieza justo a tiempo.' },
      ]} />
      <H2 id="planner">No es el wedding planner</H2>
      <P>El wedding planner trabaja los meses de antes y ese día va con pinganillo por detrás. El maestro de ceremonias trabaja delante, con la voz. Uno hace que todo llegue y el otro hace que se note. Si solo puedes pagar a uno, piensa qué te da más miedo: que falle algo o que se haga un silencio. Lo primero lo tienes en <A href="/blog/wedding-planner-precio-espana">cuánto cobra un wedding planner</A>.</P>
    </GuiaRevista>
  );
}
