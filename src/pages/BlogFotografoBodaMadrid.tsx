import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';

const path = '/blog/fotografo-boda-madrid';
const C = '#B91C1C';

export default function BlogFotografoBodaMadrid() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Madrid" slug="madrid" publicada="2026-06-02" color={C}
      titulo="Fotógrafo para bodas en Madrid: precio y guía 2027" h1="Fotógrafo para bodas en Madrid: cuánto cuesta y cómo ganar tiempo"
      metaDesc="Precio medio y rango de un fotógrafo de boda en Madrid con su fuente, cuánto tiempo se come el tráfico y dónde hacer las fotos de pareja sin perder el cóctel."
      entradilla="Entre la iglesia y la finca hay una M-30. Las fotos de pareja caben ahí en medio, o no caben."
      foto={COMMONS.madridCristal('El Palacio de Cristal del Retiro en otoño, con el lago delante', '50% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Madrid', lat: 40.42, lon: -3.7 }} color="#7F1D1D" foto={COMMONS.madridRetiro('Barcas en el estanque del Retiro, delante del monumento a Alfonso XII', '60% 45%')} mes={9} hora={17 * 60 + 30}
        titulo="En octubre se hace de noche en el atasco" intro="Pon tu mes y tu hora, y réstale lo que tardéis en llegar. Lo que quede es lo que tenéis para las fotos." escapada="al parque más cercano" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'trafico', label: 'El tiempo que no tenéis' }, { id: 'sitios', label: 'Dónde hacer las fotos' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Tres correos y listo' }], titulo: 'Fecha, zona y horas', texto: 'Con eso ya te pueden contestar con un precio de verdad.', contenido: <>
        <H2 id="elegir">Tres correos y listo</H2>
        <P>No escribas a veinte. Elige tres que te gusten y mándales lo mismo: fecha, dónde os vestís, dónde es la boda, dónde se cena, cuántos sois y hasta qué hora lo queréis.</P>
        <Lista color={C} filas={[
          { que: 'El que contesta', como: 'Fíjate en si ha leído lo que has puesto o te ha pegado una lista de tarifas.' },
          { que: 'El que enseña', como: 'Pide una boda entera en un sitio parecido al tuyo. Un salón de hotel sin ventanas no se parece a una finca.' },
          { que: 'El que firma', como: 'Contrato con fecha, horas, nombre de quien va, señal y día de entrega. Sin eso no hay reserva.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Tu tarifa y tu trabajo, juntos', texto: 'Quien busca en Madrid compara muchos. Pónselo fácil.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Di tu precio o al menos desde cuánto. Con tanta oferta, quien no lo pone se queda fuera de la lista de tres.</P>
        <P>Manda a los novios un horario con los traslados metidos: «18:30 salís, 18:50 coche, 19:30 llegáis». Casi nadie se lo ha hecho, y a partir de ahí mandas tú en el reloj.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Madrid?', a: 'La provincia tiene la media más alta de las que publicó boda.es en octubre de 2026, y el rango es muy ancho. Las dos cifras están en el artículo.' },
        { q: '¿Dónde hacer fotos de boda en Madrid?', a: 'El Retiro, el parque del Oeste, el entorno del Palacio Real y el Madrid de los Austrias son los clásicos. Elige el que te pille de camino entre la ceremonia y la cena.' },
        { q: '¿Hace falta permiso para hacer fotos en el Retiro?', a: 'Es un parque municipal con mucho uso. Para una sesión con equipo, consulta antes al Ayuntamiento. Un paseo con una cámara es otra cosa.' },
        { q: '¿Cuántas horas de fotógrafo hacen falta?', a: 'De los preparativos al primer baile suelen ser entre ocho y diez. Si el presupuesto aprieta, quita preparativos antes que baile.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">por qué ves precios tan distintos</A> o con <A href="/blog/fotografo-comunion-madrid">las comuniones en Madrid</A>.</>}
    >
      <P>En Madrid hay fotógrafos de sobra. Lo que falta es tiempo. <S>La mitad de las fotos que no se hacen es porque los novios estaban en un coche</S>.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Madrid</H2>
      <Precio ciudad="Madrid" provincia="Madrid" color={C} extras={[
        { id: 'segundo', como: 'Se adelanta a la finca mientras el otro va con vosotros. En Madrid, más útil que un dron.' },
        { id: 'album', como: 'Mira si entra. Cambia bastante la comparación.' },
        { id: 'preboda', como: 'Un domingo a primera hora por el centro, que está vacío.' },
      ]} />
      <H2 id="trafico">El tiempo que no tenéis</H2>
      <Lista color={C} filas={[
        { que: 'Un solo sitio', como: 'Una parada, no tres. Aparcar, bajar con el vestido, andar, posar y volver se come media hora aunque estéis diez minutos.' },
        { que: 'De camino', como: 'Si la finca está en la carretera de La Coruña, no bajéis al Retiro. La Casa de Campo queda a mano.' },
        { que: 'O en la finca', como: 'Llegáis, os escondéis un cuarto de hora y aparecéis en el cóctel. Es lo que mejor funciona.' },
        { que: 'Con aviso', como: 'Mirad si hay partido, carrera o manifestación ese sábado. En Madrid siempre hay algo.' },
      ]} />
      <FotoGrande foto={COMMONS.madridNoche('La Gran Vía y el edificio Metrópolis iluminados, vistos desde una azotea')} pie="La Gran Vía desde arriba. Con las luces encendidas y todavía algo de cielo." />
      <H2 id="sitios">Dónde hacer las fotos</H2>
      <P>El Retiro es bonito y está lleno. Si vais, buscad los paseos de detrás, lejos del estanque. El templo de Debod tiene el atardecer más famoso de Madrid y a esa hora hay más móviles que piedras.</P>
      <P>La azotea es la otra foto de Madrid. Muchos hoteles tienen. Si os alojáis o cenáis en uno, preguntad si podéis subir diez minutos antes de que abran al público.</P>
    </ArticuloFotografo>
  );
}
