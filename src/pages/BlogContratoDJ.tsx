import { Headphones, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import FirmaSinLeer from '@/components/blog-guia/FirmaSinLeer';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO_DJ } from '@/data/preciosDjFuentes';

const path = '/blog/contrato-dj-que-debe-incluir';
const C = '#9A3412';
/** Real Decreto 607/2026, de 22 de julio, art. 5. En vigor el 25 may 2027; hasta entonces, RD 1435/1985, art. 3. */
const RD_ARTISTAS = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-16173';

export default function BlogContratoDJ() {
  return (
    <GuiaRevista
      path={path} titulo="Contrato DJ: qué debe incluir 2027" h1="Contrato para DJ: qué debe incluir y cómo redactarlo (2027)"
      metaDesc="Qué debe llevar un contrato de DJ: horas, equipo, IVA, señal, cancelación y suplente. Con frases para copiar, cuándo es obligatorio por ley y una plantilla."
      entradilla="Casi todas las peleas con un DJ vienen de algo que nadie dijo. Firma este contrato sin mirarlo mucho y verás qué pasa a las ocho de la tarde."
      publicada="2026-05-27" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'DJs', href: '/contratar-dj' }, { nombre: 'Contrato de DJ' }]}
      foto={foto('contrato-1', 'Una pluma sobre un contrato todavía sin firmar')} color={C}
      pieza={<FirmaSinLeer articulo={path} />}
      indice={[{ id: 'pieza', label: 'Firma sin leer' }, { id: 'copiar', label: 'Ocho líneas para copiar' }, { id: 'ley', label: '¿Es obligatorio?' }, { id: 'cancelar', label: 'Si alguien cancela' }]}
      pregunta="¿A qué lado de la mesa estás?"
      caminos={[
        { id: 'contrato', titulo: 'Contrato a un DJ', Icon: PartyPopper, color: C, indice: [{ id: 'leer', label: 'Qué mirar antes de firmar' }], contenido: <>
          <H2 id="leer">Qué mirar antes de firmar</H2>
          <Lista color={C} filas={[
            { que: 'El precio final', como: 'Busca la palabra IVA. Si no sale, pregunta: 500 € pueden acabar siendo 605 €.' },
            { que: 'Las luces', como: '«Equipo completo» no significa nada. Que ponga cuántos altavoces, qué luces y si hay micro.' },
            { que: 'La hora de montar', como: 'Con hora de llegada, y con el permiso del sitio para entrar a esa hora.' },
            { que: 'Quién viene', como: 'El nombre del DJ que has elegido. Si puede mandar a otro, que te avise antes y tú digas que sí.' },
          ]} />
          <Invitacion color={C} titulo="Primero el DJ, luego el papel" texto="Escucha sus sesiones, mira su tarifa y cierra las condiciones hablando con él." boton="Ver DJs" href="/contratar-dj" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'cubrir', label: 'Lo que te protege a ti' }], contenido: <>
          <H2 id="cubrir">Lo que te protege a ti</H2>
          <P>Mándalo tú, siempre, aunque sea para un cumpleaños. Quien recibe un contrato claro piensa que trabaja con alguien serio. Y a ti te ahorra discutir a las dos de la mañana.</P>
          <Lista color="#1E3A8A" filas={[
            { que: 'La señal', como: 'Sin señal no hay fecha guardada. Escríbelo así, tal cual.' },
            { que: 'La hora de más', como: 'Con su precio y con quién puede pedirla. Si no, te la pide el primo del novio.' },
            { que: 'Un enchufe', como: 'Y sombra, y techo si llueve. Si se moja la mesa, no la paga la fiesta.' },
            { que: 'Las canciones', como: 'Pide la lista de las que no quieren una semana antes, no durante el baile.' },
          ]} />
          <P>Si te contrata una sala y no facturas tú, hay mínimos: el convenio de discotecas marca {CONVENIO_DJ.bolo} por una actuación suelta y {CONVENIO_DJ.djDia} al día para un DJ, en bruto, en las <A href={CONVENIO_DJ.url}>tablas de 2026</A>.</P>
          <Invitacion color="#1E3A8A" titulo="Que te escriban sabiendo ya tu tarifa" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Es obligatorio hacer un contrato con el DJ?', a: 'Si lo contratas como trabajador, sí, y por escrito: lo exige la norma de los artistas. Si es autónomo y te hace factura, la ley no te obliga a un papel, pero sin él es muy difícil reclamar nada. Hacedlo siempre.' },
        { q: '¿Qué señal o anticipo se paga al contratar un DJ?', a: 'La que pactéis: no hay un porcentaje fijado por ley. Sirve para reservar la fecha. Poned por escrito cuánto es, cuándo se paga el resto y qué pasa con la señal si alguien cancela.' },
        { q: '¿Qué pasa si tengo que cancelar la actuación del DJ?', a: 'Lo que diga el contrato. No hay una norma fija, así que acordad antes de firmar qué parte se paga según los días que falten. Cuanto más cerca de la fecha, más difícil es que el DJ encuentre otro trabajo, y lo normal es que la parte a pagar suba.' },
        { q: '¿El contrato debe incluir el IVA e IRPF?', a: 'Sí. Un DJ autónomo hace factura con IVA, normalmente del 21 %. Si paga una empresa o un profesional, lleva también retención de IRPF: 15 %, o 7 % el año de alta y los dos siguientes. Escribid si el precio es antes o después de impuestos.' },
        { q: '¿Vale un acuerdo por WhatsApp?', a: 'Sirve como prueba de lo que hablasteis y es mucho mejor que nada. Pero los mensajes se pierden y se malinterpretan. Junta lo importante en una hoja, mándala y que la otra persona conteste que está de acuerdo.' },
      ]}
      sigue={<>Descarga la <A href="/plantilla-contrato-dj">plantilla de contrato en Word</A> o sigue con <A href="/blog/10-errores-contratar-dj-boda">los errores al contratar un DJ de boda</A>.</>} tag="DJ"
    >
      <Cifra n="605 €" color={C}>es lo que pagas por un DJ de «500 €» si en el contrato nadie escribió que el IVA iba aparte.</Cifra>
      <P>Un contrato no es desconfianza. Es ponerse de acuerdo un martes por la tarde para no tener que hacerlo un sábado de madrugada. <S>Cabe en una hoja</S>.</P>
      <H2 id="copiar">Ocho líneas para copiar</H2>
      <P>Cambia lo que haga falta. Lo importante es que haya un número o una hora en cada una.</P>
      <Lista color={C} filas={[
        { que: 'Quiénes', como: '«Nombre, DNI o NIF y dirección de los dos. Y un teléfono que alguien coja esa noche.»' },
        { que: 'Dónde y cuándo', como: '«Finca tal, carretera tal, kilómetro 12. Sábado 12 de junio. Montaje a las 18:00.»' },
        { que: 'Cuántas horas', como: '«Toca de 21:00 a 1:00. Cada hora más cuesta 80 € y la pide solo Marta.»' },
        { que: 'Cuánto', como: '«500 € más 105 € de IVA. Total, 605 €. Viaje y montaje incluidos.»' },
        { que: 'Cómo se paga', como: '«150 € al firmar, por transferencia. El resto, el mismo día antes de empezar.»' },
        { que: 'Qué trae', como: '«Dos altavoces, mesa de mezclas, cuatro focos y un micro sin cable.»' },
        { que: 'Qué necesita', como: '«Un enchufe para él solo, una mesa de dos metros y techo si llueve.»' },
        { que: 'Si no puede venir', como: '«Avisa en cuanto lo sepa, devuelve la señal y propone a otro DJ. Decide el cliente.»' },
      ]} />
      <P>Son ejemplos, con precios inventados. Si quieres el documento entero ya montado, está en la <A href="/plantilla-contrato-dj">plantilla de contrato para DJ</A>.</P>
      <FotoGrande foto={foto('contrato-2', 'Un DJ en plena sesión, con luces de colores sobre la mesa de mezclas')} pie="A esta hora nadie quiere hablar de si la una y media estaba incluida." />
      <H2 id="ley">¿Es obligatorio por ley?</H2>
      <P>Depende de cómo le pagas. Si el DJ es autónomo y te hace factura, no hay una ley que te obligue a firmar un papel. Si lo contratas como trabajador, por ejemplo en una sala, sí: el contrato de un artista tiene que ir siempre por escrito.</P>
      <P>Esa norma cambia en 2027. El <A href={RD_ARTISTAS}>Real Decreto 607/2026</A> sustituye a la de 1985 a partir del 25 de mayo y lo deja más claro: por escrito siempre, dure lo que dure. Aunque sea una noche.</P>
      <H2 id="cancelar">Si alguien cancela</H2>
      <P>No hay un porcentaje legal. Lo que escribáis es lo que vale, así que hacedlo por tramos y con días contados:</P>
      <Lista color={C} filas={[
        { que: 'Con meses', como: 'El DJ puede llenar esa fecha. Es razonable perder la señal y nada más.' },
        { que: 'Con dos semanas', como: 'Ya es difícil que le salga otro trabajo. Lo habitual es pactar una parte del precio.' },
        { que: 'El mismo día', como: 'Ha rechazado otras fiestas por la tuya. Contad con pagar todo o casi todo.' },
        { que: 'Si cancela él', como: 'Lo mismo al revés. Devuelve la señal y ayuda a buscar a otro. Muchos contratos se olvidan de esta parte.' },
      ]} />
      <P>Si quien cancela es una empresa o hay mucho dinero por medio, que lo lea un abogado antes. Esta guía te sirve para no llegar en blanco, no para sustituirlo.</P>
    </GuiaRevista>
  );
}
