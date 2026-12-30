import { CalendarHeart, Clapperboard } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import MontaLaPelicula from '@/components/blog-guia/MontaLaPelicula';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/videografo-bodas-precio';
const C = '#1D4ED8';
/** Tarifas que publican tres estudios en su web, leídas el 30 dic 2026. */
const ROMERO = 'https://andyromerofilms.com/video-de-boda/';
const PS4 = 'https://photostudio4creativewedding.com/dossier-bodas/';
const PONS = 'https://marcpons.es/videografo-bodas-menorca/recursos/precio-videografo-boda-menorca/';

export default function BlogVideografoBodas() {
  return (
    <GuiaRevista
      path={path} titulo="Videógrafo bodas: precio y qué incluye 2027" h1="Videógrafo para bodas: precio y qué incluye el vídeo en España (2027)"
      metaDesc="Cuánto cobra un videógrafo de bodas en España, con tarifas publicadas por tres estudios: de 480 a 2.900 €. Qué incluye cada una y qué cambia frente a las fotos."
      entradilla="Grabar lo hace cualquiera con un móvil. Lo que pagas viene después, cuando alguien decide qué se queda fuera. Pruébalo con seis planos de una boda."
      publicada="2026-05-04" migas={[{ nombre: 'Bodas', href: '/blog/profesionales-bodas' }, { nombre: 'Videógrafo de bodas' }]}
      foto={foto('video-1', 'Una cámara de vídeo montada, con sus objetivos, baterías y micrófono sobre un fondo naranja')} color={C}
      pieza={<MontaLaPelicula articulo={path} />}
      indice={[{ id: 'pieza', label: 'Monta tú la película' }, { id: 'precio', label: 'Cuánto cobra' }, { id: 'incluye', label: 'Qué incluye' }, { id: 'foto', label: 'Fotos, vídeo o las dos cosas' }]}
      pregunta="¿Sales en el vídeo o lo grabas?"
      caminos={[
        { id: 'caso', titulo: 'Me caso', Icon: CalendarHeart, color: C, indice: [{ id: 'pedir', label: 'Qué pedirle antes de firmar' }, { id: 'cuando', label: 'Cuándo reservarlo' }], contenido: <>
          <H2 id="pedir">Qué pedirle antes de firmar</H2>
          <Lista color={C} filas={[
            { que: 'Una boda entera', como: 'El resumen de tres minutos siempre es bonito. Pide ver una película completa y mira si te aburres.' },
            { que: 'Que se oiga', como: 'Escucha los votos con auriculares. Si se entiende cada palabra, llevaba micro. Si se oye el viento, no.' },
            { que: 'Quién va a venir', como: 'La persona con la que hablas, no «alguien del equipo». Y si va sola o acompañada.' },
            { que: 'La música', como: 'Pregunta si la canción tiene licencia. Si no, puede que Instagram os quite el vídeo.' },
            { que: 'La fecha', como: 'Cuándo os lo da. Escrito. Y cuántos cambios podéis pedir.' },
            { que: 'Lo que sobra', como: 'Si os puede dar también las grabaciones sin montar. A tu madre le van a gustar más que la película.' },
          ]} />
          <H2 id="cuando">Cuándo reservarlo</H2>
          <P>En cuanto tengáis fecha y sitio, sobre todo si es un sábado entre mayo y octubre. Una persona solo puede grabar una boda al día. En <A href="/blog/antelacion-reservar-proveedores-boda">con cuánta antelación reservar cada cosa</A> tienes el orden completo.</P>
          <Invitacion color={C} titulo="Mira quién graba en tu zona" texto="Ve su trabajo y escríbele directamente." boton="Ver fotógrafos y videógrafos" href="/contratar-fotografo" />
        </> },
        { id: 'grabo', titulo: 'Grabo bodas', Icon: Clapperboard, color: '#9A3412', indice: [{ id: 'explicar', label: 'Cómo explicar tu precio' }], contenido: <>
          <H2 id="explicar">Cómo explicar tu precio</H2>
          <P>La pareja ve un día de trabajo. Cuéntale los otros. Cuántas horas grabas, cuántas tardas en verlo todo, en elegir, en limpiar el sonido y en igualar el color. Escríbelo con números en el presupuesto y el precio se defiende solo.</P>
          <P>Enseña el mismo minuto dos veces: recién salido de la cámara y terminado. Es lo que acabas de hacer aquí arriba. Se entiende en diez segundos y no hace falta hablar de cámaras.</P>
          <P>Y di si el precio lleva IVA en la misma línea. De los tres estudios que hemos mirado, dos lo ponen aparte.</P>
          <Invitacion color="#9A3412" titulo="Pon tu mejor minuto delante" boton="Crear mi perfil" href="/auth?mode=register&role=media" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un videógrafo de bodas en España?', a: 'En las tarifas que publican tres estudios, de 480 a 2.900 €. Una boda íntima o solo la ceremonia va de 480 a 950 €, y el día completo, de 850 a 2.900 €. Unos dan el precio con IVA y otros sin él: pregúntalo.' },
        { q: '¿Qué incluye el paquete de vídeo de boda?', a: 'Lo normal en un día completo es grabar los preparativos, la ceremonia, el banquete y el baile, y entregar una película y un tráiler corto. El dron, la segunda cámara y los vídeos en vertical para el móvil pueden ir aparte.' },
        { q: '¿Es mejor contratar fotógrafo o videógrafo para la boda?', a: 'Si solo podéis pagar una cosa, muchas parejas eligen las fotos, porque son las que se cuelgan en casa. El vídeo guarda lo que la foto no puede: las voces, los votos y cómo se movía la gente. Si vais a tener a los dos, que se conozcan o hablen antes para no estorbarse.' },
        { q: '¿Con cuánta antelación contratar el videógrafo de la boda?', a: 'En cuanto tengáis la fecha y el sitio. Para un sábado de mayo a octubre conviene moverse con un año o más; en invierno o entre semana suele haber más hueco.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">cuánto cobra un fotógrafo de boda</A>, con <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta la boda entera</A> o con <A href="/blog/tendencias-bodas">las bodas que se llevan en 2027</A>.</>} tag="Fotografía"
    >
      <Cifra n="480 a 2.900 €" color={C}>es lo que va del vídeo más sencillo al más completo en las tarifas que publican tres estudios. Leídas el 30 de diciembre de 2026.</Cifra>
      <P>Una cámara graba todo el día y vosotros vais a ver unos minutos. <S>El oficio está en lo que se tira.</S> Por eso dos presupuestos con las mismas horas de grabación pueden costar el doble uno que otro.</P>
      <H2 id="precio">Cuánto cobra un videógrafo de bodas</H2>
      <Lista color={C} filas={[
        { que: 'Boda íntima', como: <>480 € más IVA en <A href={ROMERO}>Andy Romero Films</A>. El vídeo del día entero, 850 € más IVA.</> },
        { que: 'Solo ceremonia', como: <>700 € más IVA en <A href={PONS}>Marc Pons</A>, en Menorca, con un resumen de tres minutos. Con dos personas grabando y el sonido entero, 950 €.</> },
        { que: 'Día completo', como: <>1.700 € más IVA en Marc Pons, con película de 10 a 15 minutos y tráiler. En <A href={PS4}>Photostudio 4 Creative</A> el primer paquete vale lo mismo, 1.700 €, con el IVA dentro.</> },
        { que: 'Con todo', como: '2.300 y 2.900 € los otros dos paquetes de Photostudio 4, y 2.500 € más IVA el completo de Marc Pons.' },
        { que: 'El dron', como: <>Suma entre 150 y 400 € si va aparte, según <A href={PONS}>la guía de Marc Pons</A>. Quien lo vuele tiene que estar habilitado.</> },
      ]} />
      <P>Son tres estudios, no una media de España. Sirven para saber si lo que te han pedido es normal. En la misma guía, Marc Pons dice que en Menorca se mueven entre 700 y 3.000 €.</P>
      <H2 id="incluye">Qué incluye</H2>
      <Lista color={C} filas={[
        { que: 'El tráiler', como: 'Dos o tres minutos. Es el que vais a mandar por WhatsApp y el único que verán en la oficina.' },
        { que: 'La película', como: 'De diez minutos a una hora según el estudio, con los votos, los discursos y el baile. Es la que veréis dentro de diez años.' },
        { que: 'Lo entero', como: 'La ceremonia sin cortes. No siempre va incluida. Pregúntalo si alguien de la familia no puede venir.' },
        { que: 'En vertical', como: 'Vídeos para el móvil, a veces al día siguiente. Suele hacerlos otra persona y va aparte.' },
      ]} />
      <FotoGrande foto={foto('video-2', 'Primer plano de las manos de unos novios mientras se ponen el anillo')} pie="La foto guarda el anillo. Lo que dijo mientras lo ponía, solo el vídeo." />
      <H2 id="foto">Fotos, vídeo o las dos cosas</H2>
      <P>Si hay que elegir, piensa en qué vais a mirar. Las fotos están en la pared y se ven sin querer. El vídeo hay que ponerlo, pero ahí está la voz de tu abuela.</P>
      <P>Si contratáis las dos cosas, juntadlos antes. En el altar caben dos personas trabajando si lo han hablado. Si no, salen el uno en las fotos del otro.</P>
    </GuiaRevista>
  );
}
