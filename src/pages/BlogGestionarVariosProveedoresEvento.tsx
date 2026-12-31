import { ClipboardList, Truck } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import BuscaLaHora from '@/components/blog-guia/BuscaLaHora';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/gestionar-varios-proveedores-evento';
const C = '#3730A3';

export default function BlogGestionarVariosProveedoresEvento() {
  return (
    <GuiaRevista
      path={path} titulo="Gestión de proveedores para eventos: horarios, pagos y contratos" h1="Cómo gestionar varios proveedores en un evento"
      metaDesc="Cómo coordinar al catering, el sonido, el fotógrafo y el DJ de un evento: una hoja con las horas, los pagos por fechas y qué hacer si uno falla."
      entradilla="Cinco proveedores, cinco conversaciones y una pregunta sencilla. Búscala y verás por qué hace falta una hoja."
      publicada="2026-07-16" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Eventos"
      migas={[{ nombre: 'Organizar', href: '/blog/como-organizar-evento-corporativo' }, { nombre: 'Varios proveedores' }]}
      foto={foto('provs-1', 'Una tablilla con la lista del día de la boda junto a un portátil', '40% 50%')} color={C}
      pieza={<BuscaLaHora articulo={path} />}
      indice={[{ id: 'pieza', label: '¿A qué hora llega?' }, { id: 'hoja', label: 'La hoja del día' }, { id: 'orden', label: 'Quién monta primero' }, { id: 'pagos', label: 'Los pagos' }, { id: 'falla', label: 'Si uno falla' }]}
      pregunta="¿Los coordinas o eres uno de ellos?"
      caminos={[
        { id: 'coordino', titulo: 'Los coordino yo', Icon: ClipboardList, color: C, indice: [{ id: 'delega', label: 'Dale la hoja a otro' }], contenido: <>
          <H2 id="delega">Dale la hoja a otro</H2>
          <P>El día del evento no puedes ser tú. Busca a alguien que no salga en las fotos, dale la hoja y tu móvil si hace falta, y avisa a todos de que las preguntas van para esa persona.</P>
          <P>Si aún te faltan proveedores, junta los que puedas en el mismo sitio: menos conversaciones, menos horas perdidas.</P>
          <Invitacion color={C} titulo="Pide varios a la vez" texto="Di la fecha y qué necesitas. Cada uno te contesta con su precio." boton="Pedir presupuestos" href="/pedir" />
        </> },
        { id: 'soy', titulo: 'Soy proveedor', Icon: Truck, color: '#9A3412', indice: [{ id: 'facil', label: 'Ponlo fácil' }], contenido: <>
          <H2 id="facil">Ponlo fácil</H2>
          <P>Manda un solo mensaje con todo: hora de llegada, lo que tardas en montar, cuántos enchufes necesitas, dónde aparcas y el teléfono del que va ese día. Quien organiza lo copia y ya está.</P>
          <P>Confirma tres días antes sin que te lo pidan. Es un minuto y te recomiendan por eso.</P>
          <Invitacion color="#9A3412" titulo="Que te encuentren con todo claro" texto="Un perfil con lo que haces, tu tarifa y tu zona." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cómo se coordinan varios proveedores?', a: 'Con una hoja con la hora, el nombre y el teléfono de cada uno, igual para todos, y una persona al mando el día del evento. Las conversaciones pueden ir por donde quieras. Las decisiones, solo en la hoja.' },
        { q: '¿Cuántos proveedores tiene un evento?', a: 'Una fiesta en casa, dos o tres: comida, música y quizá fotos. Una boda llega fácil a diez, contando sitio, flores, peluquería y autobús.' },
        { q: '¿Cuánto se paga de señal?', a: 'No hay una cifra fija. Lo importante es que esté escrito cuánto es, para qué fecha y qué pasa con ese dinero si tú o el proveedor canceláis.' },
        { q: '¿Qué hago si un proveedor cancela?', a: 'Pídele que te proponga a alguien, y busca tú a la vez. Si pagaste una señal y cancela él, te la tiene que devolver. Mira en el contrato si además te corresponde algo.' },
        { q: '¿Con qué programa se gestionan los proveedores?', a: 'Con una hoja de cálculo compartida basta para casi todo. Si organizas muchos eventos al año, compensa un programa que avise de los pagos y guarde los contratos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/contrato-proveedores-eventos">qué debe llevar cada contrato</A> o mira <A href="/blog/comparar-presupuestos-proveedores-eventos">cómo comparar presupuestos</A> y <A href="/blog/software-para-organizar-eventos">los programas para organizar eventos</A>.</>}
    >
      <H2 id="hoja">La hoja del día</H2>
      <P>Seis columnas y ni una más. Se manda el miércoles a todos, y cuando algo cambia se cambia ahí y se vuelve a mandar con la fecha arriba.</P>
      <Lista color={C} filas={[
        { que: 'Hora', como: 'La de llegada, no la de empezar. Son distintas y es donde más se falla.' },
        { que: 'Quién', como: 'El nombre de la persona que va, no el de la empresa.' },
        { que: 'Teléfono', como: 'El móvil de esa persona. El de la oficina, un sábado, no lo coge nadie.' },
        { que: 'Por dónde', como: 'Puerta, muelle o ascensor, y dónde se aparca después.' },
        { que: 'Qué necesita', como: 'Enchufes, una mesa, agua, una toma cerca del escenario.' },
        { que: 'Falta por pagar', como: 'Cuánto y cómo. Así nadie te lo pregunta en mitad de la cena.' },
      ]} />
      <H2 id="orden">Quién monta primero</H2>
      <P><S>Primero lo que pesa, luego lo que suena y al final lo que se rompe.</S> Carpa y mesas. Después sonido y luces, que necesitan ver la sala vacía. Flores y vajilla cuando ya nadie pasa con una escalera.</P>
      <Cifra n="30 min" color={C}>Lo que conviene dejar libre entre uno y otro. Si la carpa se retrasa, el retraso se queda ahí y no llega a la cena.</Cifra>
      <P>Pon la prueba de sonido antes de que lleguen los invitados y antes de que el catering empiece a colocar copas. Y pregunta quién come y a qué hora: fotógrafo, DJ y camareros están allí diez horas.</P>
      <FotoGrande foto={foto('provs-3', 'Una libreta con listas para organizar una boda, bolígrafos y hojas', '45% 50%')} pie="En papel también vale. Lo que no vale es tener tres." />
      <H2 id="pagos">Los pagos</H2>
      <P>Apunta todas las fechas de golpe el día que firmas: señal, segundo pago y resto. Júntalas en un calendario y verás si en junio te vencen cuatro a la vez. Todavía estás a tiempo de pedir que muevan alguna.</P>
      <P>Guarda cada recibo con el nombre del proveedor. Y si alguien solo quiere efectivo y sin papel, piensa a quién vas a reclamar si no aparece.</P>
      <H2 id="falla">Si uno falla</H2>
      <Lista color={C} filas={[
        { que: 'Un mes antes', como: 'Hay tiempo. Vuelve a los presupuestos que descartaste y llama al segundo.' },
        { que: 'Tres días antes', como: 'Llama a todos y confirma en voz alta la hora y la dirección. Aquí se pillan casi todos los malentendidos.' },
        { que: 'La misma tarde', como: 'Pregunta a los otros proveedores. El DJ conoce a un técnico y el fotógrafo conoce a otro fotógrafo: es el camino más corto.' },
      ]} />
    </GuiaRevista>
  );
}
