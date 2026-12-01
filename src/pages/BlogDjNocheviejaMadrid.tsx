import BlogNavidad, { Seccion, Tarjetas } from '@/components/blog/BlogNavidad';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';

// 1 dic 2026. Cifras: tarifas por hora que publican los DJs de Madrid en XPEAK
// (20 perfiles con tarifa, consulta del 1 dic 2026), media de Cronoshare para
// España y entradas de cotillón de la Guía del Ocio. Nada inventado.
const NOTA = 'Tarifa por hora: lo que publican 20 DJs de Madrid en XPEAK (diciembre de 2026); la franja es la mitad central, la mediana es 62,5 €/h. Media con equipo: Cronoshare, para toda España y todo el año, no solo Nochevieja. Entradas: Guía del Ocio de Madrid. En Nochevieja muchos profesionales suben la tarifa: pide siempre el presupuesto cerrado por escrito.';

export default function BlogDjNocheviejaMadrid() {
  return (
    <BlogNavidad
      slug="/blog/dj-nochevieja-fiesta-privada-madrid"
      title="DJ para una fiesta privada de Nochevieja en Madrid: precio | XPEAK"
      metaDesc="Cuánto cuesta un DJ para una fiesta privada de Nochevieja en Madrid, en casa, una finca o un local. Tarifas reales por hora, qué incluye y qué preguntar antes de cerrar."
      h1="DJ para una fiesta privada de Nochevieja en Madrid: cuánto cuesta"
      entradilla="Si este año la Nochevieja es en casa, en una finca o en un local alquilado, esto es lo que cobra un DJ en Madrid y lo que conviene dejar atado antes del 31."
      migas="DJ para Nochevieja en Madrid"
      fecha="1 diciembre 2026" fechaIso="2026-12-01" antetitulo="Nochevieja · XPEAK Blog"
      servicio="DJ" tipoEvento="Navidad / Nochevieja"
      ctaTitulo="¿Buscas DJ para tu Nochevieja en Madrid?"
      ctaTexto="Cuéntanos dónde es, cuántos seréis y a qué hora empieza la fiesta. Te llegan propuestas de DJs de Madrid, sin registrarte."
      precios={{ titulo: 'Cuánto cuesta un DJ en Madrid', nota: NOTA, filas: [
        { tipo: 'DJ por horas (tarifa en XPEAK)', precio: '47-83 €/h', incluye: 'Lo que publican los DJs de Madrid en su ficha. El equipo de sonido puede ir aparte' },
        { tipo: 'DJ con equipo, media en España', precio: '350-500 €', incluye: 'Media de 425 € según Cronoshare, para una sesión normal' },
        { tipo: 'Entrada a un cotillón en discoteca', precio: '50-200 €/persona', incluye: 'Para comparar: es lo que cuesta salir en Madrid esa noche' },
      ] }}
      faqs={[
        { q: '¿Cuánto cobra un DJ por hora en Madrid?', a: 'Los DJs de Madrid que publican tarifa en XPEAK cobran sobre todo entre 47 y 83 euros la hora, con una mediana de 62,5 euros. En Nochevieja muchos la suben, así que pide el precio de esa noche en concreto.' },
        { q: '¿Sale más barato un DJ que ir de cotillón?', a: 'Depende de cuántos seáis. Las entradas de cotillón en Madrid van de unos 50 a 200 euros por persona. Con un grupo de 15, solo las entradas suman entre 750 y 3.000 euros; un DJ para la fiesta en casa o en un local suele quedarse por debajo, aunque tengáis que poner la bebida y el sitio.' },
        { q: '¿Cuántas horas se contrata un DJ en Nochevieja?', a: 'Lo habitual es empezar después de las uvas y pinchar entre 4 y 5 horas. Si queréis música también durante la cena, dilo al pedir presupuesto, porque son horas extra.' },
        { q: '¿El equipo de sonido va incluido?', a: 'No siempre. Algunos DJs dan el precio solo de la sesión y el equipo va aparte. Pregunta si incluye altavoces, mesa, micro para las uvas y luces, y quién lo monta y lo recoge.' },
      ]}>
      <Seccion titulo="Qué preguntar antes de cerrar">
        <Tarjetas items={[
          { t: 'Hora de llegada y de fin', d: 'Si tiene que estar montado antes de las uvas, que llegue con tiempo. Y deja claro hasta qué hora pincha y cuánto cuesta la hora extra si la fiesta se alarga.' },
          { t: 'Qué incluye el precio', d: 'Sonido, luces, micro para dar las campanadas y desplazamiento. En Nochevieja el desplazamiento puede subir porque hay menos transporte y más tráfico.' },
          { t: 'El espacio y los vecinos', d: 'En casa o en un local, pregunta antes hasta qué hora se puede tener música alta. Un buen DJ ajusta el volumen, pero el horario lo marca el sitio.' },
          { t: 'Qué música os gusta', d: 'Pásale una lista corta de canciones que no pueden faltar y otra de las que no queréis oír. En una fiesta con varias edades, pide un DJ que pinche de todo.' },
        ]} />
      </Seccion>
      <Seccion titulo="Si vas tarde">
        <p>Diciembre es temporada alta y la noche del 31 es la más pedida del año. Pide presupuesto a varios DJs a la vez en lugar de ir uno por uno: el que contesta antes suele ser el que tiene la fecha libre.</p>
        <p>Si no encuentras DJ con equipo, otra opción es alquilar el sonido por un lado y contratar al DJ por horas. A veces sale mejor de precio y amplía las opciones.</p>
      </Seccion>
      <div className="my-10"><KomvoBanner origen="blog" /></div>
    </BlogNavidad>
  );
}
