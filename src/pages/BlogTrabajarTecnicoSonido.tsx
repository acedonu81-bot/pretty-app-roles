import { AudioLines, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CazaElPitido from '@/components/blog-guia/CazaElPitido';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-tecnico-de-sonido-eventos';
const C = '#C2410C';
const INDEED = 'https://es.indeed.com/career/t%C3%A9cnico-de-sonido/salaries';
const TITULO = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2011-19601';

export default function BlogTrabajarTecnicoSonido() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de técnico de sonido en eventos (2027)" h1="Cómo trabajar de técnico de sonido en eventos: formación, sueldo y primeros pasos"
      metaDesc="Guía para trabajar de técnico de sonido en eventos en España: qué formación oficial existe, cuánto se cobra según Indeed y cómo conseguir los primeros bolos."
      entradilla="Si haces bien tu trabajo, nadie sabrá que estabas. Si pita el micro del padrino, se girarán ciento cincuenta personas a mirarte. Así se entra en este oficio y así se aprende a que no pite."
      publicada="2026-10-26" migas={[{ nombre: 'Técnicos de sonido', href: '/directorio/tecnico-sonido' }, { nombre: 'Cómo empezar' }]}
      foto={foto('tecnico-1', 'Un técnico ajusta una mesa de sonido durante un acto')} color={C}
      pieza={<CazaElPitido articulo={path} />}
      indice={[{ id: 'pieza', label: 'Quita el pitido' }, { id: 'porque', label: 'Por qué pita un micro' }, { id: 'estudiar', label: 'Qué se estudia' }, { id: 'sueldo', label: 'Cuánto se cobra' }]}
      pregunta="¿Eres técnico o necesitas uno?"
      caminos={[
        { id: 'soy', titulo: 'Quiero trabajar', Icon: AudioLines, color: C, indice: [{ id: 'entrar', label: 'Por dónde se entra' }, { id: 'maleta', label: 'Lo que va en tu maleta' }], contenido: <>
          <H2 id="entrar">Se entra cargando</H2>
          <P>Casi nadie empieza en la mesa. Se empieza enrollando cable en una empresa de alquiler, un sábado, porque les falta gente. Ve a verlas en marzo o abril, antes de la temporada, y di dos cosas: que tienes carné de conducir y que puedes los fines de semana.</P>
          <P>En un verano así montas más equipos distintos que en un año de clase. Fíjate en quién lleva la mesa y pregunta en el viaje de vuelta, no durante la prueba.</P>
          <H2 id="maleta">Lo que va en tu maleta</H2>
          <Lista color={C} filas={[
            { que: 'Para arreglar', como: 'Destornilladores, un comprobador de cables, cinta americana y cinta de tela que no deje pegamento en el suelo de una finca.' },
            { que: 'Para conectar', como: 'Adaptadores de todo a todo. Siempre aparece alguien con un portátil que solo tiene una salida rara y un vídeo que hay que poner ya.' },
            { que: 'Para no parar', como: 'Pilas nuevas, un micro con cable de reserva y un cable largo de más. El inalámbrico falla el día de la boda, nunca en la prueba.' },
            { que: 'Para ti', como: 'Tapones con filtro. Vas a pasar cientos de noches al lado de un altavoz y el oído no se cambia.' },
          ]} />
          <P>Si trabajas por tu cuenta, factura como autónomo y deja claro en el presupuesto si llevas equipo o solo tus manos. Es lo primero que pregunta quien organiza.</P>
          <Invitacion color={C} titulo="Di si llevas equipo o vas tú" texto="Con eso, tu zona y dos fotos de montajes, ya saben si les sirves." boton="Crear mi perfil de técnico" href="/auth?mode=register&role=tecnico" />
        </> },
        { id: 'busco', titulo: 'Necesito uno', Icon: PartyPopper, color: '#1D4ED8', indice: [{ id: 'cuando', label: 'Cuándo hace falta' }], contenido: <>
          <H2 id="cuando">Cuándo hace falta un técnico</H2>
          <P>Un altavoz y una lista de canciones los maneja cualquiera. En cuanto hay más de un micro, un grupo en directo o un vídeo que tiene que oírse, necesitas a alguien que solo esté a eso.</P>
          <Lista color="#1D4ED8" filas={[
            { que: 'Cuéntale el sitio', como: 'Dentro o fuera, cuánta gente y dónde está el enchufe. Una foto con el móvil ahorra media visita.' },
            { que: 'Y el orden', como: 'Quién habla, cuándo entra el vídeo y con qué canción. Una hoja basta.' },
            { que: 'Deja hacer prueba', como: 'Una hora antes de que llegue nadie, con las personas que van a hablar si puede ser.' },
          ]} />
          <P>Los precios están en <A href="/blog/tecnico-de-sonido-para-eventos">técnico de sonido para eventos</A>.</P>
          <Invitacion color="#1D4ED8" titulo="Mira quién hay en tu ciudad" boton="Ver técnicos de sonido" href="/directorio/tecnico-sonido" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto gana un técnico de sonido en España?', a: 'Según Indeed, el salario medio de técnico/a de sonido en España es de 20.761 € al año, aunque se basa solo en 13 salarios publicados (octubre de 2026). Es el sueldo de personas contratadas, no la tarifa de un técnico autónomo en eventos.' },
        { q: '¿Qué hay que estudiar para ser técnico de sonido?', a: 'La formación oficial es el ciclo de grado superior de Técnico Superior en Sonido para Audiovisuales y Espectáculos (Real Decreto 1682/2011). No es obligatorio para trabajar en eventos, pero facilita entrar en empresas de sonido.' },
        { q: '¿Por qué pita un micrófono?', a: 'Porque el micro recoge el sonido del altavoz, el altavoz lo vuelve a sacar más fuerte y se forma un bucle. Se evita con el altavoz por delante de quien habla, el micro cerca de la boca y bajando solo la frecuencia que pita.' },
        { q: '¿Necesito equipo propio?', a: 'No para empezar. Muchas empresas de sonido contratan técnicos para manejar su equipo. Tener el tuyo te permite ofrecer el servicio completo en eventos pequeños.' },
      ]}
      sigue={<>Sigue con <A href="/blog/tecnico-de-sonido-para-eventos">cuánto cuesta un técnico de sonido</A> o con <A href="/blog/como-alquilar-equipo-de-sonido-para-eventos">cómo alquilar tu equipo de sonido</A>.</>} tag="Eventos"
    >
      <H2 id="porque">Por qué pita un micro, en tres frases</H2>
      <P>El micro oye al altavoz. El altavoz repite lo que oye el micro, más fuerte. <S>Y así, dando vueltas, en medio segundo tienes un pitido.</S></P>
      <P>Bajar el volumen general lo corta, pero también deja sin voz a quien habla. Por eso se busca la frecuencia exacta y se baja solo esa. Antes, claro, se intenta que no pase:</P>
      <Lista color={C} filas={[
        { que: 'Altavoz delante', como: 'Los altavoces van por delante de la persona que habla, mirando al público. Nunca detrás de ella.' },
        { que: 'Micro cerca', como: 'A dos dedos de la boca. Cuanto más lejos, más volumen hay que darle y antes pita. Al padrino hay que enseñárselo.' },
        { que: 'Prueba real', como: 'Pasea con el micro encendido por donde vayan a moverse. Si va a pitar, que pite cuando la sala está vacía.' },
        { que: 'Un micro, uno', como: 'Cierra todos los que no se estén usando. Dos abiertos pitan antes que uno.' },
      ]} />
      <FotoGrande foto={foto('tecnico-2', 'Mesa de sonido grande con decenas de canales en un teatro')} pie="Asusta, pero es el mismo canal repetido muchas veces. Quien entiende uno, entiende la mesa." />
      <H2 id="estudiar">Qué se estudia</H2>
      <P>La vía oficial es el ciclo superior de <A href={TITULO}>Sonido para Audiovisuales y Espectáculos</A>: 2.000 horas, con módulos de sonido en directo, montaje de instalaciones y ajuste de altavoces. No es obligatorio para trabajar en eventos. Sí abre la puerta de las empresas grandes, los teatros y la televisión.</P>
      <P>Lo que ninguna clase enseña es a llegar a una finca, ver que el único enchufe está en la cocina y que no te cambie la cara.</P>
      <H2 id="sueldo">Cuánto se cobra</H2>
      <Cifra n="20.761 €" color={C}>Sueldo medio al año de un técnico de sonido en España según <A href={INDEED}>Indeed</A> (octubre de 2026). Ojo, son solo 13 sueldos publicados: tómalo como una pista.</Cifra>
      <P>Es lo que gana alguien contratado. Por tu cuenta cobras por evento, y ahí entran las horas de carga, el viaje y el montaje, que suelen ser más largas que el propio evento. Cuéntalas todas antes de dar un precio.</P>
    </GuiaRevista>
  );
}
