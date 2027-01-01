import { Briefcase, ClipboardList } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QueVengaElInspector from '@/components/blog-guia/QueVengaElInspector';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { rangoHoras } from '@/data/tarifasDj';
import { EN_VIVO, MAGO, STAFF, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { MINIMO_JORNADA, rangoPersonal } from '@/data/preciosOficios';

const LISOS = 'https://www.boe.es/buscar/act.php?id=BOE-A-2000-15060';
const ESTATUTO = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430';

const path = '/blog/como-contratar-personal-para-un-evento';
const C = '#1E3A5F';

export default function BlogContratarPersonalEvento() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo contratar personal para un evento en 2027: coste y papeles" h1="Cómo contratar personal para un evento"
      metaDesc="A quién necesitas para un evento, cuánto cobran camareros y DJ en 2027, cuándo hace falta contrato y alta, y qué dejar por escrito antes del día."
      entradilla="Encontrar gente es la parte fácil. Lo que se olvida es el alta, y se olvida siempre en viernes."
      publicada="2026-05-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Staff"
      migas={[{ nombre: 'Personal para eventos', href: '/directorio/staff' }, { nombre: 'Cómo contratar' }]}
      foto={foto('perso-1', 'Un camarero lleva una bandeja con canapés entre los invitados', '45% 55%')} color={C}
      pieza={<QueVengaElInspector articulo={path} />}
      indice={[{ id: 'pieza', label: 'Que venga el inspector' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'papeles', label: 'Empleado, autónomo o empresa' }, { id: 'cuantos', label: 'A cuánta gente necesitas' }, { id: 'escrito', label: 'Qué dejar por escrito' }, { id: 'dia', label: 'El día del evento' }]}
      pregunta="¿Buscas gente o trabajo?"
      caminos={[
        { id: 'busco', titulo: 'Organizo un evento', Icon: ClipboardList, color: C, indice: [{ id: 'orden', label: 'Por dónde empezar' }], contenido: <>
          <H2 id="orden">Por dónde empezar</H2>
          <Lista color={C} filas={[
            { que: 'El sitio y la hora', como: 'Sin eso nadie puede darte precio. Con hora de montar y de recoger, mejor.' },
            { que: 'Quien se agota antes', como: 'DJ y fotógrafo, los primeros. En mayo, junio y septiembre, con meses.' },
            { que: 'La comida', como: 'Muchos caterings traen ya a sus camareros. Pregunta antes de contratar dos veces.' },
            { que: 'El resto', como: 'Azafatas, animación o magia se cierran con unas semanas.' },
          ]} />
          <Invitacion color={C} titulo="Pídelo una vez" texto="Di el día, el sitio y a quién buscas. Te contesta quien tiene la fecha libre." boton="Pedir profesionales" href="/pedir" />
        </> },
        { id: 'trabajo', titulo: 'Trabajo en eventos', Icon: Briefcase, color: '#14532D', indice: [{ id: 'llamen', label: 'Que te llamen otra vez' }], contenido: <>
          <H2 id="llamen">Que te llamen otra vez</H2>
          <P>Pide el contrato o manda tu factura antes de ir, no después. Quien te pone pegas a eso el jueves te pondrá pegas para pagarte el lunes.</P>
          <P>Llega quince minutos antes, pregunta quién manda y apúntate su teléfono. Al acabar, un mensaje corto: «Todo recogido. Gracias, hasta la próxima». Casi nadie lo hace.</P>
          <Invitacion color="#14532D" titulo="Que te encuentren" texto="Tu oficio, tu zona y lo que cobras por hora." boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta contratar personal para un evento?', a: `Un camarero o personal de sala pide ${STAFF.rango} la hora, según los ${STAFF.n} que publican su tarifa en XPEAK. Cinco horas salen por ${rangoPersonal(5)}. Solo el DJ, 4 horas, ${rangoHoras(4)}.` },
        { q: '¿Qué contrato hay que hacer?', a: 'Si la persona trabaja para ti, un contrato temporal y el alta en la Seguridad Social antes de que empiece. El de obra y servicio ya no existe. Si es autónoma de verdad, basta con un acuerdo y su factura.' },
        { q: '¿Puedo pagar en mano, sin contrato ni factura?', a: 'No. Si alguien se cae con una bandeja, respondes tú. Y no dar de alta antes de empezar es una falta grave, con multa por cada trabajador.' },
        { q: '¿Con cuánto tiempo hay que contratar?', a: 'DJ y fotógrafo, con varios meses si es temporada de bodas. Camareros y azafatas, con dos o tres semanas. Si vas tarde, pregunta igual: siempre hay cancelaciones.' },
        { q: '¿Una agencia o directamente?', a: 'Con agencia pagas más y tienes sustituto y papeles hechos. Directamente pagas menos y eliges a la persona, pero el plan B lo pones tú.' },
      ]}
      sigue={<>Sigue con <A href="/blog/personal-extra-hosteleria-temporada">personal extra para hostelería</A> o mira <A href="/blog/cuanto-cobra-un-camarero-de-eventos">cuánto cobra un camarero de eventos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande filas={[
        { que: 'Camarero o personal de sala, por hora', precio: STAFF.rango },
        { que: 'El mismo, 5 horas', precio: rangoPersonal(5) },
        { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
        { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
        { que: 'Un músico en directo', precio: EN_VIVO.solista },
        { que: 'Mago', precio: MAGO.rango },
      ]} fuentes={['staff', 'xpeak', 'disco', 'vivo', 'mago']}>
        <P>Si contratas tú con nómina, el mínimo legal de 2027 es de <A href={MINIMO_JORNADA.url}>{MINIMO_JORNADA.a2027} por jornada</A>. <S>A eso súmale la Seguridad Social, que la pagas tú.</S></P>
      </PreciosDj>
      <H2 id="papeles">Empleado, autónomo o empresa</H2>
      <P>La pregunta que lo aclara casi todo es quién da las órdenes. Si pones tú el horario, la ropa y el jefe, trabaja para ti, aunque te haga factura. Lo dice el <A href={ESTATUTO}>Estatuto de los Trabajadores</A>.</P>
      <Lista color={C} filas={[
        { que: 'Trabaja para ti', como: 'Contrato temporal y alta antes de empezar. Una gestoría lo hace la víspera por poco dinero.' },
        { que: 'Es autónomo', como: 'Trae su equipo, decide cómo lo hace y tiene más clientes. Un DJ o un mago suelen ir así. Acuerdo escrito y factura.' },
        { que: 'Viene con una empresa', como: 'Ella contrata y ella da de alta. Tú pides la copia del alta y una factura.' },
      ]} />
      <P>No dar de alta antes de empezar es <A href={LISOS}>falta grave</A>, y la multa va por persona. Con tres camareros sin papeles ya no es un susto, es el presupuesto del año que viene.</P>
      <FotoGrande foto={foto('perso-2', 'Un camarero con delantal de cuero mira a un lado', '50% 25%')} pie="Una buena persona en la barra vale por dos. Y se la llevan pronto." />
      <H2 id="cuantos">A cuánta gente necesitas</H2>
      <Lista color={C} filas={[
        { que: 'Hasta 50 invitados', como: 'Dos personas para servir y alguien con la música. Las fotos, si queréis recuerdo.' },
        { que: 'De 50 a 150', como: 'Cuatro a seis camareros, DJ, fotógrafo y una persona en la puerta.' },
        { que: 'Más de 150', como: 'Ocho o más en sala, técnico de sonido y alguien que solo coordine. Ese alguien no eres tú.' },
      ]} />
      <P>Un cóctel de pie pide menos manos que un menú servido en mesa. Enséñale el número al catering y que te lo discuta: sabe cuántos platos salen por la puerta.</P>
      <H2 id="escrito">Qué dejar por escrito</H2>
      <Lista color={C} filas={[
        { que: 'Las horas', como: 'De entrada, de salida y cuánto cuesta la hora de más. Siempre hay una hora de más.' },
        { que: 'La tarea', como: '«Servir, recoger y dejar la barra limpia». Lo de «lo que haga falta» acaba en discusión.' },
        { que: 'El dinero', como: 'Cuánto, cuándo y cómo. La señal, con recibo.' },
        { que: 'Si se cancela', como: 'Qué pasa si falla uno u otro, y con cuántos días.' },
        { que: 'Quién trae qué', como: 'Uniforme, equipo, comida y aparcamiento.' },
      ]} />
      <H2 id="dia">El día del evento</H2>
      <P>Una hoja con los nombres, los teléfonos y la hora de cada uno, pegada en la cocina. Y una sola persona que resuelva, que no sea quien se casa ni quien da el discurso.</P>
      <P>Guarda un plato caliente para el equipo. Cuesta poco y se nota en cómo tratan a tu gente a partir de las doce.</P>
    </GuiaRevista>
  );
}
