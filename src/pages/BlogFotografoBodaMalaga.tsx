import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';

const path = '/blog/fotografo-boda-malaga';
const C = '#0E7490';

export default function BlogFotografoBodaMalaga() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Málaga" slug="malaga" publicada="2026-06-03" color={C}
      titulo="Fotógrafo para bodas en Málaga: precio y guía 2027" h1="Fotógrafo para bodas en Málaga y la Costa del Sol: precio y consejos"
      metaDesc="Precio medio de un fotógrafo de boda en Málaga con su fuente, qué cuentan los kilómetros en la Costa del Sol y cómo elegir la hora de las fotos en la playa."
      entradilla="Te casas en Ronda, te vistes en Málaga y cenas en Marbella. El fotógrafo también conduce, y eso está en el precio."
      foto={COMMONS.malagaTarde('El puerto de Málaga y la Farola con la última luz de la tarde', '70% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Málaga', lat: 36.72, lon: -4.42 }} color="#164E63" foto={COMMONS.malagaDia('La Malagueta, el puerto y el mar desde arriba', '55% 50%')} mes={8} hora={13 * 60}
        titulo="El mar brilla dos veces" intro="A mediodía el agua deslumbra y todo el mundo entorna los ojos. Hacia el final se pone de cobre. Elige." escapada="a la orilla" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'kilometros', label: 'Los kilómetros' }, { id: 'playa', label: 'Fotos en la playa' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Antes de reservar' }], titulo: 'Mira quién trabaja en tu zona', texto: 'Dile el pueblo, no solo la provincia, y te dirá si va y por cuánto.', contenido: <>
        <H2 id="elegir">Antes de reservar</H2>
        <Lista color={C} filas={[
          { que: 'El recorrido', como: 'Dale las tres direcciones: donde os vestís, donde os casáis y donde cenáis. Con eso el presupuesto ya es de verdad.' },
          { que: 'El idioma', como: 'Si media familia viene de fuera, pregúntale si puede colocar a un grupo en inglés. Son diez minutos menos de lío.' },
          { que: 'El sustituto', como: 'Qué pasa si se pone malo. Quien trabaja en serio tiene a alguien a quien llamar.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Di hasta dónde llegas', texto: 'Con tu zona y tu tarifa puestas, te escriben los que te cuadran.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Pon por escrito cuántos kilómetros van incluidos y cuánto vale el resto. De Nerja a Estepona hay más de ciento treinta, y no es lo mismo volver a casa a las tres que a las cinco.</P>
        <P>Si trabajas con parejas extranjeras, ten el contrato en los dos idiomas y un reportaje completo de una boda suya. Te contratan por videollamada, sin haberte visto nunca.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Málaga?', a: 'La media de la provincia, publicada por boda.es en octubre de 2026, está en el artículo. En la Costa del Sol pregunta siempre por el desplazamiento y por la hora de salida.' },
        { q: '¿Se pueden hacer fotos de boda en la playa?', a: 'Un paseo de la pareja con el fotógrafo no suele dar problemas. Montar sillas, arco o altavoces es otra cosa: necesita autorización, y se pide con meses.' },
        { q: '¿Puede volar un dron en la boda?', a: 'Solo con un piloto registrado, seguro y respetando las zonas donde no se puede volar. Cerca del aeropuerto de Málaga hay muchas limitaciones. Que te lo confirme él para tu dirección exacta.' },
        { q: '¿El sol se pone sobre el mar en Málaga?', a: 'No contéis con ello. La costa mira al sur y en verano el sol se esconde por tierra, detrás de los montes. Lo bonito es la luz de lado que deja en la orilla.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué incluye un fotógrafo de boda</A> o mira <A href="/blog/fotografo-boda-granada">las fotos en la Alhambra</A>.</>}
    >
      <P>Pedir «un fotógrafo en Málaga» es pedir poco. Puede ser un chiringuito en Marbella, un cortijo en Antequera o una iglesia de la capital. <S>Lo que más cambia el precio es el mapa</S>.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Málaga</H2>
      <Precio ciudad="Málaga" provincia="Málaga" color={C} extras={[
        { id: 'dron', como: 'Lo piden mucho en fincas con vistas. Que te enseñe el permiso y el seguro.' },
        { id: 'video', como: 'Un resumen de tres minutos es lo que vais a enseñar. El de una hora, no.' },
        { id: 'segundo', como: 'Si os vestís en dos hoteles, no hay otra manera de estar en los dos.' },
      ]} />
      <H2 id="kilometros">Los kilómetros</H2>
      <Lista color={C} filas={[
        { que: 'La capital', como: 'Todo cerca. El problema es aparcar en el centro: id andando a las fotos y dejad el coche en la cena.' },
        { que: 'La costa', como: 'En agosto la autovía va llena. Sumad media hora a lo que diga el mapa.' },
        { que: 'El interior', como: 'Ronda, Antequera, la Axarquía. Son carreteras de curvas y de noche. Pregunta si el fotógrafo se queda a dormir y quién paga esa habitación.' },
      ]} />
      <FotoGrande foto={COMMONS.malagaMuelle('Edificios de La Malagueta reflejados en el agua del puerto')} pie="El puerto, a última hora. El agua quieta hace de espejo." />
      <H2 id="playa">Fotos en la playa</H2>
      <P>Entre semana y en septiembre, la playa es vuestra. Un sábado de agosto a las ocho hay sombrillas, pelotas y un señor con una nevera que va a salir en la foto.</P>
      <P>Buscad un trozo sin hamacas, quitaos los zapatos y poneos de lado al sol. Y si el vestido es largo, asumid que se va a mojar: las mejores fotos vienen después de asumirlo.</P>
    </ArticuloFotografo>
  );
}
