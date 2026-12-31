import { HandPlatter, Users } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LosKilometrosDeLaCena from '@/components/blog-guia/LosKilometrosDeLaCena';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaComparar, respuestaOficio } from '@/data/preciosOficios';

const path = '/blog/camareros-eventos-manresa';
const C = '#3F6212';

export default function BlogCamarerosManresa() {
  return (
    <GuiaRevista
      path={path} titulo="Camareros para bodas y fiestas en Manresa y el Bages: precio 2027" h1="Camareros para bodas y fiestas en Manresa y el Bages: cuántos y cuánto cuestan"
      metaDesc="Cuánto cuesta un camarero para una boda o una fiesta en Manresa y el Bages en 2027, cuántos necesitas y por qué importa dónde está la cocina."
      entradilla="En una boda de masía el que más anda no es el que baila. Mueve la cocina de sitio y verás hasta dónde llegan tus camareros."
      publicada="2026-04-12" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Camareros"
      migas={[{ nombre: 'Personal para eventos', href: '/blog/staff-para-eventos' }, { nombre: 'Manresa' }]}
      foto={fotoCiudad('manresa')!} color={C}
      pieza={<LosKilometrosDeLaCena articulo={path} />}
      indice={[{ id: 'pieza', label: 'Los kilómetros de la cena' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sitio', label: 'Masía, local o plaza' }, { id: 'fiesta', label: 'Si es una fiesta' }]}
      pregunta="¿Organizas o sirves?"
      caminos={[
        { id: 'boda', titulo: 'Busco camareros', Icon: Users, color: C, indice: [{ id: 'visita', label: 'Lo que miras en la visita' }], contenido: <>
          <H2 id="visita">Lo que miras el día de la visita</H2>
          <Lista color={C} filas={[
            { que: 'El camino', como: 'Anda tú de la cocina a la última mesa y cuenta los pasos. Mira si hay escalones, grava o cuesta. De noche todo eso se multiplica.' },
            { que: 'La luz', como: 'Una guirnalda sobre las mesas no ilumina el camino de vuelta. Pide dos focos bajos donde se pisa.' },
            { que: 'El agua', como: 'Dónde se lavan las copas. Si la pila está en el otro edificio, alquila más copas y no las laves esa noche.' },
            { que: 'La vuelta', como: 'A las tres de la mañana no hay tren ni autobús. Pregunta al equipo cuántos coches traen y dónde aparcan.' },
          ]} />
          <Invitacion color={C} titulo="Di el día, el sitio y cuántos sois" texto="Los camareros que pueden ir te contestan con su precio." boton="Ver camareros en Manresa" href="/contratar-staff/manresa" />
        </> },
        { id: 'pro', titulo: 'Soy camarero', Icon: HandPlatter, color: '#1D4ED8', indice: [{ id: 'zona', label: 'Trabajar en el Bages' }], contenido: <>
          <H2 id="zona">Trabajar en el Bages</H2>
          <P>Las masías llaman a los mismos equipos cada verano. Se entra supliendo a alguien un sábado y haciéndolo bien. Lleva zapato con suela de goma, un abridor tuyo y otra camisa en el coche.</P>
          <P>Di siempre si tienes coche. Aquí vale tanto como la experiencia: hay masías a media hora de Manresa a las que no llega nada más.</P>
          <Invitacion color="#1D4ED8" titulo="Que te llamen a ti primero" texto="Tu tarifa, tu experiencia y hasta dónde te mueves." boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un camarero para una boda en Manresa?', a: respuestaOficio('camareros', 'Manresa') },
        { q: '¿Cuántos camareros hacen falta?', a: 'Como punto de partida, uno por cada diez o quince invitados si se cena sentado. Con la cocina lejos o en cuesta, dos más.' },
        { q: '¿Es más barato que en Barcelona?', a: respuestaComparar('Manresa') },
        { q: '¿Pueden venir camareros de Barcelona a una masía del Bages?', a: 'Sí. Son unos sesenta kilómetros. Pregunta cuánto suma el viaje y desde qué hora cuentan: al salir de casa o al llegar.' },
        { q: '¿Y si solo quiero gente para la barra?', a: 'Se puede. Para una fiesta de cien personas empieza con dos detrás de la barra y uno recogiendo vasos, que es el que siempre falta.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuantos-camareros-necesito-para-mi-boda">cuántos camareros necesitas</A> o busca <A href="/contratar-dj/manresa">DJs en Manresa</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un camarero</H2>
      <PreciosOficio oficio="camareros" grande />
      <P>Son tarifas de toda España: del Bages hay muy pocas publicadas. <S>Lo que más cambia aquí es el viaje y la hora a la que se acaba.</S> Pide que te lo pongan en dos líneas aparte.</P>
      <H2 id="sitio">Masía, local o plaza</H2>
      <Lista color={C} filas={[
        { que: 'En una masía', como: 'La cocina del catering se monta donde llega la furgoneta, no donde queda bien. Pregunta ese punto exacto antes de colocar las mesas.' },
        { que: 'En un local de Manresa', como: 'Todo está a diez pasos y con menos gente basta. A cambio hay hora de cierre: el equipo tiene que empezar a recoger con vosotros todavía dentro.' },
        { que: 'En la plaza del pueblo', como: 'Fiesta mayor, cena popular, aniversario. Vasos que no se rompan, muchas papeleras y alguien solo para el agua.' },
      ]} />
      <FotoGrande foto={foto('camman-2', 'Un camarero lleva dos platos con ensalada y tostas', '55% 60%')} pie="Dos en una mano y uno en la otra: así salen las cuentas de arriba." />
      <H2 id="fiesta">Si es una fiesta y no una boda</H2>
      <P>Un cumpleaños de cuarenta personas en un local alquilado no necesita equipo. Con una persona que monte, rellene y recoja, tú estás en tu fiesta y no en la cocina. Son cinco o seis horas de una persona, y es el dinero mejor gastado de la noche.</P>
      <P>Pregunta en el local qué te dejan hacer: si puedes llevar tu bebida, a qué hora se apaga la música y quién friega el suelo.</P>
    </GuiaRevista>
  );
}
