import { Building2, Megaphone } from 'lucide-react';
import SueldosConvenio from '@/components/SueldosConvenio';
import GuiaRevista, { A, Cifra, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DeParteDeQuien from '@/components/blog-guia/DeParteDeQuien';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO, URL_CONVENIO, calleConvenio, rrppConvenio } from '@/data/convenioDiscoteca';

const path = '/blog/promotores-de-eventos-que-hacen';
const C = '#065F46';

export default function BlogPromotoresEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Promotores de eventos: qué hacen y cuánto cobran en España (2027)" h1="Promotores de eventos: qué hacen y cuánto cobran en España (2027)"
      metaDesc="Qué hace un promotor de eventos, qué tipos hay, cuánto cobra en una discoteca según el convenio de 2026 y cómo contar de verdad a quién ha traído cada uno."
      entradilla="Todos dicen que la sala estaba llena gracias a ellos. Si sumas lo que cuenta cada uno, no cabría la gente."
      publicada="2026-05-03" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Promotores', href: '/contratar-promotores' }, { nombre: 'Qué hacen' }]}
      foto={foto('promotores-1', 'Fachada de una discoteca de pueblo con «Disco» pintado en grandes letras azules', '30% 50%')} color={C}
      pieza={<DeParteDeQuien articulo={path} />}
      indice={[{ id: 'pieza', label: '¿De parte de quién?' }, { id: 'tipos', label: 'Qué hace cada uno' }, { id: 'cobra', label: 'Cuánto cobran' }]}
      pregunta="¿Buscas promotor o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco promotor', Icon: Building2, color: C, indice: [{ id: 'escrito', label: 'Qué dejar por escrito' }], contenido: <>
          <H2 id="escrito">Qué dejar por escrito</H2>
          <Lista color={C} filas={[
            { que: 'Qué se cuenta', como: 'Gente que entra con su lista, entradas con su código o mesas reservadas. Una cosa. Con tres, cada noche es una discusión.' },
            { que: 'Quién cuenta', como: 'Alguien de la sala, en la puerta, con un contador. No el promotor, y tampoco el portero, que bastante tiene.' },
            { que: 'Hasta qué hora', como: 'El que entra a las cuatro por su cuenta no lo ha traído nadie. Ponedle hora a la lista.' },
            { que: 'Qué cobra si llueve', como: 'Un fijo pequeño o nada. Pero que lo sepa el lunes, y no el sábado a las seis de la mañana.' },
            { que: 'La lista, de quién es', como: 'Los teléfonos de la gente llevan permiso. Si se los queda el promotor, cuando se vaya se va la sala con él.' },
          ]} />
          <Invitacion color={C} titulo="Pregunta a los de tu ciudad" texto="Di qué noches abres y a quién quieres llenar la sala." boton="Ver promotores" href="/contratar-promotores" />
        </> },
        { id: 'soy', titulo: 'Soy promotor', Icon: Megaphone, color: '#9D174D', indice: [{ id: 'demuestra', label: 'Demuestra que eran tuyos' }], contenido: <>
          <H2 id="demuestra">Demuestra que eran tuyos</H2>
          <P>Pide un código propio desde la primera noche. Un «vienen de mi parte» dicho en la puerta se pierde en cuanto hay cola. El código sale en un papel el lunes.</P>
          <P>Y apúntalo tú también. Fecha, sala, cuántos y qué tiempo hacía. Con tres meses de eso entras a negociar en otra sala con números, y casi nadie los lleva.</P>
          <Invitacion color="#9D174D" titulo="Que te encuentren las salas" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un promotor de discoteca en España?', a: `${rrppConvenio}. ${calleConvenio}. Si va a comisión, el precio lo pacta con la sala: no hay cifras oficiales.` },
        { q: '¿Qué diferencia hay entre un promotor y un relaciones públicas?', a: 'El promotor trae gente: calle, redes, grupos de WhatsApp. El relaciones públicas cuida a la que ya viene: listas, mesas, clientes de siempre. Hay quien hace las dos cosas.' },
        { q: '¿Cómo mido el rendimiento de un promotor contratado?', a: 'Decidid antes de la primera noche qué se va a contar: gente que entra por su lista, reservas cerradas o entradas vendidas con su código. Apuntadlo cada noche y revisadlo juntos. Si añades un incentivo, escribe a partir de qué número se cobra.' },
        { q: '¿Qué tipos de promotor hay?', a: 'De calle, con flyers cerca de la sala; de lista, con su propia gente; digital, que vende entradas con código; embajador de marca, en eventos y promociones, y de festival, que vende abonos en su ciudad.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-ser-promotor-eventos">cómo empezar de promotor</A> o con <A href="/blog/que-hace-un-promotor-de-eventos">una noche entera en la puerta</A>.</>} tag="Staff"
    >
      <P>Un promotor hace <S>que venga gente que no iba a venir</S>. Lo difícil no es encontrar uno, es saber cuántos eran suyos.</P>
      <H2 id="tipos">Qué hace cada uno</H2>
      <Lista color={C} filas={[
        { que: 'De calle', como: 'Está a doscientos metros de la puerta con flyers y buena cara. Se mide por los que llegan con el papel en la mano, no por los papeles que reparte.' },
        { que: 'De lista', como: 'Tiene su gente y la mueve. Vale por los que repiten.' },
        { que: 'Digital', como: 'Vende entradas con un código desde el sofá. Es el más fácil de contar y el que más promete.' },
        { que: 'De marca', como: 'Reparte muestras y habla con la gente en un evento. Aquí lo importante es que sepa explicar el producto.' },
        { que: 'De festival', como: 'Vende abonos en su ciudad durante meses. En agosto ya ha terminado su trabajo.' },
      ]} />
      <H2 id="cobra">Cuánto cobran</H2>
      <Cifra n={CONVENIO.rrpp.dia} color={C}>brutos por día suelto es el mínimo de un relaciones públicas contratado por la sala, según <A href={URL_CONVENIO}>el convenio estatal de discotecas</A>.</Cifra>
      <P>El de calle, {CONVENIO.calle.dia}. Son mínimos con contrato. La mayoría trabaja a comisión, y de eso no hay tabla: se pacta con cada sala.</P>
      <SueldosConvenio puestos={['rrpp', 'calle', 'control']} />
    </GuiaRevista>
  );
}
