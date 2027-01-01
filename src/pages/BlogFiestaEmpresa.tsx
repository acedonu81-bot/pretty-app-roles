import { BriefcaseBusiness, ClipboardList } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QueVaPrimero from '@/components/blog-guia/QueVaPrimero';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { EN_VIVO, MAGO, MENU_EMPRESA, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/como-organizar-fiesta-empresa';
const C = '#9D174D';

export default function BlogFiestaEmpresa() {
  return (
    <GuiaRevista
      path={path} titulo="Organizar una fiesta de empresa: qué hacer primero (2027)" h1="Organizar una fiesta de empresa: qué va primero y qué puede esperar"
      metaDesc="Siete pasos para organizar una fiesta de empresa sin volver atrás: fecha, presupuesto, sitio, avisos, alergias, menú y música. Con precios y calendario."
      entradilla="Te ha tocado organizarla. Casi todo lo que sale mal es por hacerlo en otro orden."
      publicada="2026-05-04" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Empresas"
      migas={[{ nombre: 'Blog', href: '/blog' }, { nombre: 'Fiesta de empresa' }]}
      foto={foto('orgemp-1', 'Compañeros de trabajo ríen y brindan en la oficina entre confeti', '50% 40%')} color={C}
      pieza={<QueVaPrimero articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Qué va primero?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'calendario', label: 'El calendario' }, { id: 'correo', label: 'El correo que se contesta' }, { id: 'formato', label: 'Qué tipo de fiesta' }, { id: 'mal', label: 'Lo que suele salir mal' }]}
      pregunta="¿La organizas o trabajas en ella?"
      caminos={[
        { id: 'organizo', titulo: 'La organizo yo', Icon: ClipboardList, color: C, indice: [{ id: 'pedir', label: 'Qué pedir a cada uno' }], contenido: <>
          <H2 id="pedir">Qué pedir a cada uno</H2>
          <Lista color={C} filas={[
            { que: 'Al sitio', como: 'Hasta qué hora, si hay un espacio solo para vosotros, qué pasa si al final sois diez menos y si dejan traer música.' },
            { que: 'Al de la comida', como: 'Precio cerrado con bebida, y cómo sirve a quien no puede comer de todo. Por escrito.' },
            { que: 'Al DJ', como: 'Qué equipo trae, a qué hora monta y si puede bajar el volumen durante la cena. Dile la edad media.' },
            { que: 'A tu jefe', como: 'Si va a hablar, cuánto. Tres minutos, antes del primer plato y con micro.' },
          ]} />
          <Invitacion color={C} titulo="¿Te falta la música o el mago?" texto="Di el día, el sitio y cuántos sois. Te contestan los que pueden ir." boton="Pedir precio" href="/pedir" />
        </> },
        { id: 'trabajo', titulo: 'Trabajo en eventos', Icon: BriefcaseBusiness, color: '#0F766E', indice: [{ id: 'oferta', label: 'Que te elijan' }], contenido: <>
          <H2 id="oferta">Que te elija quien no sabe de esto</H2>
          <P>Quien te escribe lo hace una vez al año y tiene miedo de quedar mal. Contesta con una cifra, lo que entra y lo que no. Si necesita tres correos para entenderte, se irá con otro.</P>
          <P>Mándale la factura a nombre de la empresa sin que te la pida y pregunta cuándo pagan. Muchas lo hacen a 30 o 60 días: mejor saberlo antes.</P>
          <Invitacion color="#0F766E" titulo="Que te encuentren las empresas" texto="Tu trabajo, tu tarifa y tu zona en una página." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué es lo primero al organizar una fiesta de empresa?', a: 'El día y cuántos sois, aunque sea a ojo. Sin eso nadie te puede dar precio. Después va el presupuesto por persona, y con esas dos cosas ya puedes buscar sitio.' },
        { q: '¿Con cuánta antelación se organiza?', a: 'Para diciembre, el sitio en septiembre. El resto del año bastan seis u ocho semanas. La música y el mago, en cuanto tengas el sitio cerrado.' },
        { q: '¿Cuánto cuesta por persona?', a: `El menú es lo que más pesa: ${MENU_EMPRESA.madrid} por persona en dos restaurantes de Madrid en la Navidad de 2026. La música se reparte entre todos: un DJ de 4 horas cuesta ${rangoHoras(4)}, así que entre cincuenta sale a pocos euros cada uno.` },
        { q: '¿Mejor comida o cena?', a: 'Comida si hay gente con niños o que vive lejos: viene más gente y nadie conduce de noche. Cena si queréis baile de verdad.' },
        { q: '¿Hay que invitar a las parejas?', a: 'Decídelo antes de avisar y dilo en el primer mensaje. Si no lo dices, lo preguntará la mitad y la otra mitad se presentará con ella.' },
      ]}
      sigue={<>Si ya tienes el orden claro, mira <A href="/blog/como-organizar-fiesta-de-empresa">cómo repartir el presupuesto</A> o <A href="/blog/tipos-de-animacion-para-eventos">qué animación poner</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta cada cosa</H2>
      <div className="mb-8"><PreciosDj grande
        filas={[
          { que: 'Menú en Madrid, por persona', precio: MENU_EMPRESA.madrid },
          { que: 'Menú en Barcelona, por persona', precio: MENU_EMPRESA.barcelona },
          { que: 'DJ, 4 horas', precio: rangoHoras(4) },
          { que: 'DJ con equipo y luces, 4 horas', precio: rangoDiscoMovil(4) },
          { que: 'Mago', precio: MAGO.rango },
          { que: 'Dúo en directo', precio: EN_VIVO.duo },
        ]}
        fuentes={['menus', 'xpeak', 'disco', 'mago', 'vivo']}
      /></div>
      <P>La comida se paga por cabeza y lo demás, no. <S>Si hay que recortar, quita un plato antes que la música: de un plato menos no se entera nadie.</S></P>
      <H2 id="calendario">El calendario</H2>
      <Lista color={C} filas={[
        { que: 'Ocho semanas antes', como: 'Día, número aproximado y cuánto se gasta. Que lo apruebe quien paga, por escrito.' },
        { que: 'Siete semanas', como: 'El sitio. Ve a verlo a la misma hora de la fiesta, no un martes por la mañana.' },
        { que: 'Seis semanas', como: 'Música, mago o lo que lleve. Con el sitio cerrado ya sabes si hay equipo, hora y escenario.' },
        { que: 'Cuatro semanas', como: 'Avisar a todos. Día, hora, sitio, a qué hora acaba y hasta cuándo se contesta.' },
        { que: 'Diez días', como: 'Cerrar la lista y las alergias. Pasárselas a la cocina con nombre y mesa.' },
        { que: 'El día', como: 'Una hoja con las horas y los teléfonos de todos. Una copia para el sitio y otra para el DJ.' },
      ]} />
      <FotoGrande foto={foto('orgemp-2', 'Un corro de compañeros de oficina, arreglados, levanta las copas', '50% 40%')} pie="En la propia oficina también vale. Te ahorras el sitio y ganas limpiar el lunes." />
      <H2 id="correo">El correo que se contesta</H2>
      <P>Cuatro líneas. Día y hora. Dónde y cómo se llega. A qué hora acaba. Y una sola petición: «Contesta antes del viernes si vienes y si hay algo que no puedas comer».</P>
      <P>No preguntes «¿qué os apetece?» a cuarenta personas. Elige tú entre dos y ya está. Se quejarán tres, igual que si hubierais votado.</P>
      <H2 id="formato">Qué tipo de fiesta</H2>
      <Lista color={C} filas={[
        { que: 'Comida que se alarga', como: 'La que más gente junta. Música suave en la mesa y DJ a partir de las cinco.' },
        { que: 'Cóctel de pie', como: 'Se mezclan los departamentos. Pon sillas igualmente, y comida que se pueda coger con una mano.' },
        { que: 'Actividad y cena', como: 'Que la actividad no dé vergüenza ni haga sudar. Cocinar sí; paracaídas, no.' },
        { que: 'Cena con actuación', como: 'Mago por las mesas o humor corto entre platos. Dile a quien actúe de quién no se puede hacer broma.' },
      ]} />
      <H2 id="mal">Lo que suele salir mal</H2>
      <Lista color={C} filas={[
        { que: 'El discurso largo', como: 'Con el plato delante, a los cuatro minutos ya no escucha nadie. Pactadlo antes.' },
        { que: 'La música demasiado alta en la cena', como: 'La gente se grita y se va antes. Se sube cuando se levantan, no cuando se sientan.' },
        { que: 'Nadie sabe cómo volver', como: 'Un autobús o dos horas apuntadas de tren. Si hay barra, esto no es opcional.' },
        { que: 'Los que no beben', como: 'Algo bueno sin alcohol y a la vista. Agua del grifo y refresco de cola no cuentan.' },
      ]} />
    </GuiaRevista>
  );
}
