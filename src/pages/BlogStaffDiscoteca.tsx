import { Building2, Moon } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AbreLaSala from '@/components/blog-guia/AbreLaSala';
import SueldosConvenio from '@/components/SueldosConvenio';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO } from '@/data/convenioDiscoteca';

const path = '/blog/staff-de-discoteca-funciones-y-salario';
const C = '#4338CA';

export default function BlogStaffDiscoteca() {
  return (
    <GuiaRevista
      path={path} titulo="Staff discoteca: funciones y sueldos 2027" h1="Staff de discoteca: funciones, sueldos y cómo contratar (2027)"
      metaDesc="Qué hace cada puesto de una discoteca y su sueldo mínimo en 2026 según el convenio estatal: barra, sala, puerta, relaciones públicas y DJ residente."
      entradilla="La gente dice que fue a ver al DJ. Pero si falla la puerta, la barra o quien lleva las luces, se va a la una. Enciende la sala puesto a puesto y mira lo que marca el BOE por cada uno."
      publicada="2026-05-03" migas={[{ nombre: 'Staff', href: '/contratar-staff' }, { nombre: 'Discoteca' }]}
      foto={foto('sala-1', 'Una discoteca llena de gente bajo luces azules')} color={C}
      pieza={<AbreLaSala articulo={path} />}
      indice={[{ id: 'pieza', label: 'Abre la sala' }, { id: 'sueldos', label: 'Sueldos del convenio' }, { id: 'funciones', label: 'Qué hace cada uno' }]}
      pregunta="¿Buscas equipo o buscas trabajo?"
      caminos={[
        { id: 'sala', titulo: 'Tengo una sala', Icon: Building2, color: C, indice: [{ id: 'orden', label: 'A quién fichar primero' }], contenido: <>
          <H2 id="orden">A quién fichar primero</H2>
          <P>No cuentes por aforo, cuenta por sitios. Cuántas barras abres, cuántas puertas y cuántos reservados. Cada sitio abierto es una persona que no se puede mover de ahí en toda la noche, y a esa persona alguien le tiene que dar un descanso.</P>
          <Lista color={C} filas={[
            { que: 'Primero', como: 'Puerta y barra. Sin ellos no puedes abrir, y son los que más cambian de trabajo.' },
            { que: 'Después', como: 'Quien coordina. Lo notarás la noche en que tú no estés.' },
            { que: 'Y luego', como: 'Quien trae gente. Pregúntale qué salas ha llevado y cuántos entraron con su lista, y pide poder comprobarlo allí.' },
          ]} />
          <P>Con los relaciones públicas, acordad antes cómo se cuenta: nombre en lista, código propio o QR. La mitad de las broncas de los domingos vienen de ahí. Lo explicamos en <A href="/blog/como-contratar-promotores-discoteca">cómo contratar promotores para tu sala</A>.</P>
          <Invitacion color={C} titulo="Te falta alguien para el sábado" texto="Di el puesto, la fecha y la ciudad." boton="Buscar personal de sala" href="/contratar-staff" />
        </> },
        { id: 'trabajo', titulo: 'Quiero trabajar', Icon: Moon, color: '#9D174D', indice: [{ id: 'entrar', label: 'Cómo entrar sin conocer a nadie' }], contenido: <>
          <H2 id="entrar">Cómo entrar sin conocer a nadie</H2>
          <P>Ve un jueves a las once, no un sábado a las dos. Pregunta por quien lleva la sala y di tres cosas: qué puesto haces, qué noches puedes y desde cuándo. En una discoteca siempre falla alguien. Se acuerdan del que contestó al mensaje a las seis de la tarde.</P>
          <P>Mira tu puesto en la tabla antes de hablar de dinero. Si te llaman para una noche suelta, el precio por día es más alto que el del mes repartido, porque ya lleva dentro las pagas extra. Y pide el alta: una noche también cotiza.</P>
          <P>Si lo tuyo es traer gente, sigue por <A href="/blog/como-trabajar-de-rrpp-discoteca">cómo trabajar de relaciones públicas</A>. Si es servir copas, por <A href="/blog/como-trabajar-de-camarero-eventos">cómo trabajar de camarero en eventos</A>.</P>
          <Invitacion color="#9D174D" titulo="Di qué noches puedes" boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra el personal de una discoteca?', a: `El convenio estatal marca los mínimos. En 2026, por día suelto y en bruto: ${CONVENIO.bartender.dia} en barra, ${CONVENIO.control.dia} en puerta y taquilla, ${CONVENIO.rrpp.dia} en relaciones públicas y ${CONVENIO.djResidente.dia} el DJ residente. La sala puede pagar más.` },
        { q: '¿Cuánto personal necesita una discoteca?', a: 'Depende de cuántas barras, puertas y reservados abras esa noche, no solo del aforo. Haz la lista por puestos: barra, sala, puerta, taquilla, guardarropa y una persona que coordine. Con eso sabrás a quién te falta.' },
        { q: '¿Cómo sé si un relaciones públicas trae gente?', a: 'Pregúntale en qué salas ha trabajado, qué noches y cuánta gente entró por su lista, y pide poder comprobarlo con la sala. Después acordad cómo se va a contar: nombre en lista, código propio o QR.' },
        { q: '¿Puedo contratar staff de sala para un evento de una sola noche?', a: 'Sí. Pon la fecha, la ciudad y el puesto en tu solicitud y te escriben los profesionales que estén libres. Para un día suelto, el convenio tiene su propio precio por día, algo más alto porque ya lleva la parte de las pagas extra.' },
      ]}
      sigue={<>Sigue con <A href="/blog/dj-residente-discoteca-precio">cuánto cobra un DJ residente</A>, con <A href="/blog/cuanto-cobra-un-promotor-rrpp">cuánto cobra un promotor</A> o con <A href="/blog/como-contratar-personal-para-un-evento">cómo contratar personal para un evento</A>.</>} tag="Staff"
    >
      <Cifra n={CONVENIO.bartender.dia} color={C}>brutos por una noche suelta en la barra. Es el mínimo del convenio estatal de discotecas para 2026. Al mes son {CONVENIO.bartender.mes}.</Cifra>
      <P>Una sala no se cae porque el DJ ponga un tema flojo. Se cae por tonterías: una cola de abrigos, un barril vacío, una lista que nadie encuentra. <S>El equipo está para que esas tonterías no lleguen a la pista.</S></P>
      <H2 id="sueldos">Cuánto se cobra en cada puesto</H2>
      <SueldosConvenio color={C} puestos={['jefeSala', 'segundoJefe', 'bartender', 'cocteleria', 'rrpp', 'control', 'jefeAdmision', 'calle', 'guardarropa', 'sonido', 'djResidente']} />
      <div className="mt-6"><P>Los vigilantes de seguridad no están en la tabla. Los pone una empresa de seguridad y van por otro convenio. Y si un relaciones públicas va a comisión, eso se pacta con la sala: no hay cifras oficiales.</P></div>
      <FotoGrande foto={foto('sala-3', 'Un camarero prepara una copa con hielo detrás de la barra')} pie="La barra paga la noche entera. Por eso es el puesto que más se nota cuando falta." />
      <H2 id="funciones">Qué hace cada uno de verdad</H2>
      <Lista color={C} filas={[
        { que: 'Puerta', como: 'Listas, entradas y aforo. Es la primera cara que ven y la que decide si el grupo de ocho entra de buen humor.' },
        { que: 'Relaciones públicas', como: 'Llena la sala antes de que abra. Vende mesas, contesta mensajes a las siete de la tarde y se sabe los nombres.' },
        { que: 'Barra y sala', como: 'Copas rápidas, botellas en los reservados y paciencia con música a todo volumen.' },
        { que: 'Sonido y luces', como: 'Que se oiga bien en el fondo y que la pista respire. El DJ pone la música, esta persona pone la sala.' },
        { que: 'Jefe de sala', como: 'Mueve a la gente de sitio, resuelve lo que se rompe y apunta lo que ha fallado para que el sábado que viene no pase.' },
        { que: 'Guardarropa', como: 'En invierno hace más caja de la que parece. Y es lo último que recuerda quien se va.' },
      ]} />
    </GuiaRevista>
  );
}
