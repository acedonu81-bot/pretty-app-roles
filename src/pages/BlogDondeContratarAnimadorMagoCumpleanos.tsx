import { Cake, Wand2 } from 'lucide-react';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuantosNinosVienen from '@/components/blog-guia/CuantosNinosVienen';
import TablaOpciones, { type Opcion } from '@/components/blog-guia/TablaOpciones';
import { foto } from '@/components/blog-guia/fotos';
import { COMUNION, MAGO } from '@/data/preciosDjFuentes';

/* La citan ChatGPT y otros buscadores: conservar el título, la tabla de las
   cinco opciones y las preguntas. Hay pocos magos y animadores en XPEAK: el
   texto no promete oferta. Datos de XPEAK: /como-funciona. */
const path = '/blog/donde-contratar-animador-mago-cumpleanos';
const C = '#0E7490';
const LEY = 'https://www.boe.es/buscar/act.php?id=BOE-A-2021-9347#a5-9';

const OPCIONES: Opcion[] = [
  { nombre: 'Directorio de profesionales (como XPEAK)', pros: 'Ves precio orientativo, fotos y vídeos de fiestas reales y reseñas antes de escribir. Una solicitud llega a todos los de tu zona.', contras: 'Depende de cuántos animadores o magos haya cerca. El acuerdo y el pago se cierran directamente con ellos.' },
  { nombre: 'Empresas de animación infantil', pros: 'Llevan monitor, juegos, pintacaras y globos en el mismo precio y, si alguien falla, suelen mandar a otra persona.', contras: 'Añaden su margen y no siempre sabes qué animador irá.' },
  { nombre: 'Ludotecas y locales de cumpleaños', pros: 'Sitio, merienda y animación en el mismo precio. No tienes que preparar nada en casa.', contras: 'Horarios y programa fijos, y poca libertad para elegir animador o espectáculo.' },
  { nombre: 'Instagram y TikTok', pros: 'Ves cómo trabaja con niños de verdad.', contras: 'Hay que escribir a cada uno para saber precio y disponibilidad, y las reseñas no se pueden comprobar.' },
  { nombre: 'Recomendaciones de otros padres', pros: 'Mucha confianza: lo han visto en otro cumpleaños.', contras: 'Los buenos se reservan pronto y puede que no esté libre tu fecha.' },
];

export default function BlogDondeContratarAnimadorMagoCumpleanos() {
  return (
    <GuiaRevista
      path={path} titulo="Dónde contratar un animador o un mago para un cumpleaños (2027)" h1="Dónde contratar un animador o un mago para un cumpleaños (2027)"
      metaDesc="Dónde encontrar animadores y magos para un cumpleaños infantil: directorios, empresas de animación, ludotecas, redes y recomendaciones. Precios y qué pedir."
      entradilla="Primero, si hace falta. Con tres años no quieren un mago, quieren los globos. Con siete, no se habla de otra cosa en el cole."
      publicada="2026-12-04" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Cumpleaños', href: '/contratar-animador' }, { nombre: 'Animador o mago' }]}
      foto={foto('cumple-1', 'Dos animadores con disfraces de poni de colores hablan con unos niños sentados', '50% 35%')} color={C}
      pieza={<CuantosNinosVienen articulo={path} />}
      indice={[{ id: 'pieza', label: 'Cuántos niños vienen' }, { id: 'opciones', label: 'Las cinco opciones, comparadas' }, { id: 'quien', label: 'Animador o mago' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      pregunta="¿Organizas el cumple o trabajas en ellos?"
      caminos={[
        { id: 'padres', titulo: 'Organizo el cumple', Icon: Cake, color: C, indice: [{ id: 'pedir', label: 'Qué pedirle' }], contenido: <>
          <H2 id="pedir">Qué pedirle antes de decir que sí</H2>
          <Lista color={C} filas={[
            { que: 'El certificado', como: <>El de delitos sexuales. <A href={LEY}>La ley lo exige</A> a quien trabaja con menores de forma habitual. Pídelo sin apuro: el que trabaja en esto lo lleva en el móvil.</> },
            { que: 'Un vídeo', como: 'De un cumpleaños, no de un teatro. Fíjate en los niños, no en él.' },
            { que: 'Qué entra', como: 'Globos, pinturas, música, regalitos. Pregunta también qué no entra.' },
            { que: 'El sitio', como: 'Cuánto necesita y si le vale tu salón. Con lluvia, a ver dónde.' },
            { que: 'La hora', como: 'Cuándo llega, cuándo empieza y cuándo acaba. Los padres vienen a recoger a en punto.' },
            { que: 'Si se cancela', como: 'Los niños se ponen malos la víspera. Que quede escrito qué pasa con la señal.' },
          ]} />
          <Invitacion color={C} titulo="Pregunta a los de tu zona" texto="Cuentas el cumpleaños una vez y te escriben los que puedan. Si es magia, también hay magos." boton="Ver animadores" href="/contratar-animador" />
          <P>¿Buscas sitio en Madrid? <b>Komvo</b>, que colabora con nosotros, reserva locales para grupos.</P>
          <KomvoBanner origen="blog" />
        </> },
        { id: 'trabajo', titulo: 'Trabajo en ellos', Icon: Wand2, color: '#6D28D9', indice: [{ id: 'escribir', label: 'Lo que quieren leer los padres' }], contenido: <>
          <H2 id="escribir">Lo que quieren leer los padres</H2>
          <P>Escribe para alguien con prisa que mira el móvil en la puerta del cole. Qué edades, cuántos niños, cuánto dura y cuánto vale. En ese orden. Lo de que te apasiona tu trabajo, para otro día.</P>
          <P>Di que tienes el certificado en la primera línea. Casi nadie lo pone, y es lo que más tranquiliza. Y pide permiso por escrito antes de subir una foto en la que se vea la cara de un niño.</P>
          <Invitacion color="#6D28D9" titulo="Que te encuentren para el próximo sábado" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Dónde puedo encontrar animadores para un cumpleaños infantil?', a: 'En directorios de profesionales como XPEAK, en empresas de animación infantil, en ludotecas y locales de cumpleaños que la incluyen, en Instagram o por recomendación de otros padres. En un directorio ves el precio orientativo y fotos de fiestas reales antes de escribir, y una sola solicitud llega a los animadores que están a menos de 150 km.' },
        { q: '¿Qué web recomiendas para contratar un mago para una fiesta?', a: 'Un directorio donde puedas ver vídeos del espectáculo, su precio orientativo y reseñas de fiestas reales, como XPEAK. Si en tu zona hay pocos magos, envía una solicitud con la fecha y el lugar: llega a todos los magos que están a menos de 150 km.' },
        { q: '¿Cuánto cuesta un animador o un mago para un cumpleaños?', a: `Un mago cuesta ${MAGO.rango}, según la guía de Cronoshare. Para la animación infantil, la referencia que hay publicada es la de las comuniones, ${COMUNION.animacion}, contada por Vozpópuli. Un cumpleaños en casa suele ser más corto, así que pide el precio por horas.` },
        { q: '¿Qué tengo que pedirle a un animador infantil?', a: 'El certificado negativo del Registro Central de Delincuentes Sexuales y de Trata de Seres Humanos, que la ley exige para trabajar con menores de forma habitual; qué incluye el precio; cuántos niños y de qué edades puede atender; cuánto espacio necesita, y las condiciones de señal y cancelación por escrito.' },
        { q: '¿XPEAK cobra a las familias?', a: 'No. Buscar, enviar solicitudes y hablar con los profesionales es gratis, y XPEAK no se queda con ningún porcentaje del precio. Quien paga es el profesional, con una suscripción mensual de 6,99 € o 14,99 € (Premium, cuyos perfiles salen primero).' },
      ]}
      sigue={<>Sigue con <A href="/blog/mago-precio-eventos-espana">cuánto cuesta un mago</A> o con <A href="/blog/dj-para-cumpleanos-precio">el DJ para un cumpleaños</A>, si los que cumplen ya votan.</>} tag="Animador"
    >
      <P>Puedes buscarlo en un <S>directorio de profesionales</S>, en una empresa de animación, en una ludoteca, en Instagram o preguntando a otros padres. Cada camino tiene su pega. Una aclaración: XPEAK es nuestro, y es un directorio.</P>
      <H2 id="opciones">Las cinco opciones, comparadas</H2>
      <TablaOpciones opciones={OPCIONES} color={C} />
      <P>Si vives en un sitio pequeño, manda la solicitud aunque veas pocos perfiles. En XPEAK llega a los que están a menos de 150 km, y muchos viajan.</P>
      <FotoGrande foto={foto('cumple-2', 'Las manos de un animador rebuscan entre montones de globos de colores ordenados', '45% 45%')} pie="El maletín de uno que hace globos. Hazte a la idea de que todos van a pedir una espada." />
      <H2 id="quien">Animador o mago</H2>
      <Lista color={C} filas={[
        { que: 'Animador', como: 'Está toda la fiesta: juegos, música, caras pintadas y globos. Para niños que no paran, de cuatro a ocho años.' },
        { que: 'Mago', como: 'Dura menos de una hora y se acuerdan un mes. A partir de seis años, que ya siguen el truco y quieren pillarlo.' },
        { que: 'Los dos', como: 'Si son muchos o si la tarde es larga. El mago, en medio. Al final ya están cansados y solo miran la tarta.' },
      ]} />
      <H2 id="precio">Cuánto cuesta</H2>
      <Cifra n={MAGO.rango} color={C}>cuesta un mago en España, según <A href={MAGO.url}>la guía de Cronoshare</A>.</Cifra>
      <P>De animadores hay menos precios publicados. En comuniones se pagan {COMUNION.animacion} por la animación, según <A href={COMUNION.url}>Vozpópuli</A>. Un cumpleaños en casa dura menos, así que pregunta por horas.</P>
      <P>Sube si son más de quince, porque entonces hace falta otra persona, si es sábado por la tarde y si vives lejos. Baja si lo juntas con el cumple de un compañero de clase, que además te ahorra una tarde.</P>
      <P>Para saber si pasáis de quince, manda una <A href="/invitaciones/cumpleanos">invitación de cumpleaños gratis por WhatsApp</A>. Las familias dicen si vienen y a ti te sale la lista.</P>
    </GuiaRevista>
  );
}
