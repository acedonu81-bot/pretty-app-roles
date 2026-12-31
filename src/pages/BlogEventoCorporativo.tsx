import { ClipboardList, Wrench } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuitaUno from '@/components/blog-guia/QuitaUno';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { EN_VIVO, MENU_EMPRESA, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { rangoPersonal } from '@/data/preciosOficios';

const LEY = 'https://www.boe.es/buscar/act.php?id=BOE-A-2014-12328';

const path = '/blog/como-organizar-evento-corporativo';
const C = '#0F766E';

export default function BlogEventoCorporativo() {
  return (
    <GuiaRevista
      path={path} titulo="Organizar un evento de empresa: servicios, precios y plazos 2027" h1="Cómo organizar un evento corporativo y qué servicios necesitas"
      metaDesc="Los servicios que necesita un evento de empresa, uno a uno, con precios de 2027, el orden para contratarlos y lo que dice la ley sobre desgravarlo."
      entradilla="La lista completa de servicios, lo que cuestan y en qué orden se piden. Antes, quita uno y mira qué pasa."
      publicada="2026-05-03" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Eventos"
      migas={[{ nombre: 'Eventos de empresa', href: '/blog/organizar-evento-empresa-paso-a-paso' }, { nombre: 'Evento corporativo' }]}
      foto={foto('evcorp-1', 'Público sentado y atento en un congreso de empresa', '50% 60%')} color={C}
      pieza={<QuitaUno articulo={path} />}
      indice={[{ id: 'pieza', label: 'Quítale algo' }, { id: 'servicios', label: 'Los servicios, uno a uno' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'orden', label: 'En qué orden' }, { id: 'hacienda', label: 'Lo que se desgrava' }]}
      pregunta="¿Lo organizas o trabajas en él?"
      caminos={[
        { id: 'organizo', titulo: 'Lo organizo yo', Icon: ClipboardList, color: C, indice: [{ id: 'dia', label: 'El día del evento' }], contenido: <>
          <H2 id="dia">El día del evento, tú no mandas</H2>
          <P>Si das la charla, saludas al cliente y además tienes que abrirle al catering, una de las tres sale mal. Pon a otra persona al mando, con una hoja: quién llega, a qué hora, por qué puerta y su teléfono.</P>
          <P>Que esa persona pruebe el micro y las diapositivas con el ordenador que se va a usar, no con otro. Casi todos los sustos salen de ahí.</P>
          <Invitacion color={C} titulo="Di qué día es y qué te falta" texto="Quien tenga la fecha libre te contesta con su precio." boton="Pedir presupuesto" href="/pedir" />
        </> },
        { id: 'trabajo', titulo: 'Trabajo en eventos', Icon: Wrench, color: '#9A3412', indice: [{ id: 'empresas', label: 'Que te llame una empresa' }], contenido: <>
          <H2 id="empresas">Que te llame una empresa</H2>
          <P>A una empresa le preocupan tres cosas: que llegues, que factures y que no haya sorpresas. Contesta con un precio cerrado, lo que incluye y a qué hora montas. Si tienes seguro de responsabilidad civil, dilo sin que te lo pidan.</P>
          <P>Y manda la factura al día siguiente. Quien la tiene pronto se acuerda de ti para la próxima.</P>
          <Invitacion color="#9A3412" titulo="Que te encuentren" texto="Un perfil con tu trabajo, tu tarifa y tu ciudad." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué servicios hacen falta para un evento de empresa?', a: 'Un sitio, sonido, luz, alguien en la puerta, comida o café y una persona al mando. Con eso funciona. Las fotos, la música y la animación se añaden según lo que quieras conseguir.' },
        { q: '¿Con cuánto tiempo hay que organizarlo?', a: 'Para una jornada de cien personas, tres meses van bien. Lo primero es el sitio. En diciembre y en junio, que es cuando celebra todo el mundo, empieza antes.' },
        { q: '¿Cuánto cuesta un evento corporativo?', a: `Depende sobre todo de la comida, que se paga por persona: un menú de empresa en Madrid cuesta ${MENU_EMPRESA.madrid.replace('-', ' a ')}. Lo demás es fijo: dos personas en recepción durante 6 horas salen por ${rangoPersonal(12)} con las tarifas de XPEAK.` },
        { q: '¿Se puede desgravar?', a: 'En buena parte, sí. La ley admite los gastos con clientes y proveedores hasta el 1 % de lo que factura la empresa en el año, y aparte los que se hacen con el personal según la costumbre. Consúltalo con tu gestoría antes de firmar.' },
        { q: '¿Hace falta contratar una agencia?', a: 'Para una jornada o una cena, no. Compensa cuando hay varios días, viajes y hoteles, o cuando nadie de la empresa puede dedicarle horas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/organizar-evento-empresa-paso-a-paso">el paso a paso con fechas</A> o mira <A href="/blog/ideas-eventos-empresa-originales">ideas de eventos de empresa</A>.</>}
    >
      <H2 id="servicios">Los servicios, uno a uno</H2>
      <Lista color={C} filas={[
        { que: 'El sitio', como: 'Mira la sala con gente, no vacía. Pregunta a qué hora puedes montar y si el sonido va incluido: a veces hay una pantalla enorme y ningún micro.' },
        { que: 'Sonido e imagen', como: 'Un micro por ponente y uno para el público. Pide un técnico que se quede todo el acto, no solo que monte y se vaya.' },
        { que: 'Recepción', como: 'Con cien invitados, dos personas y la lista por orden alfabético. La cola de la puerta es lo primero que ve tu cliente.' },
        { que: 'Comida', como: 'Un café a media mañana salva la segunda charla. Pregunta por alergias en la invitación, no la víspera.' },
        { que: 'Fotos', como: 'Dile al fotógrafo para qué las quieres: prensa, redes o recuerdo. Son tres trabajos distintos.' },
        { que: 'Música o animación', como: 'Va al final o en la comida. Mientras alguien habla, silencio.' },
      ]} />
      <H2 id="precio">Cuánto cuesta cada cosa</H2>
      <PreciosDj grande
        filas={[
          { que: 'Menú de empresa en Madrid, por persona', precio: MENU_EMPRESA.madrid },
          { que: 'Menú de empresa en Barcelona, por persona', precio: MENU_EMPRESA.barcelona },
          { que: 'Dos personas en recepción, 6 horas', precio: rangoPersonal(12) },
          { que: 'Dúo de música en directo', precio: EN_VIVO.duo },
          { que: 'DJ con equipo, 4 horas', precio: rangoDiscoMovil(4) },
        ]}
        fuentes={['menus', 'personal', 'vivo', 'disco']}
      />
      <P>La comida se multiplica por cada invitado y el resto no. <S>Si te pasas de presupuesto, recorta la lista antes que el sonido.</S></P>
      <FotoGrande foto={foto('evcorp-3', 'Programas y acreditaciones de un congreso preparados sobre una mesa', '50% 50%')} pie="El programa en papel todavía se agradece: nadie tiene que pedir el wifi para saber qué toca." />
      <H2 id="orden">En qué orden se contrata</H2>
      <Lista color={C} filas={[
        { que: 'Tres meses antes', como: 'Fecha, sitio y número de invitados. Los tres a la vez, porque uno cambia los otros.' },
        { que: 'Dos meses', como: 'Comida, sonido y ponentes. Manda la invitación con hora de principio y de final.' },
        { que: 'Un mes', como: 'Fotógrafo, recepción y música. Pide a todos un precio por escrito.' },
        { que: 'La semana antes', como: 'Número final para el catering y la hoja con las horas de cada uno.' },
      ]} />
      <H2 id="hacienda">Lo que se desgrava</H2>
      <Cifra n="1 %" color={C}>De lo que factura la empresa en el año. Es el tope para desgravar lo que gastas en clientes y proveedores, según el <A href={LEY}>artículo 15 de la Ley del Impuesto sobre Sociedades</A>.</Cifra>
      <P>La cena de Navidad y otros gastos con el personal van por otro lado: la misma ley no los trata como un regalo si son costumbre en la empresa. Guarda la factura, la lista de asistentes y el motivo del acto. Esto cuenta lo general: tu caso, con la gestoría.</P>
    </GuiaRevista>
  );
}
