import { Building2, CalendarClock } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuedanALaUna from '@/components/blog-guia/QuedanALaUna';
import { foto } from '@/components/blog-guia/fotos';
import { MENU_EMPRESA, STAFF, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/como-organizar-fiesta-de-empresa';
const C = '#7C2D12';

export default function BlogOrganizarFiestaEmpresa() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo organizar una fiesta de empresa: guía y presupuesto 2027" h1="Cómo organizar una fiesta de empresa: guía completa y presupuesto 2027"
      metaDesc="Cuánto cuesta organizar una fiesta de empresa: menú por persona en Madrid y Barcelona, DJ y camareros, con fuente, y la lista de qué hacer y cuándo."
      entradilla="La fiesta de empresa se mide a la una de la mañana. A las diez están todos: es obligatorio, aunque no lo ponga en ningún sitio."
      publicada="2026-06-08" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Eventos de empresa', href: '/evento-empresa/contratar-dj' }, { nombre: 'Organizar la fiesta' }]}
      foto={foto('fiestaemp-1', 'Un grupo elegante grita y ríe bajo una lluvia de confeti dorado', '55% 45%')} color={C}
      pieza={<QuedanALaUna articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuántos quedan a la una?' }, { id: 'cuesta', label: 'Cuánto cuesta' }, { id: 'cuando', label: 'Qué hacer y cuándo' }]}
      pregunta="¿Qué fiesta te ha tocado?"
      caminos={[
        { id: 'grande', titulo: 'Una noche con todos', Icon: Building2, color: C, indice: [{ id: 'aguante', label: 'Que se queden' }], contenido: <>
          <H2 id="aguante">Que se queden</H2>
          <Lista color={C} filas={[
            { que: 'El discurso', como: 'Cinco minutos, con una copa en la mano y antes de sentarse. Los datos del trimestre, por correo.' },
            { que: 'La vuelta', como: 'Un autobús o unos taxis pagados. Es lo que decide si alguien se toma la segunda y se queda.' },
            { que: 'La barra', como: 'Cerca de la pista. Si está en otra sala, tienes dos fiestas pequeñas en vez de una.' },
            { que: 'Un sitio sin música', como: 'Para los que no bailan. Con sofás. Si no lo hay, se van a casa y no te dicen por qué.' },
            { que: 'Las canciones', como: 'Tenéis de veintitrés a sesenta años. Díselo al DJ con esas palabras.' },
          ]} />
          <Invitacion color={C} titulo="Pregunta a DJs que hayan hecho empresas" texto="Di el día, cuántos sois y si el sitio tiene sonido. Con factura." boton="Ver DJs para empresas" href="/evento-empresa/contratar-dj" />
        </> },
        { id: 'pequena', titulo: 'Somos treinta', Icon: CalendarClock, color: '#1E40AF', indice: [{ id: 'treinta', label: 'Con treinta es otra cosa' }], contenido: <>
          <H2 id="treinta">Con treinta es otra cosa</H2>
          <P>Un reservado, una mesa larga y alguien que haga algo entre plato y plato. Un DJ con treinta personas en una sala para doscientas da pena. En un sitio pequeño, los mismos treinta parecen un lío.</P>
          <P>Y mira el jueves. Los sitios están más vacíos, contestan antes y nadie tiene que buscar canguro para el sábado.</P>
          <Invitacion color="#1E40AF" titulo="Un mago por las mesas rompe el hielo" texto="Nadie tiene que bailar, y todos tienen de qué hablar al día siguiente." boton="Ver magos" href="/contratar-mago" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta organizar una fiesta de empresa?', a: `Lo que más pesa es la cena. En Navidad de 2026, los menús de empresa iban de ${MENU_EMPRESA.madrid} por persona en dos restaurantes de Madrid y de ${MENU_EMPRESA.barcelona} en Barcelona. La música suma poco: solo el DJ, 4 horas salen por ${rangoHoras(4)}, según la tarifa que publican los DJs de XPEAK.` },
        { q: '¿Qué proveedores necesito para una fiesta de empresa?', a: 'Sitio, comida y música. Con eso hay fiesta. Lo siguiente que más se agradece es la vuelta a casa. Fotógrafo, animación y photocall, si sobra presupuesto.' },
        { q: '¿Con cuánta antelación hay que organizarla?', a: 'Para diciembre, empieza en septiembre: todo el mundo busca los mismos tres viernes. Para el resto del año, con seis u ocho semanas llegas bien.' },
        { q: '¿Hace falta contratar un DJ o vale con una lista?', a: 'Con treinta personas y ganas de hablar, vale una lista. Si queréis que se baile, no: alguien tiene que ver que la pista se vacía y cambiar de canción.' },
      ]}
      sigue={<>Sigue con <A href="/blog/ideas-eventos-empresa-originales">ideas para eventos de empresa</A> o con <A href="/blog/dj-empresa-precio">lo que cuesta un DJ para la empresa</A>.</>} tag="Eventos"
    >
      <P>Te lo han encargado a ti porque «se te dan bien estas cosas». Para que salga bien hacen falta tres: <S>comer sin esperar, un sitio donde se pueda hablar y música que no eche a nadie</S>. Todo lo demás es decoración.</P>
      <H2 id="cuesta">Cuánto cuesta</H2>
      <Cifra n={MENU_EMPRESA.madrid} color={C}>por persona costaba el menú de empresa en dos restaurantes de Madrid en la Navidad de 2026. En Barcelona, {MENU_EMPRESA.barcelona}.</Cifra>
      <div className="mb-8"><PreciosDj
        filas={[
          { que: 'Menú de empresa en Madrid, por persona', precio: MENU_EMPRESA.madrid },
          { que: 'Menú de empresa en Barcelona, por persona', precio: MENU_EMPRESA.barcelona },
          { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
          { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
          { que: 'Camarero o personal de sala, por hora', precio: STAFF.rango },
        ]}
        fuentes={['menus', 'xpeak', 'disco', 'staff']}
      /></div>
      <P>Haz la cuenta por cabeza. La comida se multiplica por el número de personas; el DJ, no. Con cien, la música sale a muy poco por barba, y es lo que hace que se queden.</P>
      <FotoGrande foto={foto('fiestaemp-2', 'Cinco personas arregladas charlan en un sofá con copas en la mano', '50% 40%')} pie="Pon un sofá. En todas las fiestas hay cinco que no van a bailar nunca y también son tuyos." />
      <H2 id="cuando">Qué hacer y cuándo</H2>
      <Lista color={C} filas={[
        { que: 'Tres meses antes', como: 'Fecha, dinero y sitio. En ese orden, y con el sí de quien firma.' },
        { que: 'Dos meses', como: 'Comida y música cerradas. Manda la invitación ya, con la hora de acabar.' },
        { que: 'Tres semanas', como: 'Quién viene, quién no come qué y cómo se vuelve a casa.' },
        { que: 'La semana antes', como: 'Un mensaje igual para todos los proveedores: dirección, hora de montaje, dónde se descarga y tu teléfono.' },
        { que: 'Esa noche', como: 'Deja de organizar a las diez. Dale el teléfono a otro y tómate algo.' },
      ]} />
    </GuiaRevista>
  );
}
