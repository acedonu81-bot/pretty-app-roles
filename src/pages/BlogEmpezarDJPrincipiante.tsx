import { Headphones, PartyPopper } from 'lucide-react';
import { TARIFAS as T, rangoHoras } from '@/data/tarifasDj';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuadraLosDos from '@/components/blog-guia/CuadraLosDos';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-empezar-dj-eventos-principiante';
const C = '#075985';
const HACIENDA = 'https://sede.agenciatributaria.gob.es/';

export default function BlogEmpezarDJPrincipiante() {
  return (
    <GuiaRevista
      path={path} titulo="DJ principiante: cómo empezar en eventos y cuánto cobrar (2027)" h1="Cómo empezar a pinchar en eventos y cuánto cobrar siendo DJ principiante"
      metaDesc="Guía para el DJ que empieza: cuánto cobran por hora los DJs de XPEAK, qué equipo hace falta, cómo conseguir los primeros eventos y qué papeles necesitas para facturar."
      entradilla="En tu cuarto mezclas de maravilla. Ahora hay una tía Carmen que quiere una de Raphael, un cable que no aparece y ochenta personas esperando a que pase algo. Esto es lo que te falta, y se aprende."
      publicada="2026-10-26" migas={[{ nombre: 'DJs', href: '/directorio/dj' }, { nombre: 'DJ principiante' }]}
      foto={foto('dj-1', 'Las manos de un DJ sobre una mesa de mezclas')} color={C}
      pieza={<CuadraLosDos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Cuadra los dos temas' }, { id: 'cobrar', label: 'Cuánto cobrar al empezar' }, { id: 'equipo', label: 'El equipo justo' }, { id: 'noche', label: 'Tu primera noche, hora a hora' }]}
      pregunta="¿Empiezas a pinchar o buscas DJ?"
      caminos={[
        { id: 'empiezo', titulo: 'Empiezo a pinchar', Icon: Headphones, color: C, indice: [{ id: 'primeros', label: 'Tus cinco primeros eventos' }, { id: 'papeles', label: 'Los papeles' }], contenido: <>
          <H2 id="primeros">Tus cinco primeros eventos</H2>
          <Lista color={C} filas={[
            { que: 'El primero', como: 'El cumpleaños de alguien que te quiere. Te perdonarán todo y aprenderás que nadie escucha las transiciones, solo si la siguiente la conocen.' },
            { que: 'El segundo', como: 'Un bar de tu barrio un jueves. Ofrécete para una noche concreta, con un estilo concreto, y lleva a diez amigos.' },
            { que: 'El tercero', como: 'De segundo con un DJ que ya hace bodas. Monta, recoge, pincha el cóctel. Es la mejor escuela que hay.' },
            { que: 'El cuarto', como: 'Un cumpleaños de alguien que no conoces. Aquí pones precio, contrato y señal por primera vez.' },
            { que: 'El quinto', como: 'El que sale del cuarto. Si no sale, pregunta qué faltó: te lo dirán.' },
          ]} />
          <P>En todos, pide un vídeo de veinte segundos con la pista moviéndose. Con tres ya tienes algo que enseñar. Y graba una sesión pensada para quien te va a contratar, no para otros DJs.</P>
          <H2 id="papeles">Los papeles</H2>
          <P>Si vas a cobrar de forma habitual, toca darse de alta en Hacienda con el modelo 036 y en la Seguridad Social. El 037, que aún recomiendan muchas páginas, <A href={HACIENDA}>desapareció en febrero de 2025</A>. Está explicado paso a paso en <A href="/blog/darse-de-alta-como-dj-autonomo">cómo darse de alta como DJ autónomo</A>.</P>
          <P>Y desde el primer evento con desconocidos, un <A href="/blog/contrato-dj-que-debe-incluir">contrato sencillo</A>: fecha, horas, qué llevas, cuánto cuesta y la señal.</P>
          <Invitacion color={C} titulo="Pon tu sesión donde la van a oír" texto="Foto, estilos, precio y tu sesión enlazada. Las solicitudes de tu zona te llegan al perfil." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
        { id: 'busco', titulo: 'Busco DJ', Icon: PartyPopper, color: '#9A3412', indice: [{ id: 'novel', label: '¿Merece la pena uno que empieza?' }], contenido: <>
          <H2 id="novel">¿Merece la pena un DJ que empieza?</H2>
          <P>Para un cumpleaños en casa o una fiesta de amigos, sí, y puede ser un acierto. Para una boda, mejor alguien que ya haya hecho varias: la dificultad no está en mezclar, está en saber qué hacer cuando la abuela se sienta y la pista se vacía.</P>
          <Lista color="#9A3412" filas={[
            { que: 'Escucha', como: 'Diez minutos de una sesión suya, de los del medio.' },
            { que: 'Pregunta', como: 'Qué hace si se le rompe el portátil. Si tiene respuesta, tiene oficio.' },
            { que: 'Habla', como: 'De las canciones que no quieres. Es más útil que una lista de las que sí.' },
          ]} />
          <Invitacion color="#9A3412" titulo="Escúchalos en su ficha" texto="Guarda hasta ocho con el botón «+» y escríbeles a todos de una vez." boton="Ver DJs" href="/directorio/dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un DJ principiante por hora?', a: `En XPEAK, los ${T.djs} DJs con precio publicado cobran entre ${T.min} y ${T.max} € por hora, la mitad entre ${T.p25} y ${T.p75} €, y el precio mediano es ${T.mediana} € (${T.fecha}). Quien empieza suele situarse en la parte baja de ese rango.` },
        { q: '¿Necesito equipo propio para empezar a pinchar en eventos?', a: 'No es imprescindible. Con una controladora, auriculares y un portátil puedes empezar, y alquilar altavoces y luces para cada evento. Muchos locales ya tienen equipo instalado.' },
        { q: '¿Tengo que ser autónomo para cobrar como DJ?', a: 'Si cobras de forma habitual tienes que poder facturar. El alta en Hacienda se hace con el modelo 036 (el 037 se eliminó en febrero de 2025) y hay que darse de alta también en la Seguridad Social con la misma fecha de inicio.' },
        { q: '¿Cómo consigo mis primeros eventos como DJ?', a: 'Empieza por tu entorno (cumpleaños, fiestas de empresa, bares de tu zona), graba una sesión que puedas enseñar y crea tu perfil donde los organizadores buscan DJ por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/trabajo-de-dj-en-espana">cómo conseguir bolos como DJ</A> o con <A href="/blog/cuanto-cobra-un-dj-en-espana">cuánto cobra un DJ en España</A>.</>} tag="DJ"
    >
      <P>Cuadrar dos temas es lo que practicas durante meses y lo que menos se nota en una fiesta. <S>Lo que se nota es qué pones y cuándo.</S> En un evento privado hay niños, abuelos y gente que no se conoce, y tu trabajo es que acaben bailando juntos.</P>
      <H2 id="cobrar">Cuánto cobrar al empezar</H2>
      <Cifra n={`${T.mediana} €/h`} color={C}>Precio del DJ que está justo en el medio, entre los {T.djs} que publican su tarifa en <A href="/directorio/dj">XPEAK</A> ({T.fecha}). La mitad cobra entre {T.p25} y {T.p75} € la hora.</Cifra>
      <P>Si empiezas, colócate cerca de los {T.p25} € y sube con cada evento que puedas enseñar. Cinco horas en la zona media salen por {rangoHoras(5)}. Lo que no conviene es trabajar por la cara para coger experiencia: funciona una vez, y a la segunda ya eres el que lo hace sin cobrar.</P>
      <P>Cuenta también lo que no se oye. Preparar la música, cargar, ir, montar, probar y volver suman tantas horas como la fiesta.</P>
      <H2 id="equipo">El equipo justo</H2>
      <Lista color={C} filas={[
        { que: 'Compra', como: 'Una controladora que conozcas de memoria y unos auriculares cerrados. Nada más, de momento.' },
        { que: 'Alquila', como: 'Altavoces y luces, para cada evento, hasta que los uses dos veces al mes.' },
        { que: 'Lleva siempre', como: 'Un pendrive con una hora de música ya mezclada, un cable de cada, un alargador largo y un micro. En los eventos privados el micro se usa más que el filtro.' },
        { que: 'Descarga', como: 'Toda la música al ordenador. En las fincas no hay cobertura, y te enterarás cuando ya estén en la pista.' },
      ]} />
      <FotoGrande foto={foto('dj-2', 'Auriculares iluminados en naranja junto a la mesa')} pie="Unos auriculares que aíslen valen más que un altavoz nuevo: son lo único que oyes tú y nadie más." />
      <H2 id="noche">Tu primera noche, hora a hora</H2>
      <Lista color={C} filas={[
        { que: '19:00', como: 'Llegas con dos horas. Montas, pruebas, andas por la sala y escuchas desde la mesa más lejana.' },
        { que: '21:00', como: 'Música baja. Mira quién ha venido: la edad de la gente vale más que tu lista.' },
        { que: '23:30', como: 'Primera de baile. Una que conozcan todos, aunque a ti te dé vergüenza.' },
        { que: '0:30', como: 'Se vacía la pista. Pasa siempre. No subas el volumen: cambia de década.' },
        { que: '2:00', como: 'Avisa de las dos últimas. Acaba con una para cantar abrazados y deja a la gente pidiendo otra.' },
      ]} />
    </GuiaRevista>
  );
}
