import { CalendarHeart, Truck } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SuenaTuVideo from '@/components/blog-guia/SuenaTuVideo';
import { foto } from '@/components/blog-guia/fotos';
import { ALBOCASSER, CONTRATO_MENOR, DISCO_MOVIL, TUREGANO, rangoDiscoMovil } from '@/data/preciosDjFuentes';

const path = '/blog/como-conseguir-eventos-disco-movil';
const C = '#6B22A1';

export default function BlogConseguirEventosDiscoMovil() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo conseguir eventos con tu disco móvil" h1="Cómo conseguir más eventos con tu disco móvil"
      metaDesc="Guía para disco móviles en España: cómo presentar tu equipo, qué eventos contratan (comuniones, bodas, verbenas) y cómo conseguir más fechas."
      entradilla="Tienes la furgoneta, los altavoces y las ganas. Lo que falta es que te llamen en marzo y no solo en agosto. Se arregla con un vídeo que suene bien, un precio que se entienda y saber a qué puerta llamar en cada mes."
      publicada="2026-10-26" migas={[{ nombre: 'Disco móvil', href: '/directorio/disco-movil' }, { nombre: 'Conseguir eventos' }]}
      foto={foto('disco-1', 'Gente bailando bajo focos de colores en una pista llena', 'center 60%')} color={C}
      pieza={<SuenaTuVideo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Así suena tu vídeo' }, { id: 'video', label: 'Cómo grabarlo bien' }, { id: 'meses', label: 'A quién llamar cada mes' }]}
      pregunta="¿Tienes disco móvil o buscas una?"
      caminos={[
        { id: 'tengo', titulo: 'Tengo disco móvil', Icon: Truck, color: C, indice: [{ id: 'precio', label: 'Poner precio sin perder dinero' }, { id: 'ayuntamientos', label: 'Entrar en un ayuntamiento' }], contenido: <>
          <H2 id="precio">Un precio que se entienda a la primera</H2>
          <P>Las {DISCO_MOVIL.n} discos móviles que publican tarifa en XPEAK salen por {rangoDiscoMovil(5)} una noche de cinco horas. Es una referencia, no una norma: si llevas más potencia o vais dos, dilo y cobra por ello.</P>
          <P>Lo que hace perder eventos no suele ser la cifra. Es el «depende». Prepara tres propuestas cerradas y que el cliente se reconozca en una:</P>
          <Lista color={C} filas={[
            { que: 'Comunión', como: 'Cuatro horas de tarde, volumen de comida, juegos con los niños y un micro para los padres. Aquí manda la paciencia, no la potencia.' },
            { que: 'Boda', como: 'Desde el cóctel hasta el cierre, con un segundo equipo pequeño para el patio y montaje terminado antes de que llegue nadie.' },
            { que: 'Verbena', como: 'Aire libre, más graves, generador o toma de obra hablados con el ayuntamiento, y una carpa por si llueve encima del equipo.' },
          ]} />
          <P>En las tres, por escrito: hora de montaje, hora de fin, cuánto cuesta cada hora de más, desplazamiento, señal y qué pasa si se cancela.</P>
          <H2 id="ayuntamientos">Entrar en un ayuntamiento sin conocer a nadie</H2>
          <P>Por debajo de {CONTRATO_MENOR.tope} sin IVA, un ayuntamiento puede contratar un servicio directamente, sin sacar un concurso (<A href={CONTRATO_MENOR.url}>artículo 118 de la Ley de Contratos</A>). Casi todas las discos móviles de pueblo caben ahí.</P>
          <P>Y se puede mirar cuánto pagan, porque es público. Turégano, en Segovia, adjudicó una noche de disco móvil por <A href={TUREGANO.url}>{TUREGANO.discoMovil}</A>. Albocàsser, en Castellón, pagó <A href={ALBOCASSER.url}>{ALBOCASSER.discoOchoNoches}</A> por ocho noches seguidas de agosto. Las dos cifras van sin IVA.</P>
          <P>Escribe a la concejalía de fiestas entre enero y marzo, que es cuando cierran el programa. Una página: foto del montaje, metros cuadrados que cubres, potencia, qué necesitas de luz y dos pueblos donde ya hayas estado.</P>
          <Invitacion color={C} titulo="Que te encuentren por zona" texto="Pon tu vídeo, tus tres propuestas y hasta dónde te desplazas. Las solicitudes de tu zona te llegan al perfil." boton="Crear mi perfil de disco móvil" href="/auth?mode=register&role=disco-movil" />
        </> },
        { id: 'busco', titulo: 'Busco disco móvil', Icon: CalendarHeart, color: '#0F766E', indice: [{ id: 'preguntar', label: 'Qué preguntar antes de reservar' }], contenido: <>
          <H2 id="preguntar">Qué preguntar antes de reservar</H2>
          <Lista color="#0F766E" filas={[
            { que: 'El vídeo', como: 'Pide uno grabado en un sitio parecido al tuyo. Un patio con sesenta personas no se parece a una plaza con quinientas.' },
            { que: 'El equipo', como: 'Cuántos altavoces, si lleva graves aparte y qué hace si algo se estropea a mitad de noche.' },
            { que: 'La luz', como: 'Qué enchufe necesita. En una finca o en una plaza esto se pregunta antes, no el sábado.' },
            { que: 'El final', como: 'A qué hora acaba, cuánto cuesta alargar y hasta qué hora deja poner música el sitio.' },
          ]} />
          <P>En el directorio de XPEAK puedes guardar hasta ocho profesionales con el botón «+». Se quedan en «Mi evento» y les escribes a todos con un solo formulario.</P>
          <Invitacion color="#0F766E" titulo="Mira quién trabaja en tu zona" texto="Con su vídeo, lo que llevan y desde dónde se desplazan." boton="Ver discos móviles" href="/directorio/disco-movil" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué diferencia hay entre DJ y disco móvil?', a: 'El DJ pone la música y a veces el equipo. La disco móvil llega con todo: DJ, sonido, luces y efectos, lista para montar la fiesta donde no hay nada.' },
        { q: '¿Qué eventos contratan más disco móvil?', a: 'Comuniones, bodas, fiestas de pueblo y verbenas, y cumpleaños o fiestas privadas grandes.' },
        { q: '¿Cuánto se cobra por una noche de disco móvil?', a: `Las ${DISCO_MOVIL.n} discos móviles con precio publicado en XPEAK salen por ${rangoDiscoMovil(5)} las cinco horas. Con más potencia, pantallas o dos técnicos, sube.` },
        { q: '¿Cómo consigo más eventos?', a: 'Con un vídeo que suene bien, un precio cerrado por tipo de evento y presencia donde busca la gente de tu zona. Los ayuntamientos se trabajan en invierno, las comuniones a partir de octubre y las bodas durante todo el año.' },
      ]}
      sigue={<>Sigue con <A href="/blog/disco-movil-para-comuniones">disco móvil para comuniones</A> o con <A href="/blog/disco-movil-verbenas-fiestas-pueblo">disco móvil para verbenas y fiestas de pueblo</A>.</>} tag="DJ"
    >
      <P>Quien busca disco móvil no sabe de vatios ni de cajas activas. Sabe que tiene una fecha, un sitio sin equipo y miedo a que la gente se quede sentada. <S>Lo que compra es no tener que preocuparse</S>, y eso se enseña en un vídeo mucho mejor que en una lista de material.</P>
      <H2 id="video">Cómo grabar un vídeo que suene a ti</H2>
      <P>El truco está en separar imagen y sonido. La imagen, con cualquier móvil. El sonido, desde la mesa.</P>
      <Lista color={C} filas={[
        { que: 'El sonido', como: 'Saca un cable de la salida de grabación de la mesa a una grabadora pequeña o a otro móvil con adaptador. Déjalo grabando toda la noche.' },
        { que: 'Una palmada', como: 'Da una palmada delante de la cámara antes de empezar. Luego, al montar, haces coincidir el golpe con el pico del audio y ya van juntos.' },
        { que: 'El ambiente', como: 'Mezcla por debajo un poco del sonido del móvil. Si no se oye a la gente, parece un videoclip y no una fiesta.' },
        { que: 'El plano', como: 'Uno desde la cabina con la pista llena, otro desde el fondo con todo el montaje y uno de día, con el equipo recogido y sin cables por medio.' },
        { que: 'La duración', como: 'Cuarenta segundos. Que la primera imagen sea la pista llena, no tu logotipo.' },
      ]} />
      <P>Antes de publicarlo, pide permiso a quien salga reconocible y no enseñes a niños: en una comunión, graba de espaldas o solo el montaje.</P>
      <FotoGrande foto={foto('disco-2', 'Un DJ levanta los brazos y anima al público desde la cabina')} pie="Desde detrás de la cabina se ve lo que quiere ver el cliente: gente que responde." />
      <Cifra n={rangoDiscoMovil(5)} color={C}>Lo que cobran por una noche de cinco horas las {DISCO_MOVIL.n} discos móviles que publican su tarifa en XPEAK.</Cifra>
      <H2 id="meses">A quién llamar cada mes</H2>
      <P>El teléfono suena en verano, pero el verano se vende en invierno. <S>Quien llama en junio ya busca un hueco que ha dejado otro.</S></P>
      <Lista color={C} filas={[
        { que: 'Enero a marzo', como: 'Ayuntamientos y peñas, que están cerrando el programa. También los novios que se casan ese mismo año.' },
        { que: 'Abril a junio', como: 'Comuniones y fines de curso. Visita los restaurantes que las sirven: si el dueño tiene tu teléfono, lo da él.' },
        { que: 'Julio a septiembre', como: 'Trabajas y grabas. Es cuando se hace el vídeo que te venderá el resto del año.' },
        { que: 'Octubre a diciembre', como: 'Cenas de empresa y Nochevieja. Y las familias que ya tienen fecha de comunión para la primavera.' },
      ]} />
    </GuiaRevista>
  );
}
