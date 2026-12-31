import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';

const path = '/blog/fotografo-boda-alicante';
const C = '#0369A1';

export default function BlogFotografoBodaAlicante() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Alicante" slug="alicante" publicada="2026-06-08" color={C}
      titulo="Fotógrafo para bodas en Alicante: precio y guía 2027" h1="Fotógrafo para bodas en Alicante: precio y fotos en la playa sin sombrillas"
      metaDesc="Cuánto cuesta un fotógrafo de boda en Alicante, cómo hacer fotos en la playa sin gente ni ojos cerrados y qué sitios de la provincia dan sombra."
      entradilla="La foto en la playa la quiere todo el mundo. También la quieren los de las sombrillas."
      foto={COMMONS.alicante('La Explanada de Alicante, con el suelo de ondas y las palmeras dando sombra', '50% 65%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Alicante', lat: 38.35, lon: -0.48 }} color="#0C4A6E" foto={COMMONS.calpe('El peñón de Ifach desde la playa, con olas', '45% 40%')} mes={7} hora={13 * 60}
        titulo="La arena también quema en las fotos" intro="La arena clara devuelve la luz hacia arriba y todo sale blanco. Prueba a retrasar la boda y mira qué pasa." escapada="a la orilla" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'playa', label: 'La playa, sin gente' }, { id: 'sombra', label: 'Sitios con sombra' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué preguntarle' }], titulo: 'Busca en tu parte de la costa', texto: 'De Dénia a Torrevieja hay un rato. Mira quién trabaja cerca y cuánto pide.', contenido: <>
        <H2 id="elegir">Qué preguntarle</H2>
        <Lista color={C} filas={[
          { que: 'Una boda de playa', como: 'Entera, con la hora de cada foto. Ahí se ve si sabe apañarse o si solo enseña las del final.' },
          { que: 'El viento', como: 'Qué hace cuando sopla. El velo es precioso volando y un problema tapándote la cara.' },
          { que: 'El verano', como: 'Si ese sábado tiene otra boda antes. En agosto pasa, y llega cansado a la tuya.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Que te vean desde Dénia hasta Torrevieja', texto: 'Tu zona, tu tarifa y tus reportajes, sin intermediarios.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Hay muchas parejas que viven fuera y organizan todo a distancia. Quieren contestaciones rápidas, un contrato claro y a alguien que conozca el sitio. Si has trabajado en su restaurante, dilo en la primera frase.</P>
        <P>Invierno es tu temporada de parejas sueltas: pedidas, aniversarios, embarazos. Playa vacía y sol a buena altura todo el día.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Alicante?', a: 'No hemos encontrado una media publicada solo para Alicante. En el artículo están la española y lo que se suele pagar por unas diez horas, con su fuente.' },
        { q: '¿Se puede hacer una sesión de boda en la playa?', a: 'Pasear por la orilla con un fotógrafo es lo normal. Si montáis algo, aunque sean cuatro sillas y un arco, hace falta autorización y se pide con meses.' },
        { q: '¿A qué hora se hacen las fotos en la playa?', a: 'Al amanecer, con el sol saliendo del mar y la playa vacía, o en la última hora de la tarde. A mediodía, solo si hay nubes.' },
        { q: '¿Qué sitios hay además de la playa?', a: 'El casco antiguo de Altea, el barrio de Santa Cruz y la Explanada en la capital, el palmeral de Elche y los viñedos del interior, hacia Novelda y Villena.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué preguntar antes de firmar</A> o mira <A href="/blog/fotografo-boda-murcia">las bodas en Murcia</A>.</>}
    >
      <P>Para una foto de playa hacen falta tres cosas: poca gente, sol bajo y zapatos en la mano. <S>De la primera no se acuerda nadie hasta que llega</S>.</P>
      <H2 id="playa">La playa, sin gente</H2>
      <FotoGrande foto={COMMONS.benidorm('La playa de Levante de Benidorm llena de sombrillas azules', '50% 60%')} pie="Benidorm en julio, a pleno día. Para bañarse, estupendo." />
      <Lista color={C} filas={[
        { que: 'Al amanecer', como: 'Aquí el sol sale del agua. Es la foto que creéis que se hace por la tarde. Otro día, sin invitados y con café.' },
        { que: 'A última hora', como: 'El sol se pone tierra adentro, así que la luz os viene por detrás de los edificios. Suave y sin guiños.' },
        { que: 'En una cala', como: 'Mirad el parte del viento y el camino de bajada. Con tacones y vestido largo hay calas que no son para vosotros.' },
        { que: 'En octubre', como: 'El agua sigue templada, no quedan hamacas y los fotógrafos tienen más fechas.' },
      ]} />
      <H2 id="sombra">Sitios con sombra</H2>
      <P>Si os casáis a la una, olvidad la arena. La Explanada tiene cuatro filas de palmeras que hacen de parasol, y el suelo de ondas ya es media foto. En Santa Cruz las calles son estrechas y blancas: luz por todas partes y sol en ninguna.</P>
      <P>El palmeral de Elche es el mejor sitio de la provincia a las tres de la tarde. Y si vais hacia el interior, los viñedos en septiembre no tienen nada que envidiar a la costa.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Alicante</H2>
      <Precio ciudad="Alicante" color={C} extras={[
        { id: 'preboda', como: 'O postboda al amanecer. Suele costar parecido.' },
        { id: 'dron', como: 'Si hay aeropuerto o parque natural cerca, puede que no le dejen volar. Que lo mire antes de cobrártelo.' },
        { id: 'album', como: 'Pide que las fotos te las den también sueltas y en grande.' },
      ]} />
    </ArticuloFotografo>
  );
}
