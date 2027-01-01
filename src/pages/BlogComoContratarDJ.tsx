import { Headphones, Search } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TresDJs from '@/components/blog-guia/TresDJs';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { rangoHoras } from '@/data/tarifasDj';
import { rangoDiscoMovil } from '@/data/preciosDjFuentes';

const path = '/blog/como-contratar-un-dj';
const C = '#9A3412';

export default function BlogComoContratarDJ() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo contratar un DJ en 2027: precio, preguntas y contrato" h1="Cómo contratar un DJ sin llevarte un susto"
      metaDesc="Cómo contratar un DJ en 2027: cuánto cuesta por horas, las tres preguntas que separan a uno bueno, qué escribir en el contrato y con cuánto tiempo llamar."
      entradilla="Todos te van a decir que son buenos. Pregunta por lo que pasa cuando algo sale mal."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Cómo contratar' }]}
      foto={foto('contdj-1', 'Las manos de un DJ sobre una controladora', '50% 55%')} color={C}
      pieza={<TresDJs articulo={path} />}
      indice={[{ id: 'pieza', label: 'Tres DJs' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'pasos', label: 'Paso a paso' }, { id: 'preguntas', label: 'Las preguntas que importan' }, { id: 'contrato', label: 'El contrato' }, { id: 'semana', label: 'La última semana' }]}
      pregunta="¿Lo contratas o te contratan?"
      caminos={[
        { id: 'busco', titulo: 'Busco DJ', Icon: Search, color: C, indice: [{ id: 'mensaje', label: 'Qué escribirle' }], contenido: <>
          <H2 id="mensaje">Qué escribirle</H2>
      <Lista color={C} filas={[
        { que: 'Día, hora y sitio', como: 'Con esas tres cosas ya puede decirte si va y cuánto.' },
        { que: 'Cuántos sois y de qué edad', como: 'Cuarenta de treinta años no es lo mismo que ciento veinte de ocho a ochenta.' },
        { que: 'Qué hay en el local', como: 'Altavoces, luces, enchufe. Una foto vale más que la explicación.' },
        { que: 'Tres canciones que sí y una que no', como: 'Dice más de la fiesta que media hora de llamada.' },
      ]} />
          <Invitacion color={C} titulo="Escribe una vez y te contestan varios" texto="Cuentas el plan y los DJs libres te dan su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'soy', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A5F', indice: [{ id: 'contesta', label: 'Contesta antes de que pregunten' }], contenido: <>
          <H2 id="contesta">Contesta antes de que pregunten</H2>
          <P>Mete en el primer mensaje quién te sustituye si enfermas y a qué hora llegas. Casi nadie lo hace, y es justo lo que el cliente no se atreve a preguntar.</P>
          <P>Da el precio cerrado con lo que lleva dentro. «Depende» suena a que va a subir. Si de verdad depende, di de qué.</P>
          <Invitacion color={"#1E3A5F"} titulo="Que te escriban con la fecha puesta" texto="Tu tarifa, tus sesiones y tu zona." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta contratar un DJ?', a: `Solo el DJ, ${rangoHoras(4)} por 4 horas y ${rangoHoras(6)} por 6, según la tarifa que publican los DJs en XPEAK. Con altavoces y luces, una disco móvil sale por ${rangoDiscoMovil(4)} las 4 horas.` },
        { q: '¿Con cuánta antelación se contrata un DJ?', a: 'Para una boda en sábado de mayo a octubre, entre ocho y doce meses. Para un cumpleaños o una fiesta de empresa, de uno a tres. En diciembre, antes.' },
        { q: '¿Hay que pagar señal?', a: 'Es lo normal, y protege a los dos. Con contrato delante, que ponga cuánto es y qué pasa con ella si cancela cada uno. Por transferencia, para que quede rastro.' },
        { q: '¿Qué diferencia hay entre un DJ y una disco móvil?', a: 'El DJ va a pinchar. La disco móvil lleva también altavoces, luces y a veces a quien lo monta. Si tu local no tiene equipo, compara siempre precios con equipo incluido.' },
        { q: '¿Puedo darle una lista cerrada de canciones?', a: 'Puedes, pero pierde lo mejor que tiene: mirar a la gente y cambiar. Dale diez que no pueden faltar, cinco prohibidas y déjale el resto.' },
      ]}
      sigue={<>Sigue con <A href="/blog/contrato-dj-que-debe-incluir">qué tiene que llevar el contrato</A> o con <A href="/blog/10-errores-contratar-dj-boda">los errores más comunes en una boda</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande filas={[
        { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
        { que: 'Solo el DJ, 6 horas', precio: rangoHoras(6) },
        { que: 'Con altavoces y luces, 4 horas', precio: rangoDiscoMovil(4) },
        { que: 'Con altavoces y luces, 6 horas', precio: rangoDiscoMovil(6) },
      ]} fuentes={['xpeak', 'disco']}>
        <P>Dos presupuestos solo se comparan si llevan lo mismo dentro. <S>Horas, equipo, luces, viaje y hora extra.</S> Pide que te los escriban en ese orden.</P>
      </PreciosDj>
      <H2 id="pasos">Paso a paso</H2>
      <Lista color={C} filas={[
        { que: 'Mira el sitio', como: 'Antes de buscar DJ. Si ya hay sonido, te sale más barato. Si cierran a la una, no pagues hasta las tres.' },
        { que: 'Escucha a tres', como: 'Cinco minutos de una sesión de cada uno. En la mitad, no al principio: ahí se ve si sabe cambiar de tema.' },
        { que: 'Pregunta lo mismo a los tres', como: 'Con las mismas palabras. Las diferencias saltan solas.' },
        { que: 'Decide en una semana', como: 'Mientras lo piensas, otro está reservando tu sábado.' },
        { que: 'Firma y paga la señal', como: 'El mismo día. Hasta entonces no tienes DJ, tienes una conversación.' },
      ]} />
      <FotoGrande foto={foto('contdj-2', 'Una mano apoya unos auriculares junto a una mesa de mezclas', '50% 50%')} pie="Los auriculares son para oír la canción siguiente. Un buen DJ siempre va una por delante." />
      <H2 id="preguntas">Las preguntas que importan</H2>
      <P>El precio lo contestan bien todos. Estas tres, no.</P>
      <Lista color={C} filas={[
        { que: '¿Y si te pones malo?', como: 'Buena respuesta: un nombre. Mala: «nunca me ha pasado».' },
        { que: '¿A qué hora llegas?', como: 'Buena: dos horas antes, para probar. Mala: a la hora de empezar.' },
        { que: '¿Qué haces si la gente no baila?', como: 'Buena: cuenta una vez que le pasó y cómo salió. Mala: «eso conmigo no pasa».' },
      ]} />
      <H2 id="contrato">El contrato</H2>
      <P>Una página basta. Nombres, día, hora de empezar y de acabar, lista del equipo, precio con impuestos, señal y qué pasa si alguien cancela. Hay <A href="/plantilla-contrato-dj">una plantilla de contrato</A> para rellenar.</P>
      <P>Añade la hora extra con su precio. A las dos de la mañana, con la pista llena, es el peor momento para negociar.</P>
      <H2 id="semana">La última semana</H2>
      <Lista color={C} filas={[
        { que: 'Las canciones', como: 'Las que van sí o sí y las que no quieres oír. En un solo mensaje.' },
        { que: 'El horario', como: 'Cuándo se come, cuándo hay discurso, cuándo sale la tarta.' },
        { que: 'Un teléfono', como: 'De alguien que no seas tú. Ese día no vas a mirar el tuyo.' },
        { que: 'Cómo se entra', como: 'Puerta, ascensor y dónde deja la furgoneta. Con una foto.' },
      ]} />
    </GuiaRevista>
  );
}
