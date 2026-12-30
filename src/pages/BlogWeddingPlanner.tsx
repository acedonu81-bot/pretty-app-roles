import { CalendarHeart, ClipboardCheck } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElMovilDeLaNovia from '@/components/blog-guia/ElMovilDeLaNovia';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/wedding-planner-precio-espana';
const C = '#155E63';
/** Los dos, leídos el 30 dic 2026. APBE es una asociación del sector; Arquimbau, una wedding planner de Barcelona. */
const APBE = 'https://www.apbe.es/cuanto-cobra-una-wedding-planner/';
const ARQUIMBAU = 'https://arquimbaumoments.com/cuanto-cuesta-una-wedding-planner/';

export default function BlogWeddingPlanner() {
  return (
    <GuiaRevista
      path={path} titulo="Wedding Planner: precio en España 2027" h1="Wedding Planner en España: precio y qué hace exactamente (2027)"
      metaDesc="Cuánto cobra un wedding planner en España, con fuentes: de 600 a 1.000 € por el día de la boda y de 2.500 a 6.000 € por todo. Qué hace y cuándo compensa."
      entradilla="Mucha gente cree que elige flores. Lo que hace de verdad es coger el teléfono cuando tú no puedes. Pruébalo: es la mañana de tu boda."
      publicada="2026-05-07" migas={[{ nombre: 'Bodas', href: '/blog/profesionales-bodas' }, { nombre: 'Wedding planner' }]}
      foto={foto('planner-1', 'Una mesa de boda al aire libre con flores, velas y copas')} color={C}
      pieza={<ElMovilDeLaNovia articulo={path} />}
      indice={[{ id: 'pieza', label: 'La mañana de tu boda' }, { id: 'precio', label: 'Cuánto cobra' }, { id: 'hace', label: 'Qué hace' }, { id: 'compensa', label: 'Cuándo compensa' }]}
      pregunta="¿Te casas o las organizas?"
      caminos={[
        { id: 'caso', titulo: 'Me caso', Icon: CalendarHeart, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntar en la primera cita' }, { id: 'sin', label: 'Si lo haces sin nadie' }], contenido: <>
          <H2 id="preguntar">Qué preguntar en la primera cita</H2>
          <Lista color={C} filas={[
            { que: '¿Vienes tú?', como: 'O manda a alguien del equipo. Conócela antes de firmar.' },
            { que: '¿Cuántas ese día?', como: 'Si tiene otra boda el mismo sábado, quieres saberlo hoy.' },
            { que: '¿Cobras de ellos?', como: 'Algunas reciben comisión de los proveedores que recomiendan. No es malo si te lo dicen.' },
            { que: '¿Puedo traer los míos?', como: 'Tu primo hace fotos, tu amiga pincha. Que quede claro si caben.' },
            { que: '¿Y si enfermas?', como: 'La respuesta buena tiene nombre y apellidos.' },
            { que: '¿Qué va aparte?', como: 'Decoración, viajes, montaje, horas de más e IVA. Pide el número con todo.' },
          ]} />
          <H2 id="sin">Si lo haces sin nadie</H2>
          <P>Se puede, y mucha gente lo hace bien. Pero nombra a una persona que no sea tu madre ni tu testigo y dale la lista de teléfonos, los horarios y permiso para decidir. Ese día tu móvil lo lleva ella. Si algo te sale mal, que no sea por contestar un mensaje.</P>
          <P>Para tenerlo todo junto te sirve <A href="/blog/antelacion-reservar-proveedores-boda">con cuánta antelación reservar cada cosa</A> y <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta una boda por partidas</A>.</P>
          <Invitacion color={C} titulo="Empieza por la música, el catering o las fotos" texto="Mira quién hay en tu zona y habla directamente con ellos." boton="Ver profesionales para bodas" href="/bodas" />
        </> },
        { id: 'organizo', titulo: 'Organizo bodas', Icon: ClipboardCheck, color: '#9A3412', indice: [{ id: 'cobrar', label: 'Cómo explicar lo que cobras' }], contenido: <>
          <H2 id="cobrar">Cómo explicar lo que cobras</H2>
          <P>«Coordinación integral» no le dice nada a una pareja. Enséñales una mañana de boda tuya: la lista de llamadas de las nueve a la una, con la hora y lo que resolviste en cada una. Borra los nombres y ponla en la primera página del presupuesto. Se entiende el precio sin discutirlo.</P>
          <P>Pon por escrito cuántas reuniones entran, a qué hora llegas y a qué hora te vas. La mayoría de los malentendidos nacen de la una de la mañana en adelante. Y si das el precio sin IVA, dilo en la misma línea.</P>
          <Invitacion color="#9A3412" titulo="Enseña una boda por dentro" boton="Crear mi perfil" href="/auth?mode=register&role=event_manager" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un wedding planner en España?', a: 'Según la Asociación Profesional de Bodas de España, entre 600 y 1.000 € por coordinar solo el día, de 1.000 a 2.500 € por una parte de la organización y de 2.500 a 6.000 € por organizarla entera. Otras cobran entre el 10 y el 20 % del presupuesto de la boda.' },
        { q: '¿Qué hace exactamente un wedding planner?', a: 'Busca y coordina a los proveedores, lleva los horarios y los pagos, tiene preparado un plan por si llueve y está allí el día de la boda para que nadie os llame a vosotros. Según lo que contratéis hace todo eso o solo una parte.' },
        { q: '¿Vale la pena contratar un wedding planner?', a: 'Compensa si os casáis lejos de donde vivís, si no tenéis tiempo o si hay muchos proveedores distintos. Si la finca ya pone a una persona que coordina y la boda es pequeña, quizá os baste con alguien solo para ese día, o con nadie.' },
        { q: '¿Cuál es la diferencia entre wedding planner y coordinador del día?', a: 'El coordinador llega al final, con todo ya elegido por vosotros, y hace que ese día salga según lo previsto. El wedding planner está desde el principio: ayuda a elegir, negocia, revisa contratos y también coordina el día.' },
        { q: '¿Con cuánto tiempo de antelación hay que contratar un wedding planner?', a: 'Si va a organizar la boda entera, antes de reservar nada, porque el sitio y la fecha son lo primero en lo que ayuda. Si es solo para el día, con unos meses basta, salvo que os caséis un sábado de temporada alta.' },
      ]}
      sigue={<>Sigue con <A href="/blog/catering-boda-precio-por-persona">cuánto cuesta el catering por persona</A>, con <A href="/boda/contratar-dj">DJ para bodas</A> o con <A href="/blog/tendencias-bodas">las bodas que se llevan en 2027</A>.</>} tag="Bodas"
    >
      <Cifra n="600 a 1.000 €" color={C}>por coordinar solo el día de la boda, según la <A href={APBE}>Asociación Profesional de Bodas de España</A>, julio de 2026.</Cifra>
      <P>La pregunta no es si sabrías organizarlo. Claro que sabrías. <S>La pregunta es quién contesta mientras te casas.</S> Con eso claro, elige cuánta ayuda quieres: una mañana, unos meses o el año entero.</P>
      <H2 id="precio">Cuánto cobra un wedding planner</H2>
      <Lista color={C} filas={[
        { que: 'Solo el día', como: 'De 600 a 1.000 €. Vosotros lo habéis elegido todo y alguien hace que pase a su hora.' },
        { que: 'Una parte', como: 'De 1.000 a 2.500 €. Entra a mitad de camino: revisa contratos, cierra lo que falta y está el día.' },
        { que: 'Entera', como: 'De 2.500 a 6.000 €. Desde buscar el sitio hasta apagar la última luz.' },
        { que: 'Por porcentaje', como: 'Del 10 al 20 % de lo que cueste la boda. Pregunta si hay un mínimo.' },
        { que: 'Por horas', como: 'De 40 a 90 € brutos, para una duda concreta: un contrato, un plano, un ensayo.' },
      ]} />
      <P>Todo eso sale de la <A href={APBE}>guía de la asociación</A>, y es orientativo. Una tarifa real ayuda a situarse: <A href={ARQUIMBAU}>Arquimbau Moments</A>, en Barcelona, publica el día desde 1.500 €, la parcial desde 2.200 € y la entera desde 2.600 €, las tres más IVA. Es decir, que por solo el día hay quien cobra bastante más que la horquilla.</P>
      <P>Leído el 30 de diciembre de 2026. Ninguno de esos precios incluye flores, catering ni música.</P>
      <H2 id="hace">Qué hace, mes a mes</H2>
      <Lista color={C} filas={[
        { que: 'Al principio', como: 'Pone un número encima de la mesa y tacha lo que no cabe. Es la reunión menos bonita y la que más sirve.' },
        { que: 'Un año antes', como: 'Sitio y fecha. Después lo que solo se puede hacer una vez al día: fotos, música y comida.' },
        { que: 'Seis meses', como: 'Contratos leídos de verdad, con las horas de más y lo que pasa si se cancela.' },
        { que: 'Un mes', como: 'Un horario de una sola página, igual para todos. Y un plan de lluvia que os guste, no uno de emergencia.' },
        { que: 'Ese día', como: 'Llega antes que las flores y se va después que el DJ.' },
      ]} />
      <FotoGrande foto={foto('planner-3', 'Una mesa de madera montada en la orilla, con sillas, flores y un camino de tela', '50% 22%')} pie="Alguien cargó la mesa hasta aquí, midió la tela y miró si iba a hacer viento. Tú solo te sientas." />
      <H2 id="compensa">Cuándo compensa y cuándo no</H2>
      <P>Compensa si os casáis lejos de casa, si en el sitio no hay nada montado o si la boda dura dos días. También si cada vez que habláis de ella acabáis discutiendo. Eso no sale en los presupuestos, pero pesa.</P>
      <P>Seguramente no hace falta si sois cuarenta en un restaurante, o si la finca ya pone a una persona de principio a fin. Pregúntalo antes: muchas lo incluyen y no lo dicen hasta la segunda visita.</P>
    </GuiaRevista>
  );
}
