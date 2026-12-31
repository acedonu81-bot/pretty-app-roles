import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';

const path = '/blog/fotografo-boda-valencia';
const C = '#C2410C';

export default function BlogFotografoBodaValencia() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Valencia" slug="valencia" publicada="2026-06-03" color={C}
      titulo="Fotógrafo para bodas en Valencia: precio y guía 2027" h1="Fotógrafo para bodas en Valencia: precio y la foto de la Albufera"
      metaDesc="Precio medio de un fotógrafo de boda en Valencia con su fuente, cómo hacer las fotos al atardecer en la Albufera y en qué época hay arroz, agua o Fallas."
      entradilla="El sol sale por la Malvarrosa y se pone en la Albufera. Elige lado, porque a los dos no llegáis."
      foto={COMMONS.valenciaNoche('La plaza de la Virgen de Valencia con las farolas encendidas y el cielo azul', '35% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Valencia', lat: 39.47, lon: -0.38 }} color="#7C2D12" foto={COMMONS.valenciaDia('La basílica y la fuente de la plaza de la Virgen, en Valencia', '50% 40%')} hora={17 * 60}
        titulo="Hay que estar antes de que toque el agua" intro="En la Albufera el sol se pone sobre el lago y dura muy poco. Mira a qué hora saldríais y cuenta el viaje." escapada="a la Albufera" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'albufera', label: 'La foto de la Albufera' }, { id: 'epoca', label: 'Qué hay en cada época' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué preguntarle' }], titulo: 'Encuentra a quien te haga esa foto', texto: 'Mira reportajes y tarifas de Valencia y escríbele con la fecha.', contenido: <>
        <H2 id="elegir">Qué preguntarle</H2>
        <Lista color={C} filas={[
          { que: 'La barca', como: 'Si os la busca él o la lleváis vosotros. Y qué pasa si ese día hace viento.' },
          { que: 'La mascletà', como: 'Si hay petardos, a qué hora y dónde se pone. Un fotógrafo que no lo sabe sale corriendo, y no hacia la foto.' },
          { que: 'La paella', como: 'Si os la hacen delante, quiere saberlo. Es la mejor foto del cóctel y dura cinco minutos.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Que te encuentren en Valencia', texto: 'Reportajes, tarifa y pueblos a los que vas, en un enlace.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Todos tenéis la foto de la Albufera. Enseña también lo difícil: un salón de banquetes a la una de la madrugada, una iglesia oscura, los abuelos bailando.</P>
        <P>Hazte amigo de un barquero. Que te guarde sitio un sábado de junio vale más que un objetivo nuevo.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Valencia?', a: 'La media de la provincia, según boda.es en octubre de 2026, está en el artículo. Está algo por debajo de la española. Álbum, vídeo y segundo fotógrafo suelen ir aparte.' },
        { q: '¿Cómo se hacen fotos de boda en la Albufera?', a: 'Desde un embarcadero o en barca. Hay paseos en barca con precio por persona o por barca entera: resérvala para vosotros y para la hora en que se pone el sol ese día.' },
        { q: '¿Es buena idea casarse en Fallas?', a: 'Si os gusta el ruido, sí. El centro se corta al tráfico, los hoteles se llenan y cuesta llegar a cualquier sitio. El fotógrafo tiene que saberlo desde el principio.' },
        { q: '¿Dónde hacer fotos en la ciudad?', a: 'La plaza de la Virgen y el Carmen de noche, el cauce del Turia por la tarde y la Ciudad de las Artes si os gusta lo moderno. En esta última, pregunta antes si vais con equipo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué estilo de fotógrafo te pega</A> o mira <A href="/blog/fotografo-boda-alicante">las bodas en Alicante</A>.</>}
    >
      <P>Todas las parejas de Valencia preguntan por la misma foto: los dos en una barca, el cielo naranja y ni una ola. <S>Se puede tener, si alguien ha mirado el reloj antes</S>.</P>
      <H2 id="albufera">La foto de la Albufera</H2>
      <FotoGrande foto={COMMONS.albufera('Dos barcas con gente en la Albufera, a contraluz, con el sol a punto de ponerse')} pie="Así es. Dura lo que ves: unos minutos." />
      <Lista color={C} filas={[
        { que: 'Con barca', como: 'Reservada para vosotros y con el barquero avisado de que hay un vestido. Subid descalzos.' },
        { que: 'Sin barca', como: 'Desde un embarcadero sale casi igual y no os mareáis. Llegad con media hora de sobra: los sábados hay cola de curiosos.' },
        { que: 'Otro día', como: 'Si la boda es en la ciudad, ir y volver os cuesta el cóctel. Dejadla para la preboda o para la semana siguiente.' },
      ]} />
      <P>Llevad repelente. Nadie lo cuenta, y los mosquitos llegan justo a esa hora.</P>
      <H2 id="epoca">Qué hay en cada época</H2>
      <Lista color={C} filas={[
        { que: 'Marzo', como: 'Fallas. Pólvora, calles cortadas y mucho ambiente. O lo aprovecháis o cambiáis de mes.' },
        { que: 'Junio', como: 'Los arrozales están verdes y el sol se pone pasadas las nueve y media.' },
        { que: 'Septiembre', como: 'El arroz se pone amarillo y empieza la siega. También es cuando más llueve de golpe: tened un plan bajo techo.' },
        { que: 'Invierno', como: 'Campos inundados que hacen de espejo. Frío y nadie. Una maravilla para dos valientes.' },
      ]} />
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Valencia</H2>
      <Precio ciudad="Valencia" provincia="Valencia" color={C} extras={[
        { id: 'preboda', como: 'Aquí, la excusa perfecta para la Albufera.' },
        { id: 'video', como: 'Si hay traca, se merece sonido.' },
        { id: 'album', como: 'Pregunta el precio de los pequeños para los padres.' },
      ]} />
    </ArticuloFotografo>
  );
}
