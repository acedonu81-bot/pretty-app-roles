import BlogNavidad, { Seccion, Tarjetas } from '@/components/blog/BlogNavidad';

const NOTA = 'Rangos que publican agencias y profesionales en España (consultados en diciembre de 2026). El desplazamiento y los regalos suelen ir aparte. Pide siempre el presupuesto cerrado por escrito.';

export default function BlogPapaNoelEmpresas() {
  return (
    <BlogNavidad
      slug="/blog/papa-noel-para-empresas"
      title="Papá Noel para empresas: precios e ideas 2026 | XPEAK"
      metaDesc="Cuánto cuesta contratar a Papá Noel para la fiesta de Navidad de tu empresa, una tienda o un evento con familias. Precios, duración e ideas que funcionan."
      h1="Papá Noel para empresas: precios e ideas (2026)"
      entradilla="Fiesta con las familias de la plantilla, visita a la oficina, campaña en tienda o cena de Navidad: lo que cuesta cada formato y cómo sacarle partido."
      migas="Papá Noel para empresas"
      fecha="1 diciembre 2026" fechaIso="2026-12-01" antetitulo="Navidad en la empresa · XPEAK Blog"
      servicio="Papá Noel / Reyes Magos" tipoEvento="Navidad / Nochevieja"
      ctaTitulo="Que Papá Noel llegue a tu empresa"
      ctaTexto="Cuéntanos fecha, ciudad y qué tienes en mente. Te llegan propuestas de profesionales de tu zona, sin registrarte."
      precios={{ titulo: 'Precios de Papá Noel para empresas', nota: NOTA, filas: [
        { tipo: 'Visita corta (30-60 min)', precio: '80-160 €', incluye: 'Entrada sorpresa, reparto de regalos y fotos' },
        { tipo: 'Evento corporativo (2-4 h)', precio: '300-600 €', incluye: 'Fiesta con familias, fotos con cada niño, reparto de regalos' },
        { tipo: 'Jornada completa o campaña en tienda', precio: 'desde 800 €', incluye: 'Varias horas de fotos y atención al público' },
      ] }}
      faqs={[
        { q: '¿Cuánto cuesta contratar a Papá Noel para una empresa?', a: 'Un evento corporativo de 2 a 4 horas suele costar entre 300 y 600 euros. Una visita corta de 30 a 60 minutos baja a 80 a 160 euros, y una jornada completa o una campaña en tienda empieza en unos 800 euros.' },
        { q: '¿Qué formato funciona mejor en una empresa?', a: 'La fiesta para los hijos de la plantilla es la que más se agradece: Papá Noel entrega un regalo a cada niño y se hace una foto con cada familia. En oficinas sin niños funciona mejor una visita corta y con humor durante la comida o el brindis.' },
        { q: '¿Cuándo hay que reservarlo?', a: 'Los fines de semana de mediados de diciembre son los más pedidos para fiestas de empresa. Con dos o tres semanas de margen hay opciones; con menos, conviene pedir presupuesto ya y ser flexible con la hora.' },
        { q: '¿Papá Noel o Reyes Magos para la fiesta de la empresa?', a: 'Si la fiesta es antes del 25 de diciembre, Papá Noel. Si la empresa celebra después de Navidad o quiere algo más tradicional en España, los Reyes Magos encajan muy bien, sobre todo los días antes del 6 de enero.' },
      ]}>
      <Seccion titulo="Ideas que funcionan">
        <Tarjetas items={[
          { t: 'Fiesta con las familias', d: 'Una sala, una merienda, Papá Noel con un saco de regalos con el nombre de cada niño y un fotógrafo. Es sencillo de montar y es lo que más recuerda la plantilla.' },
          { t: 'Entrada sorpresa en la cena', d: 'Papá Noel aparece en el postre, reparte el amigo invisible y hace un par de bromas con el equipo. Veinte minutos bastan.' },
          { t: 'Photocall en la tienda o el centro', d: 'Para comercios y centros comerciales: Papá Noel en un rincón decorado y fotos con los clientes. Atrae familias y da contenido para redes.' },
          { t: 'Visita a la oficina', d: 'Pasa por los puestos repartiendo detalles. Funciona para cerrar el año con buen ambiente sin montar un evento entero.' },
        ]} />
      </Seccion>
      <Seccion titulo="Qué dejar claro antes de contratar">
        <p>La duración exacta y qué hace en cada momento: llegada, reparto, fotos y despedida. Así no hay sorpresas en la factura.</p>
        <p>Quién compra y envuelve los regalos. Lo normal es que los ponga la empresa con el nombre de cada niño; Papá Noel solo los reparte.</p>
        <p>Si necesitas factura. Muchos profesionales trabajan como autónomos y la emiten sin problema, pero conviene preguntarlo al pedir presupuesto.</p>
      </Seccion>
    </BlogNavidad>
  );
}
