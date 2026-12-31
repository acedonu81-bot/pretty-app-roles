import { ClipboardList, DoorOpen } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import GuiaRevista, { A, Cifra, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SonLasDiez from '@/components/blog-guia/SonLasDiez';
import { foto } from '@/components/blog-guia/fotos';
import { STAFF } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/checklist-organizar-evento-sala';
const C = '#374151';

export default function BlogChecklistEventoSala() {
  return (
    <GuiaRevista
      path={path} titulo="Checklist para organizar un evento en una sala: guía completa 2027" h1="Checklist para organizar un evento en una sala: todo lo que necesitas contratar"
      metaDesc="Checklist para organizar un evento en una sala: a quién contratar, con cuánto tiempo, qué preguntar a la sala y cuánto cuestan el DJ y el personal."
      entradilla="De contratar al DJ te acuerdas solo. Lo que se olvida es quién tiene la llave del cuadro eléctrico."
      publicada="2026-06-10" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Locales', href: '/contratar-locales-eventos' }, { nombre: 'Checklist' }]}
      foto={foto('evsala-1', 'Una sala de Sevilla vacía antes de abrir, con luces moradas y un letrero de neón', '50% 50%')} color={C}
      pieza={<SonLasDiez articulo={path} />}
      indice={[{ id: 'pieza', label: 'Son las diez y…' }, { id: 'sala', label: 'Qué preguntar a la sala' }, { id: 'quien', label: 'A quién contratar y cuándo' }, { id: 'cuesta', label: 'Cuánto cuesta' }]}
      pregunta="¿Lo organizas tú o la sala es tuya?"
      caminos={[
        { id: 'organizo', titulo: 'Lo organizo yo', Icon: ClipboardList, color: C, indice: [{ id: 'vispera', label: 'El mensaje de la víspera' }], contenido: <>
          <H2 id="vispera">El mensaje de la víspera</H2>
          <P>El mismo para todos, dos días antes. Cópialo y rellena:</P>
          <Lista color={C} filas={[
            { que: 'Dónde', como: 'Dirección, por qué puerta se entra con cosas y dónde se deja la furgoneta.' },
            { que: 'Cuándo', como: 'La hora de cada uno, no una para todos. El DJ no hace falta a las cinco, y el de sonido sí.' },
            { que: 'Quién', como: 'Tu teléfono, el del encargado de la sala y el del técnico. Tres, en ese orden.' },
            { que: 'Hasta cuándo', como: 'A qué hora se apaga la música y a qué hora hay que haber sacado todo.' },
          ]} />
          <Invitacion color={C} titulo="Empieza por la música" texto="Di la fecha, la sala y cuántos sois. Te escriben los que tienen esa noche libre." boton="Ver DJs" href="/contratar-dj" />
        </> },
        { id: 'sala', titulo: 'La sala es mía', Icon: DoorOpen, color: '#0F766E', indice: [{ id: 'hoja', label: 'Una hoja y menos llamadas' }], contenido: <>
          <H2 id="hoja">Una hoja y menos llamadas</H2>
          <P>Haz un PDF con lo que te preguntan siempre: metros, aforo, potencia de luz, qué sonido hay, horario de descarga y hora de apagar. Con una foto de la sala vacía y otra llena. Te ahorras quince correos por evento.</P>
          <P>Y pon qué entra y qué no en el precio. La limpieza y el técnico son las dos discusiones de siempre.</P>
          <Invitacion color="#0F766E" titulo="Que te encuentren los que buscan sitio" boton="Dar de alta mi local" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué proveedores necesito para organizar un evento en una sala?', a: 'Música, alguien en la barra, alguien en la puerta y un técnico de sonido. Pregunta primero qué pone la sala, porque a menudo ya trae dos o tres. Si no hay cocina, comida de fuera. Y alguien que limpie al acabar.' },
        { q: '¿Con cuánta antelación hay que contratarlos?', a: 'La sala y la música, con uno a tres meses si es sábado. La comida, con un mes. Camareros y técnico, con una o dos semanas. Si algo se cae al final, en XPEAK puedes avisar al momento a los profesionales de tu zona.' },
        { q: '¿Cuánto cuesta organizar un evento en una sala?', a: `Depende de lo que incluya la sala. La música: solo el DJ, 4 horas salen por ${rangoHoras(4)}, según las tarifas que publican los DJs de XPEAK. El personal de sala cobra ${STAFF.rango} la hora. Pide a la sala el precio con sonido, barra, limpieza y seguridad.` },
        { q: '¿Hace falta seguridad en la puerta?', a: 'Pregúntalo a la sala, que es quien conoce su licencia. Muchas la exigen a partir de cierto número de personas o si se cobra entrada, y suelen tener una empresa de confianza.' },
      ]}
      sigue={<>Sigue con <A href="/blog/limpieza-despues-de-un-evento">la limpieza de después</A> o con <A href="/blog/locales-para-eventos-madrid">los locales para eventos en Madrid</A>.</>} tag="Eventos"
    >
      <P>Una lista de proveedores la hace cualquiera. La que sirve es <S>la que contesta a quién llamas cuando algo falla</S>, porque algo va a fallar.</P>
      <H2 id="sala">Qué preguntar a la sala</H2>
      <P>Antes de dar la señal, y que te lo contesten por escrito:</P>
      <Lista color={C} filas={[
        { que: '¿Qué ponéis vosotros?', como: 'Sonido, luces, técnico, barra, limpieza, seguridad. Ve tachando de tu lista.' },
        { que: '¿Puedo traer a mi gente?', como: 'Hay salas con catering o DJ obligatorio. Si ya tienes el tuyo, mejor saberlo hoy.' },
        { que: '¿Quién se queda esa noche?', como: 'Un nombre y un móvil. «Habrá alguien» no es una respuesta.' },
        { que: '¿Desde qué hora entro?', como: 'Montar con prisa sale mal. Si hay otro evento antes, también quieres saberlo.' },
        { que: '¿Cuánta gente cabe de verdad?', como: 'El aforo de la licencia, no el que dice el comercial.' },
      ]} />
      <H2 id="quien">A quién contratar y cuándo</H2>
      <Lista color={C} filas={[
        { que: 'De uno a tres meses', como: <>El <A href="/contratar-dj">DJ</A> o el <A href="/contratar-grupo-musical">grupo</A>. Son los que tienen un solo sábado para vender.</> },
        { que: 'Un mes', como: <>La <A href="/contratar-catering">comida</A> y el <A href="/contratar-fotografo">fotógrafo</A>.</> },
        { que: 'Dos semanas', como: <><A href="/contratar-camareros">Camareros</A>, <A href="/contratar-tecnico-sonido">técnico de sonido</A> y <A href="/contratar-azafata">quien reciba en la puerta</A>.</> },
        { que: 'La semana antes', como: 'La limpieza y quién recoge lo alquilado. El domingo por la mañana no lo coge nadie.' },
      ]} />
      <H2 id="cuesta">Cuánto cuesta</H2>
      <Cifra n={rangoHoras(4)} color={C}>cuesta solo el DJ durante 4 horas, con las tarifas que publican los DJs de XPEAK.</Cifra>
      <div className="mb-8"><PreciosDj filas={[{ que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) }, { que: 'Camarero o personal de sala, por hora', precio: STAFF.rango }]} fuentes={['xpeak', 'staff']} /></div>
      <P>La sala es lo que más cambia de una a otra. Pide el total con todo dentro, porque dos salas con el mismo precio de alquiler pueden acabar muy lejos.</P>
    </GuiaRevista>
  );
}
