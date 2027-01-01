import { Users, Wallet } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PanConTomate from '@/components/blog-guia/PanConTomate';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { respuestaComparar, respuestaOficio } from '@/data/preciosOficios';

const ALERGENOS = 'https://www.boe.es/buscar/doc.php?id=BOE-A-2015-2293';

const path = '/blog/camareros-eventos-barcelona';
const C = '#B91C1C';

export default function BlogCamarerosBarcelona() {
  return (
    <GuiaRevista
      path={path} titulo="Camareros para eventos en Barcelona: precio 2027 y cuántos" h1="Camareros para eventos en Barcelona: cuánto cuestan y cuántos hacen falta"
      metaDesc="Cuánto cobra un camarero de eventos en Barcelona en 2027, cuántos hacen falta para tu cóctel o tu boda y qué trabajo no se ve hasta que falta gente."
      entradilla="Lo que se ve es servir. Lo que se paga es todo lo de antes. Empieza por el pan con tomate."
      publicada="2026-05-10" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Camareros"
      migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Barcelona' }]}
      foto={foto('cambcn-1', 'Una camarera ofrece una bandeja de pizarra con canapés junto a una pared antigua', '60% 60%')} color={C}
      pieza={<PanConTomate articulo={path} />}
      indice={[{ id: 'pieza', label: 'Frota el tomate' }, { id: 'precio', label: 'Cuánto cuestan' }, { id: 'cuantos', label: 'Cuántos hacen falta' }, { id: 'sitio', label: 'Terraza, masía o nave' }, { id: 'dia', label: 'El día del evento' }]}
      pregunta="¿Buscas camareros o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco camareros', Icon: Users, color: C, indice: [{ id: 'pedir', label: 'Qué contarles' }], contenido: <>
          <H2 id="pedir">Qué contarles</H2>
          <Lista color={C} filas={[
            { que: 'De qué hora a qué hora', como: 'Desde que se monta hasta que se recoge. Si solo cuentas la fiesta, te faltarán dos horas en la factura.' },
            { que: 'Qué se sirve', como: 'No es lo mismo pasar bandejas que servir vino en mesa o llevar una barra de combinados.' },
            { que: 'Cómo se entra', como: 'En el Gòtic o en el Born, di a qué hora puede parar la furgoneta y cuántos escalones hay.' },
            { que: 'En qué idioma', como: 'Si vienen de un congreso, pide inglés para la mitad del equipo. No hace falta que lo hablen todos.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántos sois" texto="Quien esté libre te contesta con su precio." boton="Ver camareros en Barcelona" href="/contratar-camareros/barcelona" />
        </> },
        { id: 'soy', titulo: 'Trabajo de camarero', Icon: Wallet, color: '#1E40AF', indice: [{ id: 'extra', label: 'Coger extras' }], contenido: <>
          <H2 id="extra">Coger extras en Barcelona</H2>
          <P>El año se reparte solo: congresos en febrero y marzo, bodas de mayo a octubre y cenas de empresa en diciembre. Si dices que haces las tres cosas, trabajas los doce meses.</P>
          <P>Pide siempre tres datos por escrito: hora de entrada, hora de salida y quién te da de alta. Y pregunta por la vuelta. Un extra que acaba a las tres en una masía sin transporte te cuesta un taxi.</P>
          <Invitacion color="#1E40AF" titulo="Que te llamen a ti" texto="Tu experiencia, tu tarifa y los días que puedes." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un camarero de eventos en Barcelona?', a: respuestaOficio('camareros', 'Barcelona') },
        { q: '¿Cuántos camareros necesito para 100 invitados?', a: 'Para un cóctel de pie, cinco o seis, uno de ellos en la barra. Para una cena servida en mesa, ocho o nueve. Es una cuenta de partida: si hay escaleras o la cocina está lejos, suma uno.' },
        { q: '¿Es más caro que en otras ciudades?', a: respuestaComparar('Barcelona') },
        { q: '¿Quién da de alta a los camareros?', a: 'Quien los contrata. Si es una empresa de catering o una agencia, lo hace ella. Si los contratas tú, te toca a ti, aunque sea un solo día. Un autónomo te hace factura y se paga lo suyo.' },
        { q: '¿Tienen que saber de alérgenos?', a: 'Sí. Quien sirve comida sin envasar tiene que poder decir qué alérgenos lleva cada cosa. Dales la lista impresa antes de que salga la primera bandeja.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-camarero-de-eventos">los precios en toda España</A> o mira <A href="/contratar-camareros/barcelona">los camareros de Barcelona</A>.</>}
    >
      <H2 id="precio">Cuánto cuestan los camareros en Barcelona</H2>
      <PreciosOficio oficio="camareros" ciudad="Barcelona" grande />
      <P>Son tarifas de toda España, porque aún no hay bastantes de Barcelona publicadas. <S>Multiplica por las horas de verdad: montar y recoger también se pagan.</S></P>
      <H2 id="cuantos">Cuántos hacen falta</H2>
      <Lista color={C} filas={[
        { que: 'Cóctel de pie', como: 'Uno por cada veinte invitados. Si las bandejas salen de una cocina lejana, uno por cada quince.' },
        { que: 'Cena en mesa', como: 'Uno por cada doce. Con uno por cada veinte, el último plato llega frío.' },
        { que: 'Barra de copas', como: 'Uno por cada cincuenta, más alguien que reponga hielo y recoja vasos.' },
        { que: 'Antes de que llegue nadie', como: 'Dos personas dos horas: mesas, mantelería, copas y el pan con tomate.' },
      ]} />
      <P>Son las cuentas que usamos para empezar a hablar, no una norma. Quien conoce el sitio las ajusta.</P>
      <FotoGrande foto={foto('cambcn-3', 'Varias manos terminan platos iguales alineados en una mesa de cocina', '55% 55%')} pie="Aquí es donde se gana o se pierde el tiempo de toda la cena." />
      <H2 id="sitio">Terraza, masía o nave</H2>
      <Lista color={C} filas={[
        { que: 'Una terraza del Eixample', como: 'Ascensor pequeño y vecinos. Todo sube en cajas y a partir de cierta hora no se arrastra una mesa.' },
        { que: 'Una masía', como: 'En el Maresme, el Vallès o el Penedès. Cocina lejos del jardín: más gente llevando bandejas y un autobús para el equipo.' },
        { que: 'Una nave del Poblenou', como: 'Espacio de sobra y nada dentro. Ni nevera, ni agua a veces. Cuenta el hielo y las barras aparte.' },
        { que: 'Fira o CCIB', como: 'Acreditación, zapatos cómodos y puntualidad de aeropuerto. Los nombres del equipo se dan días antes.' },
      ]} />
      <H2 id="dia">El día del evento</H2>
      <P>Junta a todos cinco minutos antes de abrir. Quién lleva qué zona, qué no puede comer la mesa seis y dónde está el baño, que es lo que más les van a preguntar.</P>
      <P>La lista de <A href={ALERGENOS}>alérgenos es obligatoria</A> también en un evento privado con comida sin envasar si la sirve una empresa. Y guarda cena para el equipo: un camarero que ha comido sonríe a la una de la mañana.</P>
    </GuiaRevista>
  );
}
