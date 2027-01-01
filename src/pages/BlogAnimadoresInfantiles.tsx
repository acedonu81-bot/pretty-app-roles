import { Cake, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ColaDelPintacaras from '@/components/blog-guia/ColaDelPintacaras';
import { foto } from '@/components/blog-guia/fotos';
import { ANIMARIUS, BICHITOS, conIva, CUCHUFLETA, eur, MUSICALES } from '@/data/preciosAnimadores';

const path = '/blog/animadores-infantiles-comuniones-cumpleanos';
const C = '#C2410C';
const LEY = 'https://www.boe.es/buscar/act.php?id=BOE-A-2021-9347#a5-9';
const DOS = CUCHUFLETA.horas[2];

export default function BlogAnimadoresInfantiles() {
  return (
    <GuiaRevista
      path={path} titulo="Animadores infantiles para comuniones y cumpleaños: precios 2027" h1="Animadores infantiles para comuniones y cumpleaños: precios y cuántos hacen falta"
      metaDesc="Cuánto cuesta un animador infantil en 2027 según las tarifas que publican las empresas, cuántos hacen falta según los niños y qué cambia en una comunión."
      entradilla="Un animador, veinte niños y un bote de pintura. Empieza a pintar a las cinco. A las seis quedan ocho en la cola."
      publicada="2026-05-04" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Animador"
      migas={[{ nombre: 'Cumpleaños', href: '/cumpleanos' }, { nombre: 'Animadores infantiles' }]}
      foto={foto('animadores-1', 'Niños con la cara pintada saltan debajo de un paracaídas de colores en un jardín', '55% 40%')} color={C}
      pieza={<ColaDelPintacaras articulo={path} />}
      indice={[{ id: 'pieza', label: 'La cola del pintacaras' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'cuantos', label: 'Cuántos hacen falta' }, { id: 'comunion', label: 'Qué cambia en una comunión' }, { id: 'aparte', label: 'Lo que se paga aparte' }]}
      pregunta="¿Qué te toca a ti?"
      caminos={[
        { id: 'padres', titulo: 'Organizo la fiesta', Icon: Cake, color: C, indice: [{ id: 'escribir', label: 'El mensaje que ahorra diez' }], contenido: <>
          <H2 id="escribir">El mensaje que ahorra diez</H2>
          <P>Casi todas contestan lo mismo: «¿cuántos niños, qué edades y dónde?». Mándalo ya puesto:</P>
          <Lista color={C} filas={[
            { que: 'Niños', como: 'Contando hermanos y primos. Son los que descuadran el precio el mismo día.' },
            { que: 'Edades', como: 'La mayoría, y también los extremos. Un grupo de seis años con dos de doce no juega igual.' },
            { que: 'Sitio', como: 'Calle y número, si hay sombra y dónde os metéis si llueve.' },
            { que: 'Horario', como: 'A qué hora se come la tarta. Con la merienda en medio, dos horas se quedan en hora y cuarto.' },
            { que: 'Papeles', como: <>Pide ver el certificado de delitos sexuales. <A href={LEY}>La ley lo exige</A> a quien trabaja habitualmente con menores. Pregunta también por el seguro: algunas comunidades de vecinos lo piden para usar el jardín.</> },
          ]} />
          <Invitacion color={C} titulo="Escríbelo una vez" texto="Lo ven los animadores de tu zona y te contestan los que tengan libre ese día." boton="Buscar animador" href="/contratar-animador" />
        </> },
        { id: 'trabajo', titulo: 'Soy animador', Icon: PartyPopper, color: '#6D28D9', indice: [{ id: 'tarifa', label: 'Cómo poner tu tarifa' }], contenido: <>
          <H2 id="tarifa">Cómo poner tu tarifa</H2>
          <P>Haz lo que hacen estas empresas: una tabla con horas en un lado y animadores en el otro. Los padres la entienden en cinco segundos y te escriben ya convencidos.</P>
          <Lista color="#6D28D9" filas={[
            { que: 'Un tope', como: 'Hasta cuántos niños vas solo. Escríbelo. Si aparecen treinta, no es culpa tuya.' },
            { que: 'La segunda hora', como: 'Que cueste menos que la primera. El viaje y el montaje ya los has hecho.' },
            { que: 'El pintacaras', como: 'Di cuántas caras te da tiempo a pintar. Ofrece dibujos en la mano cuando sean muchos.' },
            { que: 'Los kilómetros', como: 'Hasta dónde vas incluido y cuánto vale salir de ahí.' },
          ]} />
          <Invitacion color="#6D28D9" titulo="Pon tu tabla donde la vean" texto="Tu tarifa, tus fotos y tu zona en un perfil. Los padres te escriben a ti." boton="Crear mi perfil de animador" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un animador infantil por dos horas?', a: `En Madrid, tres empresas que publican sus tarifas parten de ${eur(DOS[0])} por dos horas con un animador. En las dos que lo aclaran es sin IVA: con él son ${eur(conIva(DOS[0]))}. En Barcelona, Animarius pide ${eur(ANIMARIUS.dosHoras)} más IVA, con equipo de sonido.` },
        { q: '¿Cuántos animadores necesito según el número de niños?', a: `Las empresas ponen uno por cada diez o quince niños. Cuchufleta, por ejemplo, manda uno hasta ${CUCHUFLETA.tope[0]}, dos hasta ${CUCHUFLETA.tope[1]} y tres hasta ${CUCHUFLETA.tope[2]}. Con niños muy pequeños, mejor quedarse por debajo.` },
        { q: '¿Cuánto cuestan los animadores para una comunión?', a: `Lo que cambia son las horas. Con la tarifa de Cuchufleta, tres horas con dos animadores son ${eur(CUCHUFLETA.horas[3][1])} y cuatro, ${eur(CUCHUFLETA.horas[4][1])}, las dos sin IVA. Los hinchables y el mago van aparte.` },
        { q: '¿Con cuánta antelación se reserva?', a: 'Para un cumpleaños normal, con un par de semanas suele bastar. Para un sábado de mayo o junio, en cuanto sepas la fecha de la comunión: esos fines de semana se llenan los primeros.' },
        { q: '¿El pintacaras y los globos van incluidos?', a: 'En unas empresas sí y en otras se paga aparte. Es la primera cosa que hay que mirar al comparar dos precios.' },
      ]}
      sigue={<>Sigue con <A href="/blog/donde-contratar-animador-mago-cumpleanos">dónde contratar un animador o un mago</A> o con <A href="/blog/mago-precio-eventos-espana">cuánto cuesta un mago</A>.</>}
    >
      <P>Preguntar «cuánto cobra un animador» es media pregunta. La otra media es para cuántos niños. <S>Uno solo para veinticinco sale barato y no llega a nada</S>.</P>
      <H2 id="precio">Cuánto cuesta un animador infantil</H2>
      <Cifra n={eur(DOS[0])} color={C}>es de lo que parten, por dos horas con un animador, tres empresas de Madrid que publican sus tarifas: <A href={CUCHUFLETA.url}>Cuchufleta</A>, <A href={MUSICALES.url}>Animaciones Infantiles Musicales</A> y <A href={BICHITOS.url}>Bichitos</A>. Las dos primeras, sin IVA.</Cifra>
      <P>Y esto cuesta añadir manos, también por dos horas y sin IVA:</P>
      <div className="overflow-x-auto mb-8"><table className="w-full text-left text-lg">
        <thead><tr style={{ borderBottom: '3px solid #161412' }}><th className="py-3 pr-4 font-black">Dos horas</th><th className="py-3 pr-4 font-black">Cuchufleta</th><th className="py-3 font-black">Musicales</th></tr></thead>
        <tbody>{['Un animador', 'Dos', 'Tres'].map((t, i) => (
          <tr key={t} style={{ borderBottom: '1px solid #E7E2D6' }}><th scope="row" className="py-3 pr-4 font-bold">{t}</th><td className="py-3 pr-4 font-black tabular-nums" style={{ color: C }}>{eur(DOS[i])}</td><td className="py-3 font-black tabular-nums" style={{ color: C }}>{eur(MUSICALES.dosHoras[i])}</td></tr>))}</tbody>
      </table></div>
      <P>En Barcelona, <A href={ANIMARIUS.url}>Animarius</A> pide {eur(ANIMARIUS.dosHoras)} más IVA por esas dos horas, con altavoz incluido. Súmale siempre el IVA antes de comparar: en la tarifa sale pequeño y en la factura no.</P>
      <H2 id="cuantos">Cuántos hacen falta</H2>
      <P>No hay un número oficial para una fiesta en casa. Las empresas que hemos mirado ponen un animador por cada diez o quince niños.</P>
      <Lista color={C} filas={[
        { que: 'Hasta 12', como: 'Uno. Juega con todos y le da tiempo a hacer algún globo.' },
        { que: 'De 13 a 25', como: 'Dos. Mientras uno pinta, el otro tiene al resto corriendo.' },
        { que: 'Más de 25', como: 'Tres. O dos grupos por edades, que se pelean menos.' },
        { que: 'Menos de 4 años', como: 'Rebaja esos números y que se quede algún padre. A esa edad hay quien llora solo de ver una nariz roja.' },
      ]} />
      <P>¿Aún no sabes cuántos vienen? Manda una <A href="/invitaciones/cumpleanos">invitación de cumpleaños infantil por WhatsApp</A>. Es gratis: cada familia contesta y a ti te sale la lista.</P>
      <FotoGrande foto={foto('animadores-3', 'Una niña con una mariposa pintada en la cara sonríe con las manos en las mejillas', '45% 40%')} pie="Una mariposa así no se hace en dos minutos." />
      <H2 id="comunion">Qué cambia en una comunión</H2>
      <P>En un cumpleaños los niños vienen a jugar. En una comunión vienen a comer con sus padres, y hay que sacarlos de la mesa. Cambian tres cosas:</P>
      <Lista color={C} filas={[
        { que: 'Las horas', como: <>De dos se pasa a tres o cuatro, lo que dura la sobremesa. Con dos animadores, Cuchufleta pide <b>{eur(CUCHUFLETA.horas[3][1])}</b> por tres y <b>{eur(CUCHUFLETA.horas[4][1])}</b> por cuatro, sin IVA.</> },
        { que: 'Las edades', como: 'Hay primos de tres años y de catorce. A los mayores dales algo suyo, aunque sea un altavoz y una canción que elijan ellos.' },
        { que: 'La ropa', como: 'Llevan traje. Pinturas y hierba, después de las fotos.' },
        { que: 'El sitio', como: 'Pregunta al restaurante si deja entrar a gente de fuera y dónde pueden hacer ruido. Algunos solo trabajan con los suyos.' },
      ]} />
      <P>Que empiecen con el segundo plato, no con el aperitivo. Al principio los niños se entretienen solos. Los necesitas cuando los mayores piden el café.</P>
      <H2 id="aparte">Lo que se paga aparte</H2>
      <P>Con la tarifa de Cuchufleta delante, para que te hagas una idea. Cada empresa tiene la suya:</P>
      <Lista color={C} filas={[
        { que: 'Un show corto', como: <><b>{eur(CUCHUFLETA.show)}</b> más: cuentacuentos o pompas gigantes, dentro de la misma fiesta.</> },
        { que: 'Un mago', como: <><b>{eur(CUCHUFLETA.mago30)}</b> media hora y <b>{eur(CUCHUFLETA.mago50)}</b> cincuenta minutos. Aquí los niños se sientan, que a veces es justo lo que quieres.</> },
        { que: 'El viaje', como: <><b>{eur(CUCHUFLETA.fuera)}</b> si sales de Madrid capital, hasta cuarenta kilómetros.</> },
        { que: 'La noche', como: <><b>{eur(CUCHUFLETA.noche)}</b> por animador a partir de las diez.</> },
        { que: 'El hinchable', como: 'Lo alquila otra empresa. Pide que alguien se quede vigilando: el animador no puede estar en dos sitios.' },
      ]} />
    </GuiaRevista>
  );
}
