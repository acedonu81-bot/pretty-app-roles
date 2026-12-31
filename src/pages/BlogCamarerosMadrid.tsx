import { HandPlatter, Users } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElUltimoMetro from '@/components/blog-guia/ElUltimoMetro';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { MINIMO_JORNADA, NOCHE_MADRID, respuestaOficio } from '@/data/preciosOficios';

const path = '/blog/camareros-eventos-madrid';
const C = '#1D4ED8';

export default function BlogCamarerosMadrid() {
  return (
    <GuiaRevista
      path={path} titulo="Camareros para eventos en Madrid: precio por hora y de noche en 2027" h1="Camareros para eventos en Madrid: el precio por hora y lo que cambia de noche"
      metaDesc="Cuánto cuesta un camarero para un evento en Madrid en 2027, cuánto suma la noche según el convenio y cómo vuelve el equipo cuando cierra el Metro."
      entradilla="A la una y media cierra el Metro. Si tu fiesta acaba después, hay una pregunta que tienes que hacer antes de firmar."
      publicada="2026-05-10" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Camareros"
      migas={[{ nombre: 'Personal para eventos', href: '/blog/staff-para-eventos' }, { nombre: 'Madrid' }]}
      foto={foto('cammad-2', 'Un camarero pasa entre los invitados con una bandeja de minihamburguesas', '45% 50%')} color={C}
      pieza={<ElUltimoMetro articulo={path} />}
      indice={[{ id: 'pieza', label: 'El último metro' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'noche', label: 'Lo que suma la noche' }, { id: 'evento', label: 'Oficina, hotel o finca' }, { id: 'cuantos', label: 'Cuántos necesitas' }]}
      pregunta="¿Organizas o sirves?"
      caminos={[
        { id: 'evento', titulo: 'Busco camareros', Icon: Users, color: C, indice: [{ id: 'papeles', label: 'Con factura o con nómina' }], contenido: <>
          <H2 id="papeles">Con factura o con nómina</H2>
          <Lista color={C} filas={[
            { que: 'Autónomo', como: 'Te hace factura y su seguro es cosa suya. Es lo normal cuando buscas a una o dos personas para una noche.' },
            { que: 'Con nómina', como: 'Le das de alta tú, aunque sea un solo día. Aquí cuentan el mínimo legal y el plus de noche.' },
            { que: 'Catering o empresa', como: 'Traen al equipo y se encargan de los papeles. Pide por escrito cuántos vienen y hasta qué hora.' },
          ]} />
          <P>Lo que no vale es pagar en un sobre al final. Si alguien se quema o se cae, el responsable eres tú.</P>
          <Invitacion color={C} titulo="Di el día, el barrio y cuántos sois" texto="Los camareros que están libres te contestan con su precio." boton="Ver camareros en Madrid" href="/contratar-staff/madrid" />
        </> },
        { id: 'pro', titulo: 'Soy camarero', Icon: HandPlatter, color: '#9A3412', indice: [{ id: 'semana', label: 'Trabajar entre semana' }], contenido: <>
          <H2 id="semana">Trabajar entre semana</H2>
          <P>En Madrid hay eventos de lunes a jueves: presentaciones, desayunos de trabajo, congresos en IFEMA. Acaban a las diez, vuelves en metro y te guardas el sábado para una boda. Di en tu perfil qué mañanas tienes libres, porque casi nadie lo pone.</P>
          <P>Y cuenta el viaje antes de decir que sí a una finca. Dos horas de coche sin cobrar bajan mucho una tarifa buena.</P>
          <Invitacion color="#9A3412" titulo="Que te encuentren de lunes a domingo" texto="Tu tarifa, tu experiencia y los días que puedes." boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un camarero para un evento en Madrid?', a: respuestaOficio('camareros', 'Madrid') },
        { q: '¿Se paga más por trabajar de noche?', a: 'Sí, si está contratado con nómina. El convenio de hostelería de Madrid suma un 1 % de diez a doce y un 25 % de doce a ocho de la mañana. Con cinco horas o más dentro de ese tramo, el turno entero cuenta como nocturno.' },
        { q: '¿Hasta qué hora hay metro en Madrid?', a: 'Hasta la una y media, todos los días. La Comunidad ha anunciado que la línea 6 abrirá toda la noche los fines de semana cuando circule sin conductor, en la primavera de 2027.' },
        { q: '¿Quién paga el taxi del equipo?', a: 'Lo que se pacte antes. Si la fiesta acaba más tarde de la una, ponlo en el presupuesto. Uno para cuatro sale mejor que cuatro.' },
        { q: '¿Cuántos camareros necesito para cien invitados?', a: 'Entre siete y diez si se cena sentado. En un cóctel de pie, cinco o seis y dos en la barra.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-camarero-de-eventos">lo que cobra un camarero de eventos</A> o mira <A href="/blog/cuantos-camareros-necesito-para-mi-boda">cuántos necesitas</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un camarero en Madrid</H2>
      <PreciosOficio oficio="camareros" grande />
      <P>El mínimo de {MINIMO_JORNADA.a2027} es por jornada completa y es lo que no se puede bajar. <S>Quien trabaja bien en eventos cobra más, y en Madrid se nota sobre todo en diciembre.</S></P>
      <H2 id="noche">Lo que suma la noche</H2>
      <P>Si contratas tú con nómina, el <A href={NOCHE_MADRID.url}>convenio de hostelería de Madrid</A> pone el recargo. Es menos de lo que la gente cree.</P>
      <Lista color={C} filas={[
        { que: 'De 22 a 24 h', como: 'Un 1 % más sobre el salario base. Son céntimos.' },
        { que: 'De 0 a 8 h', como: 'Un 25 % más por cada hora. Para un camarero, menos de dos euros la hora.' },
        { que: 'Cinco horas o más', como: 'Si cinco horas del turno caen entre las diez de la noche y las ocho, se paga como nocturno desde el primer minuto.' },
      ]} />
      <P>Con un autónomo no hay convenio que valga: el precio de la madrugada es el que acordéis. Pregúntalo cuando pidas la tarifa.</P>
      <FotoGrande foto={foto('cammad-3', 'Una mano sostiene una tabla de madera con aperitivos en una fiesta', '50% 65%')} pie="En un cóctel la comida tiene que llegar al fondo de la sala, y eso es gente." />
      <H2 id="evento">Oficina, hotel o finca</H2>
      <Lista color={C} filas={[
        { que: 'En la oficina', como: 'Castellana, Azca, Las Tablas. Pregunta en recepción por el montacargas y manda los DNI del equipo el día antes, o se quedan en la puerta.' },
        { que: 'En un hotel', como: 'Casi todos ponen su propio personal. Mira si te dejan traer al tuyo antes de contratar a nadie.' },
        { que: 'En una finca', como: 'Aranjuez, Chinchón, la sierra. No hay transporte de vuelta: el equipo viene en coche o le pones uno.' },
      ]} />
      <H2 id="cuantos">Cuántos necesitas</H2>
      <P>Empieza por uno cada diez o quince invitados sentados y corrige: uno más si la cocina está lejos, uno más si hay barra y uno solo para recoger si sois más de cien. Si dudas entre dos números, coge el alto. Nadie se acuerda de que sobraba un camarero.</P>
    </GuiaRevista>
  );
}
