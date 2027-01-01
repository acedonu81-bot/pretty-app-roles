import { Briefcase, ClipboardList } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CambiaLaHora from '@/components/blog-guia/CambiaLaHora';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { rangoHoras } from '@/data/tarifasDj';
import { EN_VIVO, MAGO, STAFF, rangoDiscoMovil } from '@/data/preciosDjFuentes';

const path = '/blog/organizar-evento-empresa-paso-a-paso';
const C = '#14532D';

export default function BlogOrganizarEventoEmpresaPasoAPaso() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo organizar un evento de empresa paso a paso en 2027" h1="Cómo organizar un evento de empresa paso a paso"
      metaDesc="Qué decidir primero, a quién llamar y cuándo, cuánto cuestan el DJ, la música y el personal en 2027, y una hoja con horarios para que nadie se pierda."
      entradilla="El plan aguanta hasta que alguien cambia la hora. Ahí se ve quién lo llevaba."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Empresas"
      migas={[{ nombre: 'Eventos de empresa', href: '/organizar-eventos' }, { nombre: 'Paso a paso' }]}
      foto={foto('orgpas-1', 'Un hombre habla de pie ante un local lleno de gente sentada a las mesas', '50% 50%')} color={C}
      pieza={<CambiaLaHora articulo={path} />}
      indice={[{ id: 'pieza', label: 'Cambia la hora' }, { id: 'antes', label: 'Antes de llamar a nadie' }, { id: 'calendario', label: 'Qué hacer y cuándo' }, { id: 'precio', label: 'Cuánto cuesta cada cosa' }, { id: 'hoja', label: 'La hoja de la noche' }, { id: 'falla', label: 'Lo que suele fallar' }]}
      pregunta="¿Lo organizas o trabajas en ellos?"
      caminos={[
        { id: 'organizo', titulo: 'Me ha tocado a mí', Icon: ClipboardList, color: C, indice: [{ id: 'jefe', label: 'Lo que tienes que sacarle a tu jefe' }], contenido: <>
          <H2 id="jefe">Lo que tienes que sacarle a tu jefe</H2>
      <Lista color={C} filas={[
        { que: 'Un número', como: 'Cuánto hay, con impuestos. «Algo apañado» no es un presupuesto.' },
        { que: 'Para qué es', como: 'Dar las gracias, vender o presentar algo. Si son las tres, no saldrá ninguna.' },
        { que: 'Quién decide', como: 'Una persona. Con cinco opinando, las servilletas duran dos semanas.' },
        { que: 'Si va a hablar', como: 'Y cuánto. Ponlo en el horario con cinco minutos de más, que los usará.' },
      ]} />
          <Invitacion color={C} titulo="Pide varios oficios a la vez" texto="Di el día, el sitio y a quién necesitas. Te contesta quien esté libre." boton="Pedir profesionales" href="/pedir" />
        </> },
        { id: 'trabajo', titulo: 'Trabajo en eventos', Icon: Briefcase, color: '#1E3A5F', indice: [{ id: 'facil', label: 'Pónselo fácil a quien organiza' }], contenido: <>
          <H2 id="facil">Pónselo fácil a quien organiza</H2>
          <P>Casi nunca es su trabajo. Le ha caído encima y tiene miedo de olvidarse de algo. Mándale una lista corta: qué necesitas, a qué hora llegas y qué enchufe usas.</P>
          <P>Presupuesto con impuestos, factura rápida y un teléfono que se coja. En empresas repiten cada año, y repiten con quien no dio trabajo.</P>
          <Invitacion color={"#1E3A5F"} titulo="Que te encuentren las empresas" texto="Tu oficio, tu zona y lo que cobras." boton="Crear mi perfil" href="/auth?mode=register&role=event_manager" />
        </> },
      ]}
      faqs={[
        { q: '¿Con cuánto tiempo se organiza un evento de empresa?', a: 'Tres meses para cien personas, sin agobios. En seis semanas también sale, si no es diciembre ni junio. Lo primero que se agota es el sitio, después el DJ y el catering.' },
        { q: '¿Cuánto cuesta el personal de un evento de empresa?', a: `Un camarero o una azafata piden ${STAFF.rango} la hora, según los ${STAFF.n} que publican su tarifa en XPEAK. Un DJ solo, 4 horas, ${rangoHoras(4)}. Con su equipo, ${rangoDiscoMovil(4)}.` },
        { q: '¿Hace falta una agencia?', a: 'Para una cena de ochenta personas, no. Para trescientas con escenario, pantallas y autobuses, te ahorra dinero además de sueño.' },
        { q: '¿Cómo se reparte el presupuesto?', a: 'Empieza por lo que no se puede quitar: sitio y comida. Lo que queda es para música, personal y detalles. Guarda una parte sin asignar, porque siempre aparece algo.' },
        { q: '¿Qué hago si algo cambia el mismo día?', a: 'Un solo mensaje, igual para todos, con la hora nueva. Y pide que contesten «visto». Quien no conteste en diez minutos, llamada.' },
      ]}
      sigue={<>Sigue con <A href="/blog/ideas-eventos-empresa-originales">ideas para eventos de empresa</A> o con <A href="/blog/como-contratar-personal-para-un-evento">cómo contratar al personal</A>.</>}
    >
      <H2 id="antes">Antes de llamar a nadie</H2>
      <P>Tres datos: cuántos sois, qué día y cuánto hay. Con eso cualquiera te da precio en una tarde. Sin eso te mandan un catálogo.</P>
      <P>Si el día no está decidido, da dos opciones. Un jueves suele tener más sitios libres que un viernes, y el lunes la gente viene a trabajar con buena cara.</P>
      <H2 id="calendario">Qué hacer y cuándo</H2>
      <Lista color={C} filas={[
        { que: 'Tres meses antes', como: 'El sitio y la fecha. Visítalo a la misma hora del evento, para ver la luz, el ruido y el aparcamiento.' },
        { que: 'Dos meses antes', como: 'Comida, música y sonido. Pregunta qué trae cada uno, que los altavoces a veces no los trae nadie.' },
        { que: 'Un mes antes', como: 'Invitaciones, con las alergias en la misma respuesta. Y autobús, si se va a beber.' },
        { que: 'Dos semanas antes', como: 'Camareros, azafatas y fotógrafo cerrados. Número de invitados casi definitivo.' },
        { que: 'La semana antes', como: 'Una llamada a cada uno para repasar la hora. Cinco minutos por llamada.' },
        { que: 'El día después', como: 'Las gracias, las fotos y las facturas. Apunta qué harías distinto, que el año que viene no te acordarás.' },
      ]} />
      <FotoGrande foto={foto('orgpas-2', 'Dos mujeres buscan una acreditación en la mesa de registro', '50% 40%')} pie="Las acreditaciones, puestas la tarde anterior. Por la mañana ya no da tiempo." />
      <H2 id="precio">Cuánto cuesta cada cosa</H2>
      <PreciosDj grande filas={[
        { que: 'Camarero o azafata, por hora', precio: STAFF.rango },
        { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
        { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
        { que: 'Un músico en directo', precio: EN_VIVO.solista },
        { que: 'Una banda', precio: EN_VIVO.banda },
        { que: 'Mago', precio: MAGO.rango },
      ]} fuentes={['staff', 'xpeak', 'disco', 'vivo', 'mago']}>
        <P>La comida y el sitio cambian demasiado de una ciudad a otra para darte una cifra seria. <S>Pide tres presupuestos con el mismo texto, o no podrás compararlos.</S></P>
      </PreciosDj>
      <H2 id="hoja">La hoja de la noche</H2>
      <P>Una cara de folio. Hora, qué pasa, quién lo hace y su teléfono. La tienen todos: la cocina, el DJ, la puerta y el director.</P>
      <Lista color={C} filas={[
        { que: '19:00', como: 'Llegan DJ y técnico. Prueba de sonido y del micrófono.' },
        { que: '20:30', como: 'Personal en su sitio. Música baja.' },
        { que: '21:00', como: 'Entran los invitados. Una copa en la mano antes de cinco minutos.' },
        { que: '21:30', como: 'Discurso. Antes de la cena, nunca entre platos.' },
        { que: '21:45', como: 'Cena. El DJ no sube el volumen hasta el postre.' },
        { que: '00:00', como: 'Baile. El primer autobús sale a la una y media.' },
      ]} />
      <H2 id="falla">Lo que suele fallar</H2>
      <P>El micrófono, porque nadie lo probó con la sala llena. El ordenador de la presentación, que no tiene el cable que hace falta. Y el vegetariano, que avisó y nadie lo apuntó.</P>
      <P>Las tres se arreglan con una persona que no tenga otra cosa que hacer esa noche. No puedes ser tú si además das la bienvenida.</P>
    </GuiaRevista>
  );
}
