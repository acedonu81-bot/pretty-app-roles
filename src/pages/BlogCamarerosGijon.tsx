import { UtensilsCrossed, Wine } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EscanciaLaSidra from '@/components/blog-guia/EscanciaLaSidra';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaOficio } from '@/data/preciosOficios';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';

const SIDRA = 'https://www.turismoasturias.es/blog/-/blogs/vocabulario-y-liturgia-de-la-sidra';
const CULIN = 'https://www.turismoasturias.es/es/-/blogs/guia-para-disfrutar-de-la-sidra-asturiana';

const path = '/blog/camareros-eventos-gijon';
const C = '#3F4A1E';

export default function BlogCamarerosGijon() {
  return (
    <GuiaRevista
      path={path} titulo="Camareros para eventos en Gijón: precio 2027 y quién escancia" h1="Camareros para eventos en Gijón: cuánto cuestan y quién echa la sidra"
      metaDesc="Cuánto cuesta un camarero para bodas y eventos en Gijón en 2027, cuántos hacen falta si hay sidra y qué preguntar antes de contratarlos."
      entradilla="Quien escancia no lleva platos. Si hay sidra, hace falta una persona más, y casi nadie lo cuenta."
      publicada="2026-03-21" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Staff"
      migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Gijón' }]}
      foto={fotoCiudad('gijon')!} color={C}
      pieza={<EscanciaLaSidra articulo={path} />}
      indice={[{ id: 'pieza', label: 'Escancia un culín' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sidra', label: 'Si hay sidra' }, { id: 'cuantos', label: 'Cuántos camareros' }, { id: 'sitio', label: 'Casería, playa o centro' }, { id: 'agosto', label: 'Agosto' }]}
      pregunta="¿Buscas camareros o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Organizo un evento', Icon: UtensilsCrossed, color: C, indice: [{ id: 'decir', label: 'Qué decirles al pedir precio' }], contenido: <>
          <H2 id="decir">Qué decirles al pedir precio</H2>
      <Lista color={C} filas={[
        { que: 'Cuántos sois y cómo coméis', como: 'De pie o sentados. Cambia el número de camareros más que ninguna otra cosa.' },
        { que: 'Si habrá sidra', como: 'Y pregunta quién sabe escanciar de verdad. Se nota en el suelo y en la gente.' },
        { que: 'Dónde se lava', como: 'Una casería bonita puede no tener cocina. Las copas sucias van a algún sitio.' },
        { que: 'Cómo vuelven', como: 'Si la fiesta acaba a las cuatro en las afueras, no hay autobús. Arréglalo antes.' },
      ]} />
          <Invitacion color={C} titulo="Di el día y cuántos sois" texto="Ves a la gente de sala que hay y les escribes tú." boton="Ver personal en Gijón" href="/contratar-staff/gijon" />
        </> },
        { id: 'soy', titulo: 'Soy camarero', Icon: Wine, color: '#0E5A6B', indice: [{ id: 'escancio', label: 'Si sabes escanciar, dilo lo primero' }], contenido: <>
          <H2 id="escancio">Si sabes escanciar, dilo lo primero</H2>
          <P>Mucha gente lo pone al final, después de la experiencia y los idiomas. En Gijón va en la primera línea. Un vídeo de diez segundos, con el vaso abajo y sin mirar, dice más que un currículum.</P>
          <P>Y pregunta por el suelo antes de ir. Sobre moqueta o parqué, pide un escanciador con cubeta o una zona fuera. Si no, al final de la noche la culpa es tuya.</P>
          <Invitacion color={"#0E5A6B"} titulo="Que te llamen de las bodas" texto="Tu tarifa por hora, tu zona y si escancias." boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un camarero de eventos en Gijón?', a: respuestaOficio('camareros', 'Gijón') },
        { q: '¿Cuántos camareros hacen falta para una boda de cien personas?', a: 'Sentados y con servicio en mesa, unos siete u ocho. En un cóctel de pie, cuatro o cinco. Si hay sidra escanciada, una o dos personas más que solo hagan eso.' },
        { q: '¿Cuántas botellas de sidra calculo?', a: 'Salen unos seis culines de cada una. Si cada invitado bebe dos, con cien personas son 34 botellas, más lo que cae al suelo. Pide de más: la que sobra se guarda.' },
        { q: '¿Hace falta que un camarero sepa escanciar?', a: 'No todos. Con uno o dos buenos sirve, mientras los demás siguen con la comida. También hay aparatos que echan la sidra solos, aunque a la gente le gusta verlo.' },
        { q: '¿Con cuánto tiempo se contratan?', a: 'Para un sábado de verano, dos meses. En agosto la ciudad está llena y los hosteleros también buscan gente, así que mejor antes.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuantos-camareros-necesito-para-mi-boda">cuántos camareros necesitas para una boda</A> o mira <A href="/blog/cuanto-cobra-un-camarero-de-eventos">cuánto cobra un camarero de eventos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un camarero en Gijón</H2>
      <div className="mb-8"><PreciosOficio oficio="camareros" grande /></div>
      <P>Son tarifas de toda España, porque en Gijón todavía no hay bastantes publicadas. <S>Pregunta siempre por el mínimo de horas: casi nadie va por menos de cuatro.</S></P>
      <H2 id="sidra">Si hay sidra</H2>
      <P>De una botella salen <A href={SIDRA}>seis culines</A>. Se echa poco, menos de un tercio del vaso, y <A href={CULIN}>se bebe de un trago</A>. O sea, que quien escancia no para en toda la noche.</P>
      <Lista color={C} filas={[
        { que: 'Una persona solo para eso', como: 'Por cada cincuenta invitados, más o menos. Si además lleva bandejas, no hará bien ninguna de las dos.' },
        { que: 'Un sitio en el suelo', como: 'Hierba, piedra o una cubeta. Lejos de la pista de baile, que resbala.' },
        { que: 'Vasos', como: 'Se comparten entre amigos en la sidrería. En una boda, mejor uno por persona y una caja de sobra.' },
        { que: 'La sidra, fresca y de pie', como: 'Que alguien la saque por tandas. Caliente no rompe bien en el vaso.' },
      ]} />
      <FotoGrande foto={foto('camgij-2', 'Una mano sostiene un vaso con un culín de sidra recién escanciado', '50% 50%')} pie="Un culín. Si dejas que pierda la espuma, ya es otra bebida." />
      <H2 id="cuantos">Cuántos camareros</H2>
      <Lista color={C} filas={[
        { que: 'Cena sentados', como: 'Uno por cada doce o quince invitados.' },
        { que: 'Cóctel de pie', como: 'Uno por cada veinte o veinticinco, y alguien que recoja copas.' },
        { que: 'Barra', como: 'Uno por cada cincuenta. Dos siempre que haya hora punta, y siempre la hay.' },
        { que: 'Espicha', como: 'De pie, con la comida en el centro. Con pocos camareros va bien, pero no sin escanciador.' },
      ]} />
      <H2 id="sitio">Casería, playa o centro</H2>
      <P>En una casería de las afueras hay sitio y hierba, pero todo llega en furgoneta: hielo, vajilla y personal. Pide que lleguen dos horas y media antes.</P>
      <P>En el centro y en Cimavilla el problema es descargar. Las calles son estrechas y en verano están llenas desde la una. Una carga a las diez de la mañana evita media discusión.</P>
      <P>Junto al mar, el viento. Manteles con pinza, servilletas dentro de la copa y nada de flores altas.</P>
      <H2 id="agosto">Agosto</H2>
      <P>La ciudad junta la feria de muestras, la Semana Grande y la fiesta de la sidra, con cientos de personas escanciando a la vez en la playa de Poniente. Es la mejor semana para venir y la peor para encontrar camareros.</P>
      <P>Si tu evento cae ahí, cierra al equipo en junio y pide un suplente con nombre y teléfono.</P>
    </GuiaRevista>
  );
}
