import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DieciochoMinutos from '@/components/blog-guia/DieciochoMinutos';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8416&k=val';

const path = '/blog/dj-bodas-valencia';
const C = '#B45309';

export default function BlogDJBodaValencia() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Valencia: precio 2027 y los minutos del arroz" h1="DJ para bodas en Valencia: cuánto cuesta y qué pone mientras sale el arroz"
      metaDesc="Cuánto cuesta un DJ para una boda en Valencia en 2027, qué hacer con los 18 minutos del arroz y qué cambia entre una alquería, la playa y el centro."
      entradilla="En una boda valenciana manda el arroz. El DJ tiene que llenar lo que tarda, ni más ni menos."
      publicada="2026-05-28" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Valencia' }]}
      foto={fotoCiudad('valencia')!} color={C}
      pieza={<DieciochoMinutos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Dieciocho minutos' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'cocina', label: 'Hablar con la cocina' }, { id: 'sitio', label: 'Alquería, playa o centro' }, { id: 'ruido', label: 'Hasta qué hora' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si habla con el catering', como: 'Quién avisa a quién cuando entra el arroz. Con un mensaje basta, pero hay que acordarlo.' },
            { que: 'Qué hace en el cóctel', como: 'Es la parte más larga y la que menos se prepara. Pídele una lista de media hora.' },
            { que: 'Si lleva luz', como: 'En una alquería, cuando se va el sol, el jardín se queda a oscuras.' },
            { que: 'Cuánto cuesta la hora extra', como: 'En Valencia las bodas de mediodía se alargan. Cerradla antes.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Valencia" href="/contratar-dj/valencia" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1D4ED8', indice: [{ id: 'hueco', label: 'Llenar un hueco exacto' }], contenido: <>
          <H2 id="hueco">Llenar un hueco exacto</H2>
          <P>Ten siempre a mano cinco canciones que puedas cortar en cualquier estribillo y una larga para estirar. Si la cocina dice «tres minutos más», no puedes abrir la carpeta a buscar.</P>
          <P>La última antes del plato, conocida y tranquila. La gente se sienta tarareando y no hay que pedir por el micro que vuelvan a la mesa.</P>
          <Invitacion color="#1D4ED8" titulo="Que te escriban las parejas de Valencia" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Valencia?', a: respuestaPrecioBoda('valencia') },
        { q: '¿Cuánto tarda el arroz y qué se pone mientras?', a: 'Entre 16 y 20 minutos desde que se echa, según el grano. Son unas cinco canciones. Van bien las que se cantan desde la mesa, sin sacar a la gente a bailar.' },
        { q: '¿Cuántas horas de DJ se contratan?', a: 'Seis de fiesta es lo habitual. En una boda de mediodía con cóctel largo, súmale tres o cuatro más de música suave.' },
        { q: '¿Se puede poner música en una alquería hasta tarde?', a: 'Depende de su licencia y de los vecinos. Muchas tienen limitador y hora de cierre. Pregunta al sitio, no al DJ, y pásale la respuesta.' },
        { q: '¿Qué fechas se llenan antes?', a: 'Los sábados de mayo, junio, septiembre y octubre. Del 15 al 19 de marzo, con las Fallas, entrar en el centro con un equipo es otra historia.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/contratar-dj/valencia">los DJs de Valencia</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Valencia</H2>
      <PreciosBodaCiudad ciudad="valencia" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Valencia con el precio publicado. <S>Compara siempre con las mismas horas y con el mismo equipo.</S></P>
      </PreciosBodaCiudad>
      <H2 id="cocina">Hablar con la cocina</H2>
      <Lista color={C} filas={[
        { que: 'Cuando entra el arroz', como: 'La cocina avisa al DJ. Empieza la cuenta y las canciones de cantar.' },
        { que: 'A los diez minutos', como: 'Nada de bailes ni de sorpresas. Si levantas a la gente ahora, el plato sale a una sala vacía.' },
        { que: 'A los quince', como: 'Baja un poco. Los camareros ocupan su sitio y la gente lo nota.' },
        { que: 'Cuando sale', como: 'Música de fondo y silencio en el micro. El mejor sonido de la boda es el de cien cucharas.' },
      ]} />
      <FotoGrande foto={foto('djval-2', 'Un grupo de amigos baila al aire libre bajo bombillas colgadas, de noche', '55% 60%')} pie="Después del arroz y el café, con el sol ya bajo. Ahí empieza la otra boda." />
      <H2 id="sitio">Alquería, playa o centro</H2>
      <Lista color={C} filas={[
        { que: 'Una alquería', como: 'Huerta alrededor y patio con paredes: suena bien y se oye lejos. Pide que los altavoces miren hacia la casa.' },
        { que: 'La playa', como: 'Del Saler a la Patacona. Arena, sal y viento de tarde. El equipo va sobre tarima y tapado hasta que se usa.' },
        { que: 'El centro', como: 'Palacios y hoteles del Carmen. Techos altos, mucho eco y carga y descarga por horas: que el DJ llegue pronto.' },
      ]} />
      <P>En julio y agosto la máxima media ronda los 30 grados con casi un 70 % de humedad, según <A href={CLIMA}>AEMET</A>. La pista de baile, mejor a la sombra o cuando caiga el sol.</P>
      <H2 id="ruido">Hasta qué hora</H2>
      <P>Pedid al sitio tres horas por escrito: la de bajar el volumen, la de apagar y la de tener todo recogido. Entre la segunda y la tercera suele haber una sorpresa en la factura.</P>
      <P>Si tenéis que cerrar a las dos, empezad la fiesta a las siete. Una boda que acaba pronto con la pista llena se recuerda mejor que una que se alarga con diez personas.</P>
    </GuiaRevista>
  );
}
