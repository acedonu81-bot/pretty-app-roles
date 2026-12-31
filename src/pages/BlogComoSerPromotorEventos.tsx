import { Building2, Users } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import FijoOComision from '@/components/blog-guia/FijoOComision';
import SueldosConvenio from '@/components/SueldosConvenio';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO, URL_CONVENIO, calleConvenio, rrppConvenio } from '@/data/convenioDiscoteca';

const path = '/blog/como-ser-promotor-eventos';
const C = '#6B21A8';

export default function BlogComoSerPromotorEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo ser promotor de eventos en España 2027" h1="Cómo ser promotor de eventos en España: guía completa 2027"
      metaDesc="Cómo ser promotor de eventos: qué hace, las cuatro formas de cobrar, el mínimo del convenio de discotecas de 2026 y seis pasos para tu primera sala."
      entradilla="Una sala no te paga por conocer a mucha gente. Te paga por la que aparece un sábado que llueve. Juégate cuatro noches y verás."
      publicada="2026-06-02" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Promotores', href: '/blog/que-hace-un-promotor-de-eventos' }, { nombre: 'Cómo empezar' }]}
      foto={foto('promotor-4', 'Un DJ de espaldas frente a la pista llena de Teatro Kapital, en Madrid')} color={C}
      pieza={<FijoOComision articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Fijo o por cabeza?' }, { id: 'cobrar', label: 'Cuatro formas de cobrar' }, { id: 'minimo', label: 'El mínimo si te contratan' }, { id: 'pasos', label: 'Tu primera sala, en seis pasos' }]}
      pregunta="¿Llevas gente o la necesitas?"
      caminos={[
        { id: 'promotor', titulo: 'Quiero ser promotor', Icon: Users, color: C, indice: [{ id: 'antes', label: 'Lo que hay que dejar hablado' }], contenido: <>
          <H2 id="antes">Lo que hay que dejar hablado</H2>
          <P>Antes de mandar un solo mensaje, escríbele a la sala un resumen de lo que habéis quedado y que te conteste «de acuerdo». Con eso basta para no discutir a las cinco de la mañana.</P>
          <Lista color={C} filas={[
            { que: 'Quién cuenta', como: 'Tú apuntas, la puerta apunta y al final de la noche se comparan los dos papeles. Si solo cuenta la sala, siempre salen menos.' },
            { que: 'Hasta qué hora', como: 'Tu lista vale hasta la una, o hasta la que sea. Dilo en cada mensaje, porque a la una y diez te van a llamar a ti.' },
            { que: 'Quién no entra', como: 'Edad, ropa, grupos. Pregúntalo antes de invitar. Dejar a un amigo en la calle te cuesta cinco.' },
            { que: 'Cuándo cobras', como: 'Esa noche o el lunes. Las dos valen. «Ya lo vemos» no vale.' },
          ]} />
          <P>¿Fijo o por tu cuenta? Si la sala te contrata, te da de alta ella. Si vas por libre y de forma habitual, lo normal es ser autónomo y hacer factura. Consulta tu caso con un gestor.</P>
          <Invitacion color={C} titulo="Pon tu ciudad y la gente que mueves" texto="Las salas buscan por zona. Que te encuentren con datos, no con promesas." boton="Crear mi perfil de promotor" href="/auth?mode=register&role=promotor" />
        </> },
        { id: 'sala', titulo: 'Busco promotor', Icon: Building2, color: '#9A3412', indice: [{ id: 'elegir', label: 'Cómo saber si llena' }], contenido: <>
          <H2 id="elegir">Cómo saber si llena de verdad</H2>
          <P>Los seguidores no entran por la puerta. Pídele tres fechas concretas, cuánta gente entró por su lista y el teléfono de quien estaba en la caja esa noche. Quien lo hace bien lo tiene apuntado.</P>
          <Lista color="#9A3412" filas={[
            { que: 'Pruébalo en malo', como: 'Un jueves o un sábado de enero. En Nochevieja llena cualquiera.' },
            { que: 'Mira quién vuelve', como: 'Cincuenta que vienen una vez son peores que quince que vienen todos los meses.' },
            { que: 'Págale a tiempo', como: 'Un promotor al que le debes dos noches se lleva a su gente a la sala de enfrente.' },
          ]} />
          <P>Tienes más en <A href="/blog/promotores-de-eventos-que-hacen">qué hace un promotor y qué dejar por escrito</A>.</P>
          <Invitacion color="#9A3412" titulo="Busca promotores en tu ciudad" boton="Ver promotores" href="/directorio/promotores" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un promotor de eventos en España?', a: `Hay tres formas: un fijo por noche, una comisión por persona o una parte de la taquilla. ${rrppConvenio}. ${calleConvenio}. La comisión se pacta con cada sala: no hay cifras oficiales.` },
        { q: '¿Qué hace exactamente un promotor de eventos?', a: 'Consigue que la gente vaya. Invita, lleva la lista, confirma quién viene y avisa a la puerta. A veces también mueve el evento en redes. No es quien lo organiza ni quien pone el dinero, aunque en algunos sitios se use la misma palabra.' },
        { q: '¿Necesito experiencia previa para ser promotor de eventos?', a: 'No. Necesitas gente que te haga caso. Casi todos empiezan llevando a sus amigos a una fiesta pequeña y apuntando cuántos fueron. Ese número es tu currículum.' },
        { q: '¿Es necesario ser autónomo para trabajar de promotor?', a: 'Depende de cómo trabajes. Si una sala te contrata, te da de alta ella y cobras al menos lo que marca el convenio. Si vas por tu cuenta y de forma habitual, lo normal es darte de alta como autónomo y hacer facturas. Pregunta tu caso a un gestor antes de empezar.' },
        { q: '¿Qué diferencia hay entre promotor y RRPP?', a: 'En la práctica se mezclan. El promotor sale a buscar gente nueva. El relaciones públicas cuida a la que ya viene: reservas, mesas y clientes de siempre. En una sala pequeña es la misma persona.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-trabajar-de-rrpp-discoteca">cómo trabajar de RRPP en una discoteca</A> o con <A href="/blog/que-hace-un-promotor-de-eventos">lo que pasa en la puerta</A>.</>} tag="Staff"
    >
      <Cifra n={CONVENIO.rrpp.dia} color={C}>al día, en bruto. Es lo mínimo que te puede pagar una discoteca si te contrata de relaciones públicas, según el <A href={URL_CONVENIO}>convenio estatal, tablas de 2026</A>.</Cifra>
      <P>Guárdate ese número. Cuando alguien te ofrezca ir a comisión, <S>divídelo entre lo que te pagan por persona</S>. Lo que salga es la gente que tienes que meter para no perder dinero frente a un contrato.</P>
      <H2 id="cobrar">Cuatro formas de cobrar</H2>
      <Lista color={C} filas={[
        { que: 'Fijo por noche', como: 'Cobras lo mismo con la sala llena o vacía. Es lo mejor mientras no sabes cuánta gente mueves.' },
        { que: 'Por persona', como: 'Cada uno que entra por tu lista suma. En una noche buena ganas más. En una de lluvia te vuelves con lo justo.' },
        { que: 'Parte de la taquilla', como: 'Un porcentaje de las entradas. Solo tiene sentido si el evento es de pago y te dejan ver la cuenta.' },
        { que: 'Fijo y un extra', como: 'Un mínimo seguro y algo más a partir de cierto número. Es el trato más fácil de pedir y el que menos broncas da.' },
      ]} />
      <P>No busques «lo que se paga por cabeza» en internet. No hay ninguna fuente seria, y el que lo escribe se lo inventa.</P>
      <FotoGrande foto={foto('promotor-5', 'Una chica sonríe tumbada en la cama mientras escribe en el móvil')} pie="El trabajo empieza el miércoles, y se hace en pijama." />
      <H2 id="minimo">El mínimo si te contratan</H2>
      <SueldosConvenio puestos={['rrpp', 'animadorSala', 'calle']} color={C} />
      <H2 id="pasos">Tu primera sala, en seis pasos</H2>
      <Lista color={C} filas={[
        { que: '1. Haz tu lista', como: 'Abre el móvil y apunta a treinta personas que saldrían contigo. No trescientas. Treinta que contesten.' },
        { que: '2. Empieza pequeño', como: 'Un bar, una fiesta de la universidad, el cumpleaños de alguien en una sala. Ahí nadie te pide experiencia.' },
        { que: '3. Uno a uno', como: 'Un mensaje a todos lo ignora todo el mundo. «Voy el sábado con Leire, ¿te apunto?» lo contesta casi cualquiera.' },
        { que: '4. Confirma el mismo día', como: 'A las siete de la tarde. Quien dijo que sí el lunes ya no se acuerda.' },
        { que: '5. Cuenta', como: 'Cuántos dijiste, cuántos fueron y qué noche era. En una libreta o en una hoja de cálculo, da igual.' },
        { que: '6. Pide la siguiente', como: 'Con tres noches apuntadas ya puedes ir a una sala más grande. No digas que mueves a mucha gente: enseña la libreta.' },
      ]} />
    </GuiaRevista>
  );
}
