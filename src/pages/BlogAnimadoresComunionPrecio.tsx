import { Church, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaTardeDeLaComunion from '@/components/blog-guia/LaTardeDeLaComunion';
import { foto } from '@/components/blog-guia/fotos';
import { conIva, CUCHUFLETA, eur, HINCHABLE_Y_ANIMADORA, HINCHABLES, OCU_HINCHABLES } from '@/data/preciosAnimadores';
import { COMUNION } from '@/data/preciosDjFuentes';

const path = '/blog/animadores-comunion-precio';
const C = '#1E40AF';
const T = '#BE185D';
const { horas, tope } = CUCHUFLETA;

export default function BlogAnimadoresComunionPrecio() {
  return (
    <GuiaRevista
      path={path} titulo="Animadores para comunión: precios 2027 y a qué hora traerlos" h1="Animadores para una comunión: cuánto cuestan y a qué hora traerlos"
      metaDesc="Cuánto cuestan los animadores de una comunión en 2027 por horas, qué vale añadir un hinchable y a qué hora conviene que lleguen, con la fuente de cada precio."
      entradilla="Los niños ya han terminado de comer. A los mayores les faltan el segundo plato, la tarta, el café y las copas."
      publicada="2026-06-14" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Eventos"
      migas={[{ nombre: 'Comuniones', href: '/blog/comuniones-guia-completa' }, { nombre: 'Animadores' }]}
      foto={foto('comanim-2', 'Dos niños se ríen en una carrera de sacos, en un jardín con banderines', '60% 30%')} color={C}
      pieza={<LaTardeDeLaComunion articulo={path} />}
      indice={[{ id: 'pieza', label: '¿A qué hora los traes?' }, { id: 'precio', label: 'Cuánto cuestan' }, { id: 'hora', label: 'La hora buena' }, { id: 'hinchable', label: 'Animador o hinchable' }, { id: 'funciona', label: 'Qué funciona a cada edad' }]}
      pregunta="¿De qué lado estás?"
      caminos={[
        { id: 'familia', titulo: 'Es la comunión de mi hijo', Icon: Church, color: C, indice: [{ id: 'restaurante', label: 'Primero, el restaurante' }], contenido: <>
          <H2 id="restaurante">Primero, llama al restaurante</H2>
          <P>Antes de pagar una señal a nadie. Cinco preguntas y te ahorras el disgusto de mayo:</P>
          <Lista color={C} filas={[
            { que: '¿Podemos traer a alguien de fuera?', como: 'Hay sitios que solo trabajan con su propia animación. Que te lo digan por escrito.' },
            { que: '¿Dónde juegan?', como: 'Un rincón del comedor no vale. Pide verlo, y pregunta qué pasa si llueve.' },
            { que: '¿Cuántas comuniones hay ese día?', como: 'Si compartís jardín con otras dos, los niños se mezclan y el animador acaba con el doble.' },
            { que: '¿A qué hora sirven a los niños?', como: 'Su menú suele salir antes. De ahí sale la hora de los animadores.' },
            { que: '¿Cabe un hinchable?', como: 'Suelo llano, enchufe cerca y espacio alrededor. Y si dejan montarlo, que no siempre.' },
          ]} />
          <Invitacion color={C} titulo="Pídelo con la hora puesta" texto="Día, sitio, número de niños y a qué hora comen. Te contestan los animadores de tu zona que estén libres." boton="Buscar animador para la comunión" href="/comunion/contratar-animador" />
        </> },
        { id: 'trabajo', titulo: 'Soy animador', Icon: PartyPopper, color: T, indice: [{ id: 'mayo', label: 'Mayo se vende en invierno' }], contenido: <>
          <H2 id="mayo">Mayo se vende en invierno</H2>
          <P>Las familias reservan el restaurante con meses de sobra, y luego se acuerdan de los niños. Si te encuentran entonces, el sábado es tuyo.</P>
          <Lista color={T} filas={[
            { que: 'Un precio de comunión', como: 'Tres y cuatro horas, ya calculado. El de cumpleaños de hora y media aquí no les sirve.' },
            { que: 'Un sábado, dos fiestas', como: 'Muchas comidas se alargan hasta las ocho. Di hasta qué hora puedes, y no prometas una segunda en la otra punta.' },
            { que: 'Fotos con camisa', como: 'Enseña alguna comunión. Un disfraz de superhéroe entre trajes de marinero les hace dudar.' },
            { que: 'Un plan para los de doce', como: 'Es lo que más preocupa a los padres y casi nadie lo cuenta.' },
          ]} />
          <Invitacion color={T} titulo="Que te encuentren en enero" texto="Tu precio de comunión, tus fotos y tu zona en un perfil que las familias ven mientras buscan." boton="Crear mi perfil de animador" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta contratar animadores para una comunión?', a: `La animación de una comunión ronda los ${COMUNION.animacion}, según los datos de Cronoshare que publicó Vozpópuli en 2026. Con dos animadores durante tres horas, la tarifa de Cuchufleta en Madrid es de ${eur(horas[3][1])} más IVA: ${eur(conIva(horas[3][1]))}.` },
        { q: '¿A qué hora tienen que llegar los animadores?', a: 'Cuando los niños terminan de comer, que suele ser alrededor de una hora después de sentarse. En el aperitivo se entretienen solos y durante la comida están en la mesa. Donde hacen falta es en la sobremesa.' },
        { q: '¿Cuántas horas se contratan?', a: 'Tres o cuatro. Con dos os quedáis sin nadie en las copas, que es cuando los niños llevan más rato allí y están más cansados.' },
        { q: '¿El hinchable va incluido con los animadores?', a: `Normalmente no. En Madrid, un castillo mediano con transporte, montaje y un monitor tres horas cuesta ${eur(HINCHABLES.mediano[3])} con IVA en Castillos Hinchables Madrid. Ese monitor vigila el castillo, no organiza juegos.` },
        { q: '¿Con cuánta antelación se reservan?', a: 'En cuanto tengas fecha y restaurante. Casi todas las comuniones caen en los mismos fines de semana de mayo y junio, y cada animador solo tiene uno de cada.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cuesta-una-comunion-en-espana">cuánto cuesta una comunión entera</A> o con <A href="/blog/animadores-infantiles-comuniones-cumpleanos">cuántos animadores hacen falta</A>.</>}
    >
      <P>Una comida de comunión se puede ir a las seis horas, y los niños comen en una. <S>Lo que contratas es esa diferencia</S>. Por eso aquí importa menos el disfraz que la hora de llegada.</P>
      <H2 id="precio">Cuánto cuestan los animadores de una comunión</H2>
      <Cifra n={COMUNION.animacion} color={C}>es lo que ronda la animación de una comunión en 2026. Son <A href={COMUNION.url}>datos de Cronoshare que publicó Vozpópuli</A>, que no dice cuántas horas ni cuántos animadores entran.</Cifra>
      <P>Para afinar hacen falta las horas. Esta es la <A href={CUCHUFLETA.url}>tarifa de Cuchufleta</A>, en Madrid y sin IVA:</P>
      <div className="overflow-x-auto mb-8"><table className="w-full text-left text-lg">
        <thead><tr style={{ borderBottom: '3px solid #161412' }}><th className="py-3 pr-3 font-black">Niños</th>{[2, 3, 4].map(h => <th key={h} className="py-3 pr-3 font-black">{h} horas</th>)}</tr></thead>
        <tbody>{tope.map((t, i) => (
          <tr key={t} style={{ borderBottom: '1px solid #E7E2D6' }}><th scope="row" className="py-3 pr-3 font-bold">Hasta {t}<span className="block text-sm font-normal">{i + 1} {i ? 'animadores' : 'animador'}</span></th>{[2, 3, 4].map(h => <td key={h} className="py-3 pr-3 font-black tabular-nums" style={{ color: C }}>{eur(horas[h][i])}</td>)}</tr>))}</tbody>
      </table></div>
      <P>Mira la fila de en medio. Pasar de tres a cuatro horas con dos animadores son {eur(horas[4][1] - horas[3][1])} más. Es lo que vale no quedarse sin nadie en las copas.</P>
      <P>Pregunta si cobran un suplemento por ser comunión. Algunas empresas lo tienen y no siempre lo ponen al lado del precio.</P>
      <H2 id="hora">La hora buena es cuando sueltan el tenedor</H2>
      <P>Si se come a las tres, lo normal es que lleguen sobre las cuatro. Antes pasa esto:</P>
      <Lista color={C} filas={[
        { que: 'En el aperitivo', como: 'Los primos se acaban de ver y corren solos. Animarlos es pagar por algo que ya ocurre.' },
        { que: 'Durante la comida', como: 'Están sentados. Hay animadores que se quedan con ellos en la mesa y ayudan a que coman. Si vais a tener una mesa solo de niños, tiene sentido. Si comen con sus padres, no.' },
        { que: 'Con la tarta', como: 'Todos dentro para la foto. Avisa a los animadores de la hora, porque parar un juego a medias cuesta lágrimas.' },
        { que: 'Con el café y las copas', como: 'Aquí. Es el rato más largo del día y nadie quiere levantarse a mirar qué hacen.' },
      ]} />
      <H2 id="hinchable">Animador o hinchable</H2>
      <P>No hacen lo mismo. El hinchable cansa y el animador organiza. Esto cuesta un día en <A href={HINCHABLES.url}>Castillos Hinchables Madrid</A>, con el IVA dentro:</P>
      <div className="overflow-x-auto mb-8"><table className="w-full text-left text-lg">
        <thead><tr style={{ borderBottom: '3px solid #161412' }}><th className="py-3 pr-3 font-black">Castillo</th><th className="py-3 pr-3 font-black">Montado</th><th className="py-3 font-black">Con monitor 3 h</th></tr></thead>
        <tbody>{([['Mediano', HINCHABLES.mediano], ['Con doble tobogán', HINCHABLES.tobogan], ['Combo gigante', HINCHABLES.combo]] as const).map(([t, p]) => (
          <tr key={t} style={{ borderBottom: '1px solid #E7E2D6' }}><th scope="row" className="py-3 pr-3 font-bold">{t}</th><td className="py-3 pr-3 font-black tabular-nums" style={{ color: C }}>{eur(p[1])}</td><td className="py-3 font-black tabular-nums" style={{ color: C }}>{eur(p[3])}</td></tr>))}</tbody>
      </table></div>
      <P>También los hay juntos. En Valencia, <A href={HINCHABLE_Y_ANIMADORA.url}>Animación Infantil Valencia</A> ofrece un hinchable de agua mediano con una animadora desde {eur(HINCHABLE_Y_ANIMADORA.tresHoras)} por tres horas. No aclara si con IVA. Y de agua, con traje de comunión, solo si hay ropa de cambio.</P>
      <FotoGrande foto={foto('comanim-4', 'Un niño salta dentro de un castillo hinchable amarillo mientras otros trepan', '50% 40%')} pie="Diez minutos después, ninguno lleva los zapatos que trajo." />
      <P>Antes de firmar, tres cosas que <A href={OCU_HINCHABLES.url}>recomienda mirar la OCU</A>:</P>
      <Lista color={C} filas={[
        { que: 'El viento', como: <>Con más de <b>{OCU_HINCHABLES.viento} km/h</b> no se abre. Pregunta qué pasa con la señal si ese día sopla.</> },
        { que: 'Quién vigila', como: <>La OCU pide <b>dos personas</b> pendientes del castillo. Muchas tarifas incluyen una, o ninguna. Tu animador no cuenta si está con el resto.</> },
        { que: 'Los papeles', como: 'Que cumpla la norma EN 14960, con su placa a la vista, y que la empresa tenga seguro de responsabilidad civil.' },
      ]} />
      <H2 id="funciona">Qué funciona a cada edad</H2>
      <P>En una comunión hay de todo: hermanos pequeños, compañeros de clase y primos que ya tienen móvil. Un solo juego para todos no existe.</P>
      <Lista color={C} filas={[
        { que: 'De 3 a 6 años', como: 'Globos, pompas y cuentos. Y un adulto conocido cerca.' },
        { que: 'De 7 a 10', como: 'Son la mayoría, porque son los de clase. Gymkana, sacos, búsqueda del tesoro. Lo que sea compitiendo.' },
        { que: 'De 11 en adelante', como: 'No van a saltar en un saco delante de sus primos. Karaoke, baile o ayudar al animador con los pequeños.' },
        { que: 'Todos a la vez', como: <>Un mago. Se sientan media hora y los mayores también miran. Ronda los <b>{COMUNION.mago}</b> en una comunión, según los mismos datos de Cronoshare.</> },
      ]} />
      <P>El pintacaras, mejor en la mano y después de las fotos. El traje lo tiene que heredar alguien.</P>
    </GuiaRevista>
  );
}
