import BlogNavidad, { Seccion, Tarjetas } from '@/components/blog/BlogNavidad';
import { MAGO, MENU_EMPRESA, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { TARIFAS_MADRID as M } from '@/data/tarifasDj';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';

const DJ4 = `${4 * M.p25}-${4 * M.p75} €`;
const NOTA = <>DJ: la mitad central de lo que publican {M.djs} DJs de Madrid en XPEAK ({M.fecha}), por 4 horas. Disco móvil: las que publican precio en XPEAK, de toda España. Mago: <a href={MAGO.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">Cronoshare</a>, para cualquier evento. Menú: dos restaurantes de Madrid en la Navidad de 2026, en <a href={MENU_EMPRESA.urlMadrid} target="_blank" rel="noopener noreferrer" className="font-bold underline">Vozpópuli</a>. En diciembre hay quien sube la tarifa: pide el presupuesto cerrado por escrito.</>;

export default function BlogCenaNavidadEmpresaMadrid() {
  return (
    <BlogNavidad
      slug="/blog/que-contratar-cena-navidad-empresa-madrid"
      title="Qué contratar para la cena de Navidad de empresa en Madrid | XPEAK"
      metaDesc="DJ, mago, camareros o show: qué contratar para la cena de Navidad de tu empresa en Madrid, cuánto cuesta cada cosa y cuándo reservar."
      h1="Qué contratar para la cena de Navidad de empresa en Madrid"
      entradilla="Lo que de verdad anima una cena de empresa, cuánto cuesta en Madrid y cómo organizarlo aunque vayas tarde."
      migas="Cena de Navidad de empresa en Madrid"
      fecha="27 diciembre 2026" fechaIso="2026-12-27" antetitulo="Cena de empresa · XPEAK Blog"
      servicio="DJ" tipoEvento="Cena de empresa"
      ctaTitulo="Organiza la cena de Navidad de tu empresa"
      ctaTexto="Dinos fecha, número de personas y qué necesitas. Te llegan propuestas de DJs, animación y camareros de Madrid, sin registrarte."
      precios={{ titulo: 'Cuánto cuesta cada cosa en Madrid', nota: NOTA, filas: [
        { tipo: 'Solo el DJ, 4 horas', precio: DJ4, incluye: 'Música para la cena y el baile, si el local tiene sonido' },
        { tipo: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4), incluye: 'El DJ con su equipo, para oficinas y espacios sin sonido' },
        { tipo: 'Mago para la sobremesa', precio: MAGO.rango, incluye: 'Magia de cerca por las mesas o un pase corto' },
        { tipo: 'Menú de empresa, por persona', precio: MENU_EMPRESA.madrid, incluye: 'Cena en restaurante, según el menú que elijas' },
      ] }}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una cena de empresa en Madrid?', a: `Solo el DJ, 4 horas salen por ${DJ4}, según la tarifa que publican ${M.djs} DJs de Madrid en XPEAK. Si el local no tiene sonido, una disco móvil sale por ${rangoDiscoMovil(4)}. Los viernes y sábados de diciembre son los días más pedidos.` },
        { q: '¿Qué es lo más barato para animar una cena de empresa?', a: `Por precio, un mago para la sobremesa: ${MAGO.rango}. Un DJ sale por algo más, ${DJ4} las 4 horas, pero cubre la cena y el baile.` },
        { q: '¿Con cuánta antelación hay que reservar?', a: 'Para los viernes de diciembre, cuanto antes. Con una o dos semanas aún hay profesionales libres, sobre todo entre semana. Si vas tarde, sé flexible con el día y pide presupuesto a varios a la vez.' },
        { q: '¿Hace falta contratar camareros si la cena es en la oficina?', a: 'Si sois más de una mesa, sí. Alguien tiene que servir, reponer y recoger, y no debería ser nadie del equipo. Pregunta al catering si los lleva incluidos.' },
      ]}>
      <Seccion titulo="Qué contratar según tu cena">
        <Tarjetas items={[
          { t: 'Cena en restaurante y luego baile', d: 'Un DJ es lo esencial. Pregunta al restaurante si tiene equipo de sonido y si deja traer DJ propio, porque algunos solo permiten el suyo.' },
          { t: 'Cena en la oficina o un espacio alquilado', d: 'Catering, camareros y DJ. Es la opción que más controlas.' },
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
