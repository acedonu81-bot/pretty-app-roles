import BlogNavidad, { Seccion, Tarjetas } from '@/components/blog/BlogNavidad';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';

const NOTA = 'Rangos que publican profesionales, agencias y locales de Madrid (consultados en diciembre de 2026). Diciembre es temporada alta y algunos precios suben. Pide siempre el presupuesto cerrado por escrito.';

export default function BlogCenaNavidadEmpresaMadrid() {
  return (
    <BlogNavidad
      slug="/blog/que-contratar-cena-navidad-empresa-madrid"
      title="Qué contratar para la cena de Navidad de empresa en Madrid | XPEAK"
      metaDesc="DJ, mago, camareros o show: qué contratar para la cena de Navidad de tu empresa en Madrid, cuánto cuesta cada cosa y cuándo reservar."
      h1="Qué contratar para la cena de Navidad de empresa en Madrid"
      entradilla="Lo que de verdad anima una cena de empresa, cuánto cuesta en Madrid y cómo organizarlo aunque vayas tarde."
      migas="Cena de Navidad de empresa en Madrid"
      fecha="1 diciembre 2026" fechaIso="2026-12-01" antetitulo="Cena de empresa · XPEAK Blog"
      servicio="DJ" tipoEvento="Cena de empresa"
      ctaTitulo="Organiza la cena de Navidad de tu empresa"
      ctaTexto="Dinos fecha, número de personas y qué necesitas. Te llegan propuestas de DJs, animación y camareros de Madrid, sin registrarte."
      precios={{ titulo: 'Cuánto cuesta cada cosa en Madrid', nota: NOTA, filas: [
        { tipo: 'DJ con equipo de sonido', precio: '200-650 €', incluye: 'Música para la cena y el baile, de 3 a 4 horas' },
        { tipo: 'Mago para la sobremesa', precio: '500-750 €', incluye: 'Show de 35 a 45 minutos o magia de cerca por las mesas' },
        { tipo: 'Pack de animación temático', precio: '1.500-2.000 €', incluye: 'Show completo con varios artistas y guion' },
        { tipo: 'Restaurante con espectáculo y barra libre', precio: '55-95 €/persona', incluye: 'Cena, copas y animación en el local' },
      ] }}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una cena de empresa en Madrid?', a: 'Entre 200 y 650 euros por 3 o 4 horas con equipo de sonido incluido. La media que publican las plataformas de Madrid ronda los 420 euros. Los viernes y sábados de diciembre son los días más caros.' },
        { q: '¿Qué es lo más barato para animar una cena de empresa?', a: 'Un DJ con su equipo es la opción con mejor relación entre precio y ambiente: pone música durante la cena y luego lleva el baile. Si el local ya tiene sonido, el precio baja.' },
        { q: '¿Con cuánta antelación hay que reservar?', a: 'Para los viernes de diciembre, cuanto antes. Con una o dos semanas aún hay profesionales libres, sobre todo entre semana. Si vas tarde, sé flexible con el día y pide presupuesto a varios a la vez.' },
        { q: '¿Hace falta contratar camareros si la cena es en la oficina?', a: 'Sí, a partir de unas 20 personas. Un camarero puede atender a unas 15 o 20 personas en un cóctel. Así nadie del equipo se pasa la noche sirviendo.' },
      ]}>
      <Seccion titulo="Qué contratar según tu cena">
        <Tarjetas items={[
          { t: 'Cena en restaurante y luego baile', d: 'Un DJ es lo esencial. Pregunta al restaurante si tiene equipo de sonido y si deja traer DJ propio, porque algunos solo permiten el suyo.' },
          { t: 'Cena en la oficina o un espacio alquilado', d: 'Catering, camareros y DJ. Es la opción que más controlas y la que mejor sale de precio para grupos medianos.' },
          { t: 'Equipo que no suele bailar', d: 'Un mago en la sobremesa o un show corto rompe el hielo mejor que la música. Funciona muy bien con equipos de oficina.' },
          { t: 'Cena con familias o niños', d: 'Un mago de cerca o un animador para los peques mientras los mayores cenan. Así la sobremesa se alarga sin que nadie se aburra.' },
        ]} />
      </Seccion>
      <Seccion titulo="Si vas tarde">
        <p>Mueve la cena a un jueves o a la primera semana de enero. Hay más profesionales libres, los locales están más tranquilos y a menudo sale mejor de precio.</p>
        <p>Pide presupuesto a varios a la vez en lugar de ir uno por uno. En diciembre las agendas se llenan en días, y el que contesta antes suele ser el que tiene hueco.</p>
        <p>Cierra por escrito la hora de llegada, la duración y qué incluye cada servicio. Con eso evitas el clásico "el equipo de sonido iba aparte".</p>
      </Seccion>
      <div className="my-10"><KomvoBanner origen="blog" /></div>
    </BlogNavidad>
  );
}
