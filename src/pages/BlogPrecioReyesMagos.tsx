import BlogNavidad, { Seccion, Tarjetas } from '@/components/blog/BlogNavidad';

const NOTA = 'Rangos que publican agencias y profesionales en España (consultados en diciembre de 2026). El desplazamiento, el trono y los regalos suelen ir aparte. Pide siempre el presupuesto cerrado por escrito.';

export default function BlogPrecioReyesMagos() {
  return (
    <BlogNavidad
      slug="/blog/precio-reyes-magos-domicilio"
      title="Cuánto cuesta contratar a los Reyes Magos en 2027 | XPEAK"
      metaDesc="Precio de los Reyes Magos a domicilio, en colegios y en empresas. Un Rey, los tres con paje, visitas cortas y eventos largos. Cuándo reservar y qué preguntar."
      h1="Cuánto cuesta contratar a los Reyes Magos (2027)"
      entradilla="Precios orientativos para una visita a casa, un colegio o una fiesta de empresa, qué entra en el precio y por qué conviene reservar antes de Nochebuena."
      migas="Precio Reyes Magos"
      fecha="1 diciembre 2026" fechaIso="2026-12-01" antetitulo="Noche de Reyes · XPEAK Blog"
      servicio="Papá Noel / Reyes Magos" tipoEvento="Navidad / Nochevieja"
      ctaTitulo="¿Quieres a Sus Majestades en tu casa o en tu evento?"
      ctaTexto="Cuéntanos fecha, ciudad y cuántos niños habrá. Te llegan propuestas de Reyes Magos de tu zona, sin registrarte."
      precios={{ titulo: 'Precios de los Reyes Magos', nota: NOTA, filas: [
        { tipo: 'Un Rey Mago, visita corta a domicilio (30-60 min)', precio: '175-300 €', incluye: 'Traje completo, entrega de regalos y fotos con los niños' },
        { tipo: 'Los tres Reyes a domicilio', precio: '430-600 €', incluye: 'Melchor, Gaspar y Baltasar, entrega de regalos y fotos' },
        { tipo: 'Los tres Reyes con paje', precio: 'desde 600 €', incluye: 'El paje organiza la entrega y lee los nombres' },
        { tipo: 'Evento de 3-4 horas (colegio, empresa, centro comercial)', precio: '600-900 €', incluye: 'Recepción de cartas, fotos y reparto de regalos' },
      ] }}
      faqs={[
        { q: '¿Cuánto cuesta que los Reyes Magos vengan a casa?', a: 'Un solo Rey Mago para una visita de 30 a 60 minutos suele costar entre 175 y 300 euros. Los tres Reyes juntos rondan los 430 a 600 euros, y con paje se pasa de 600. El desplazamiento suele ir aparte.' },
        { q: '¿Con cuánta antelación hay que reservar a los Reyes Magos?', a: 'La tarde del 5 de enero y la mañana del 6 son las horas que más se piden y se llenan antes. Lo sensato es reservar en diciembre, mejor antes de Nochebuena. Para colegios y empresas, que suelen hacerlo antes de las vacaciones, conviene cerrarlo a finales de noviembre o principios de diciembre.' },
        { q: '¿Se puede contratar solo a Baltasar?', a: 'Sí. Muchos niños tienen un Rey favorito y es habitual contratar solo a uno. Si quieres a Baltasar, dilo al pedir presupuesto: es el Rey más solicitado y no todos los profesionales lo hacen.' },
        { q: '¿Qué hay que preparar antes de la visita?', a: 'Los regalos envueltos y con el nombre de cada niño, una lista con los nombres y algún detalle de cada uno (lo que ha pedido, cómo se ha portado) y un sitio donde sentarse. Con eso la visita parece mágica de verdad.' },
      ]}>
      <Seccion titulo="Qué cambia el precio">
        <Tarjetas items={[
          { t: 'Cuántos Reyes vienen', d: 'Un solo Rey es lo más barato. Los tres juntos multiplican trajes, maquillaje y coordinación, y el precio sube en consonancia.' },
          { t: 'El día y la hora', d: 'La tarde del 5 de enero es la hora punta del año. Ese día los precios son los más altos y la agenda se llena primero. Una visita el 3 o el 4 de enero sale mejor de precio y con más opciones.' },
          { t: 'La duración', d: 'Una visita a casa dura de 30 a 60 minutos. Un evento en un colegio, una empresa o un centro comercial ocupa de 3 a 4 horas y se presupuesta como jornada.' },
          { t: 'Los extras', d: 'Paje, trono, sacas de regalos, fotógrafo o maquillaje de calidad para Baltasar. Pregunta qué está incluido antes de comparar presupuestos.' },
        ]} />
      </Seccion>
      <Seccion titulo="Cómo elegir bien a tus Reyes">
        <p>Pide fotos reales con el traje, no imágenes de catálogo. La barba, la corona y la tela del manto se notan mucho de cerca, y los niños se fijan en todo.</p>
        <p>Pregunta si tienen experiencia con niños pequeños. Un buen Rey sabe agacharse a su altura, hablar despacio y no asustar a los que lloran la primera vez.</p>
        <p>Deja por escrito la hora de llegada con un margen. La tarde del 5 hay muchas visitas seguidas y un retraso de veinte minutos es normal; mejor saberlo antes.</p>
      </Seccion>
    </BlogNavidad>
  );
}
