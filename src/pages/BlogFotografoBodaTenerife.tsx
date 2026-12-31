import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { TEIDE } from '@/data/preciosFotografo';

const path = '/blog/fotografo-boda-tenerife';
const C = '#BE185D';

export default function BlogFotografoBodaTenerife() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Tenerife" slug="tenerife" publicada="2026-06-08" color={C}
      titulo="Fotógrafo para bodas en Tenerife: precio y guía 2027" h1="Fotógrafo para bodas en Tenerife: precio, permiso del Teide y dónde hará sol"
      metaDesc="Cuánto cuesta un fotógrafo de boda en Tenerife, qué permiso piden para las fotos en el Teide y cómo decidir entre el norte y el sur de la isla."
      entradilla="Nubes en el norte, sol en el sur y otro tiempo distinto arriba, en el Teide. Todo el mismo sábado."
      foto={COMMONS.teresitas('La playa de Las Teresitas desde el mirador, con arena dorada y palmeras', '55% 60%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Tenerife', lat: 28.29, lon: -16.63, zona: 'Atlantic/Canary' }} color="#831843" foto={COMMONS.gigantes('Los acantilados de Los Gigantes cayendo sobre el mar', '35% 45%')} mes={11} hora={13 * 60}
        titulo="Aquí diciembre también vale" intro="Entre junio y diciembre la puesta de sol cambia unas tres horas, menos que en la Península. Mira tu mes." escapada="al acantilado" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'teide', label: 'Fotos en el Teide' }, { id: 'norte', label: '¿Norte o sur?' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Si vienes de fuera' }], titulo: 'Alguien de la isla, mejor', texto: 'Mira quién trabaja en Tenerife y pregúntale por tu fecha.', contenido: <>
        <H2 id="elegir">Si vienes de fuera</H2>
        <P>Traerte a tu fotógrafo de casa suma vuelo, hotel, coche y alguien que no conoce la isla. Si es tu amigo, adelante. Si no, busca aquí.</P>
        <Lista color={C} filas={[
          { que: 'Plan de nubes', como: 'Adónde iríais si vuestra costa amanece tapada, y cuánto se tarda.' },
          { que: 'El permiso', como: 'Si queréis el Teide, que lo hable ya y que os enseñe la autorización.' },
          { que: 'La hora', como: 'Quedad siempre en hora canaria. Parece una broma, y todos los años llega alguien una hora antes.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Que te encuentren antes de coger el vuelo', texto: 'Tu trabajo, tu tarifa y tus idiomas, a la vista.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Las bodas de dos personas y diez invitados son lo tuyo: tres horas, un sitio y una entrega rápida. Ponle precio a eso, aparte de la boda grande.</P>
        <P>No publiques sesiones en el Teide sin permiso, aunque hayan quedado bien. Las ven los novios, y también las ve el Parque.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Tenerife?', a: 'No hemos encontrado una media publicada solo para Tenerife. En el artículo está la española, con su fuente. Si el fotógrafo viene de fuera, suma el viaje y la estancia.' },
        { q: '¿Hace falta permiso para las fotos de boda en el Teide?', a: 'Sí. La fotografía profesional en el Parque Nacional necesita autorización, que se pide al Cabildo con un mes. Además hay que justificar por qué no se puede hacer en otro sitio.' },
        { q: '¿Dónde se ve mejor el atardecer?', a: 'En la costa oeste, de Los Gigantes hacia el sur. El sol se pone sobre el mar, con La Gomera delante en muchos puntos.' },
        { q: '¿Cuál es el mejor mes para casarse en Tenerife?', a: 'No hay uno malo. En verano el norte suele tener nubes por la mañana. En invierno hace buen tiempo en el sur y anochece hacia las seis y cuarto.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué estilo de fotógrafo te pega</A> o mira <A href="/blog/fotografo-boda-mallorca">las bodas en Mallorca</A>.</>}
    >
      <P>Playa dorada, playa negra, bosque con niebla y un volcán. En un día no os da tiempo ni a la mitad. <S>Elegid uno, y que sea el que tenéis al lado</S>.</P>
      <H2 id="teide">Fotos en el Teide</H2>
      <FotoGrande foto={COMMONS.teide('El Roque Cinchado y el Teide al fondo, con el cielo despejado')} pie="El Roque Cinchado, con el Teide detrás. Es Parque Nacional y tiene sus normas." />
      <P>La fotografía profesional en el Parque <A href={TEIDE}>necesita autorización</A>. Se pide por la sede del Cabildo, con un mes, y solo la dan si se explica por qué no puede hacerse en otro lugar. Una boda no lo tiene fácil.</P>
      <P>Si os la niegan, no es el fin. Desde muchas carreteras de la isla se ve el pico entero sin entrar en el Parque. Y arriba hace frío y viento: una novia de tirantes a dos mil metros sonríe poco.</P>
      <H2 id="norte">¿Norte o sur?</H2>
      <Lista color={C} filas={[
        { que: 'Sur y oeste', como: 'Más sol y el atardecer sobre el agua. Los Gigantes es una pared de roca que se pone roja al final. También es donde hay más hoteles y más gente.' },
        { que: 'Norte', como: 'Verde, con casas de balcones de madera en La Orotava y nubes que van y vienen. La nube es buena: luz blanda y nadie guiña los ojos.' },
        { que: 'Anaga', como: 'Bosque de laurisilva, con niebla muchos días. Carretera de curvas y poca cobertura. Mira si está abierto el sendero al que queréis ir.' },
        { que: 'Santa Cruz', como: 'Las Teresitas a diez minutos. La mejor vista no está en la arena, está en el mirador.' },
      ]} />
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Tenerife</H2>
      <Precio ciudad="Tenerife" color={C} extras={[
        { id: 'video', como: 'Para los que no pudieron coger el avión.' },
        { id: 'dron', como: 'En el Parque Nacional, olvidadlo. En el resto, que confirme él si se puede.' },
        { id: 'preboda', como: 'El día antes, cuando ya habéis visto qué tiempo hace en cada lado.' },
      ]} />
    </ArticuloFotografo>
  );
}
