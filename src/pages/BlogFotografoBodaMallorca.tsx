import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';

const path = '/blog/fotografo-boda-mallorca';
const C = '#047857';

export default function BlogFotografoBodaMallorca() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Mallorca" slug="mallorca" publicada="2026-06-03" color={C}
      titulo="Fotógrafo para bodas en Mallorca: precio y guía 2027" h1="Fotógrafo para bodas en Mallorca: precio y cómo organizarlo desde fuera"
      metaDesc="Precio medio de un fotógrafo de boda en Baleares con su fuente, si compensa llevarlo de fuera y en qué costa de Mallorca se pone el sol sobre el mar."
      entradilla="Muchas parejas que se casan en Mallorca conocen a su fotógrafo por una pantalla. Y sale bien, si preguntan cuatro cosas."
      foto={COMMONS.palma('La catedral de Palma sobre la muralla', '50% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Mallorca', lat: 39.57, lon: 2.65 }} color="#064E3B" foto={COMMONS.torre('Una torre de vigilancia de piedra en Andratx, con la sierra detrás', '65% 45%')} mes={8} hora={16 * 60}
        titulo="El oeste es de los que esperan" intro="Desde la Tramuntana el sol cae sobre el mar. En Mallorca se pone unos veinticinco minutos antes que en Madrid: no os fieis de la costumbre." escapada="al acantilado" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'fuera', label: 'De la isla o de fuera' }, { id: 'costas', label: 'Qué costa elegir' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'La videollamada' }], titulo: 'Busca en la isla y habla con él', texto: 'Mira su trabajo y su tarifa y proponle una videollamada.', contenido: <>
        <H2 id="elegir">La videollamada</H2>
        <P>Veinte minutos. Con la cámara encendida, que os vais a pasar el día juntos. Sacad esto:</P>
        <Lista color={C} filas={[
          { que: 'El sitio', como: 'Si ha trabajado en vuestra finca. Si no, si puede ir a verla antes.' },
          { que: 'La hora', como: 'Que os haga un horario del día con la puesta de sol metida.' },
          { que: 'La reserva', como: 'Cuánto se paga ahora, cuánto después y qué pasa si se cancela un vuelo.' },
          { que: 'La entrega', como: 'Cómo os llegan las fotos y el álbum si vivís en otro país.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Tu trabajo, donde se busca desde fuera', texto: 'Con tarifa, idiomas y pueblos en los que sueles estar.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Contestad el mismo día, aunque sea para decir «mañana te lo miro». Quien organiza desde lejos escribe a cinco y se queda con el que le da calma.</P>
        <P>Y vended el invierno. En febrero florecen los almendros, no hay cola en ninguna cala y tenéis la agenda vacía.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Mallorca?', a: 'La media de Baleares que publicó boda.es en octubre de 2026 está en el artículo. En fincas de lujo y bodas internacionales se paga bastante más.' },
        { q: '¿Compensa llevar un fotógrafo de la Península?', a: 'Solo si es alguien muy especial para vosotros. Hay que sumar vuelos, coche, hotel y el riesgo de un retraso. Uno de la isla ya conoce las fincas y las carreteras.' },
        { q: '¿En qué parte de Mallorca se pone el sol sobre el mar?', a: 'En la costa oeste: la sierra de Tramuntana y la zona de Andratx. En el este, de Alcúdia a Santanyí, lo que se ve es el amanecer.' },
        { q: '¿Se puede ir en coche al cabo de Formentor?', a: 'En verano la carretera se cierra a los coches particulares durante buena parte del día. Las fechas y las horas cambian cada año, así que míralo antes de poner esa foto en el plan.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué incluye un fotógrafo de boda</A> o mira <A href="/blog/fotografo-boda-barcelona">las bodas en Barcelona</A>.</>}
    >
      <P>La finca la elegisteis por fotos, el menú por correo y al fotógrafo ni lo habéis visto en persona. <S>Lo que de verdad compráis es que esté allí y sepa adónde ir</S>.</P>
      <H2 id="fuera">De la isla o de fuera</H2>
      <Lista color={C} filas={[
        { que: 'De la isla', como: 'Sabe qué carretera se corta, qué finca tiene mala luz y a quién llamar si falla algo. Si un vuelo se retrasa, a él le da igual.' },
        { que: 'De tu ciudad', como: 'Os conoce y os relaja. Que llegue el día antes, y contad con vuelos, coche y dos noches.' },
        { que: 'Las dos cosas', como: 'Hay quien trae al suyo y contrata aquí a un segundo. Preguntad si se entienden antes de pagar.' },
      ]} />
      <H2 id="costas">Qué costa elegir</H2>
      <P><b>El oeste</b> es el del atardecer. Olivos viejos, piedra y mucha altura sobre el agua, de Andratx a Deià. Carretera estrecha: contad el tiempo doble.</P>
      <P><b>El este</b> es el de las calas. A última hora ya están en sombra, con el agua clara y luz pareja. Al amanecer, sin nadie.</P>
      <P><b>Palma</b> os da la catedral, los patios del centro y la muralla. Todo andando y con cafeterías para esperar.</P>
      <FotoGrande foto={COMMONS.formentor('Una roca blanca en el cabo de Formentor, con el mar azul oscuro debajo')} pie="Formentor. Bonito y con curvas. En verano se restringe el paso de coches." />
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Mallorca</H2>
      <Precio ciudad="Mallorca" provincia="Baleares" color={C} extras={[
        { id: 'preboda', como: 'La tarde anterior, con los invitados llegando. Os quita los nervios.' },
        { id: 'dron', como: 'En parte de la Tramuntana y cerca del aeropuerto no se puede volar sin más. Que lo compruebe.' },
        { id: 'video', como: 'Para la familia que no pudo venir.' },
      ]} />
    </ArticuloFotografo>
  );
}
