import { HandPlatter, Users } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElSabadoDeLaFeria from '@/components/blog-guia/ElSabadoDeLaFeria';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaComparar, respuestaOficio } from '@/data/preciosOficios';

const path = '/blog/camareros-eventos-sevilla';
const C = '#B91C1C';

export default function BlogCamarerosSevilla() {
  return (
    <GuiaRevista
      path={path} titulo="Camareros y cocteleros para eventos en Sevilla: precio 2027" h1="Camareros y cocteleros en Sevilla: cuánto cuestan y qué fechas evitar"
      metaDesc="Cuánto cuesta un camarero o un coctelero en Sevilla en 2027 y qué sábados de primavera cuesta más encontrarlos: Feria, comuniones y Rocío."
      entradilla="En abril, media ciudad está de fiesta y la otra media, sirviéndola. Elige bien el sábado y tendrás equipo."
      publicada="2026-05-06" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Camareros"
      migas={[{ nombre: 'Personal para eventos', href: '/blog/staff-para-eventos' }, { nombre: 'Sevilla' }]}
      foto={fotoCiudad('sevilla')!} color={C}
      pieza={<ElSabadoDeLaFeria articulo={path} />}
      indice={[{ id: 'pieza', label: 'Qué sábado eliges' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'coctelero', label: 'Contratar un coctelero' }, { id: 'calor', label: 'De junio a septiembre' }, { id: 'caseta', label: 'Montar una caseta' }]}
      pregunta="¿Organizas o sirves?"
      caminos={[
        { id: 'evento', titulo: 'Busco camareros', Icon: Users, color: C, indice: [{ id: 'pedir', label: 'Cómo pedirlo' }], contenido: <>
          <H2 id="pedir">Cómo pedirlo para que te contesten</H2>
          <Lista color={C} filas={[
            { que: 'Fecha y horas', como: 'De montaje a recogida, no de aperitivo a baile. Son dos horas más y hay que pagarlas.' },
            { que: 'Qué se sirve', como: 'Cóctel, sentado o barra. Quien lleva bien una bandeja no siempre sabe llevar una mesa.' },
            { que: 'Quién manda', como: 'Con más de cuatro, pide a uno que sea el responsable. Tú hablas con uno y él con el resto.' },
            { que: 'Ropa', como: 'De julio a septiembre, sin chaqueta. Lo van a agradecer ellos y las copas.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántos invitados" texto="Los camareros que están libres te contestan con su precio." boton="Ver camareros en Sevilla" href="/contratar-staff/sevilla" />
        </> },
        { id: 'pro', titulo: 'Soy camarero', Icon: HandPlatter, color: '#1E3A8A', indice: [{ id: 'abril', label: 'No venderlo todo en abril' }], contenido: <>
          <H2 id="abril">No lo vendas todo en abril</H2>
          <P>La Feria son seis días seguidos de jornadas largas y con dinero rápido. Las bodas son un sábado cada semana hasta octubre. Si una familia te pide un sábado de mayo en febrero, contesta el mismo día aunque estés pensando en el Real.</P>
          <P>Y si haces cócteles, dilo lo primero. Se busca más de lo que se encuentra.</P>
          <Invitacion color="#1E3A8A" titulo="Que te llamen también en octubre" texto="Tu tarifa, tu experiencia y los días que tienes libres." boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un camarero para un evento en Sevilla?', a: respuestaOficio('camareros', 'Sevilla') },
        { q: '¿Cuándo es la Feria de Abril de 2027?', a: 'Del martes 13 al domingo 18 de abril, con el pescaíto la noche del lunes 12. Esa semana es la más difícil del año para encontrar camareros.' },
        { q: '¿Cuánto cuesta contratar un coctelero?', a: 'Se paga por horas, como el resto del equipo de barra, y aparte van la bebida, el hielo y los vasos. Si trae barra portátil y material, pide que te lo ponga en otra línea.' },
        { q: '¿Cuántos camareros necesito?', a: 'Uno por cada diez o quince invitados si se cena sentado, y algo menos en un cóctel de pie. En una barra libre, uno detrás por cada cincuenta personas y otro recogiendo.' },
        { q: '¿Cambia mucho el precio de una ciudad a otra?', a: respuestaComparar('Sevilla') },
      ]}
      sigue={<>Sigue con <A href="/blog/contratar-barman-evento-privado">cómo contratar un barman</A> o mira <A href="/blog/dj-bodas-sevilla">las bodas en Sevilla</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un camarero</H2>
      <PreciosOficio oficio="camareros" grande />
      <P>Son tarifas de toda España, porque de Sevilla no hay bastantes publicadas. <S>En Semana Santa y en Feria esa hora se paga más</S>: es la ley de la semana en la que todos llaman a los mismos.</P>
      <H2 id="coctelero">Contratar un coctelero</H2>
      <P>Un coctelero no es un camarero que sabe hacer mojitos. Llega antes, corta la fruta, calcula el hielo y te dice cuántas botellas comprar. Contrátalo si vas a servir cócteles de verdad. Para rebujito y combinados te sobra con alguien rápido.</P>
      <Lista color={C} filas={[
        { que: 'Carta corta', como: 'Tres cócteles y uno sin alcohol. Con diez, la cola llega a la puerta.' },
        { que: 'Uno en jarra', como: 'Que uno de los tres se pueda dejar hecho. Salva la primera media hora, cuando piden todos a la vez.' },
        { que: 'El hielo', como: 'Es lo que se acaba. En verano calcula un kilo largo por persona y dónde guardarlo.' },
      ]} />
      <FotoGrande foto={foto('camsev-3', 'Un cóctel verde con hierbabuena y lima sobre una mesa al sol', '50% 60%')} pie="Bonito, pero son dos minutos por copa: haz la cuenta con cien invitados." />
      <H2 id="calor">De junio a septiembre</H2>
      <P>La fiesta empieza tarde y el equipo monta a las seis de la tarde, con todo el calor. Pon agua, sombra y un ventilador donde trabajan ellos, no solo donde se sientan los invitados. Un camarero mareado es una mesa sin servir.</P>
      <H2 id="caseta">Montar una caseta o una cena dentro</H2>
      <P>Pide el equipo para toda la semana y con descanso a mitad. Quien aguanta seis noches seguidas a las tres de la mañana ya no sonríe el sábado, que es cuando vienen tus clientes.</P>
      <FotoGrande foto={foto('camsev-2', 'Interior de una caseta de la Feria con mesas y sillas verdes, todavía vacía', '50% 60%')} pie="Una caseta antes de abrir. A las tres de la tarde no cabe nadie más." />
    </GuiaRevista>
  );
}
