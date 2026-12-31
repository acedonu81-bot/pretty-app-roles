import { Headphones, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import MarcaElRitmo from '@/components/blog-guia/MarcaElRitmo';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO_DJ } from '@/data/preciosDjFuentes';
import { TARIFAS_MADRID as M } from '@/data/tarifasDj';

const path = '/blog/dj-techno-madrid';
const C = '#4D6B00';
const h = (n: number) => `${n * M.p25}-${n * M.p75} €`;
const TIMEOUT = 'https://www.timeout.es/madrid/es/noticias/esta-macrodiscoteca-de-madrid-entre-las-10-mejores-del-mundo-en-2026-041626';

export default function BlogDJTechnoMadrid() {
  return (
    <GuiaRevista
      path={path} titulo="DJ de Techno en Madrid: tarifas y guía 2027" h1="DJ de techno en Madrid: tarifas de 2027, clubs y qué velocidad pedir"
      metaDesc={`Un DJ en Madrid cobra ${M.p25}-${M.p75} € la hora. Marca tu ritmo con el dedo, descubre qué techno es el tuyo y mira en qué clubs suena.`}
      entradilla="Pides techno para tu fiesta y te traen a uno que va a 150. O al revés. Antes de llamar a nadie, averigua a qué velocidad vas tú."
      publicada="2026-06-08" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Techno en Madrid' }]}
      foto={foto('techno-1', 'La pista de la discoteca Fabrik llena de manos en alto, con una columna de humo iluminada en rosa', '50% 60%')} color={C}
      pieza={<MarcaElRitmo articulo={path} />}
      indice={[{ id: 'pieza', label: 'A qué velocidad vas tú' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'clubs', label: 'Dónde suena en Madrid' }, { id: 'fiesta', label: 'Techno fuera de un club' }]}
      pregunta="¿Lo buscas o lo pinchas?"
      caminos={[
        { id: 'busco', titulo: 'Busco DJ de techno', Icon: PartyPopper, color: C, indice: [{ id: 'pedir', label: 'Cómo pedirlo' }], contenido: <>
          <H2 id="pedir">Cómo pedirlo</H2>
          <P>«Techno» no le dice nada. Dile la velocidad, la hora y dos canciones. Con eso ya sabe si es para él.</P>
          <Lista color={C} filas={[
            { que: 'La velocidad', como: 'Entre 124 y 128 se puede hablar y bailar. De 140 para arriba, solo bailar.' },
            { que: 'La hora', como: 'Lo que vale a las tres de la mañana espanta a todo el mundo a las diez de la noche.' },
            { que: 'Una sesión suya', como: 'Entera, no el minuto bueno. Escucha qué hace en el minuto cuarenta.' },
            { que: 'Los graves', como: 'El techno sin graves es un reloj. Pregunta si el sonido del sitio tiene subgrave o hay que traerlo.' },
          ]} />
          <Invitacion color={C} titulo="DJs de Madrid" texto="Con su precio por hora y sus sesiones para escuchar." boton="Ver DJs de Madrid" href="/contratar-dj/madrid" />
        </> },
        { id: 'pincho', titulo: 'Pincho techno', Icon: Headphones, color: '#6D28D9', indice: [{ id: 'sala', label: 'Entrar en una sala' }], contenido: <>
          <H2 id="sala">Entrar en una sala</H2>
          <P>Ve al club antes de escribirle. Tres noches, a horas distintas. Fíjate en quién abre y a qué velocidad, porque ese es el hueco que te pueden dar a ti: el de las doce, con la sala medio vacía.</P>
          <P>Luego manda un correo corto. Quién eres, una sesión de una hora grabada para esa hora y no para las cuatro, y dónde has pinchado. Sin biografía de dos folios.</P>
          <P>Y ve acompañado de los tuyos. A un programador le gusta tu música, pero también que la barra trabaje.</P>
          <Invitacion color="#6D28D9" titulo="Pon tus sesiones donde se busca DJ" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un DJ de techno en Madrid?', a: `La mitad de los ${M.djs} DJs de Madrid que publican tarifa en XPEAK cobra entre ${M.p25} y ${M.p75} € la hora (${M.fecha}): ${h(4)} por 4 horas. Son DJs de todos los estilos, no solo de techno. Si una sala lo contrata para una actuación suelta, el mínimo del convenio es de ${CONVENIO_DJ.bolo}.` },
        { q: '¿Cuáles son los mejores clubs de techno en Madrid?', a: 'Fabrik, en Humanes de Madrid, es el más grande y quedó octavo del mundo en la lista de DJ Mag de 2026. En la ciudad, Specka se presenta como club de techno y electrónica underground, y Mondo Disko lleva años trayendo DJs de fuera.' },
        { q: '¿Cómo consigo un DJ de techno para un evento privado en Madrid?', a: 'Busca en un directorio como XPEAK, donde ves el precio por hora y escuchas sesiones, o escribe a los residentes de un club que te guste. Diles la velocidad que quieres, la hora y qué sonido hay en el sitio.' },
        { q: '¿Cuántos golpes por minuto tiene el techno?', a: 'Lo normal en una sala está entre 125 y 135. El tech house va un poco por debajo, alrededor de 124, y el hard techno pasa de 140. El schranz, que es el más bruto, ronda los 150.' },
      ]}
      sigue={<>Si es para tu casa, lee <A href="/blog/dj-para-fiesta-privada-precio">lo que cuesta un DJ en una fiesta privada</A>. Si quieres saber lo que gana el de la sala, <A href="/blog/dj-residente-discoteca-precio">esto cobra un residente</A>.</>} tag="DJ"
    >
      <Cifra n={`${M.p25}-${M.p75} €`} color={C}>la hora cobra la mitad central de los {M.djs} DJs de Madrid que publican precio en XPEAK ({M.fecha}). Son de todos los estilos.</Cifra>
      <H2 id="precio">Cuánto cuesta</H2>
      <Lista color={C} filas={[
        { que: 'Tres horas', como: <>{h(3)}. Un afterwork o la presentación de una marca.</> },
        { que: 'Cuatro horas', como: <>{h(4)}. Una fiesta tuya, de principio a fin.</> },
        { que: 'Una noche en sala', como: <>{CONVENIO_DJ.bolo} es lo mínimo que marca el <A href={CONVENIO_DJ.url}>convenio de discotecas</A> por una actuación suelta.</> },
      ]} />
      <P>A los nombres grandes los lleva una agencia y su precio casi nunca se publica. Por eso aquí no lo ponemos: cualquier cifra que leas por ahí es de oídas.</P>
      <H2 id="clubs">Dónde suena en Madrid</H2>
      <Lista color={C} filas={[
        { que: 'Fabrik', como: <>Está en Humanes, en un polígono, y es enorme. <A href={TIMEOUT}>DJ Mag la puso octava del mundo en 2026</A>. Es la de la foto de arriba.</> },
        { que: 'Specka', como: <>Mucho más pequeña. <A href="https://www.specka.es">Ella misma se llama</A> club de techno y electrónica underground.</> },
        { que: 'Mondo Disko', como: <>Trae DJs de fuera y mezcla house con techno. <A href="https://www.mondodisko.es/">Aquí está quién viene</A>.</> },
      ]} />
      <P>Mira la programación antes de ir. Todas cambian de estilo según el día, y un jueves no se parece a un sábado.</P>
      <FotoGrande foto={foto('techno-2', 'Un DJ sin camiseta pincha en una nave delante de cientos de personas', '40% 45%')} pie="Una nave, dos platos y mil personas. No hace falta mucho más." />
      <H2 id="fiesta">Techno fuera de un club</H2>
      <P>En una boda o en una fiesta de empresa el techno funciona <S>si entra tarde y entra poco a poco</S>. Media hora de tech house, subir dos puntos cada tres canciones y ver quién se queda. Si a la una hay veinte en la pista con los ojos cerrados, has acertado.</P>
      <P>Y vigila el sitio. Es la música que más graves lleva, y los graves son lo que se cuela en casa del vecino. En un piso, no. En una nave, en una finca o en un local con limitador, sí.</P>
    </GuiaRevista>
  );
}
