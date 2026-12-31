import { Briefcase, Headphones } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaMusicaDelPremio from '@/components/blog-guia/LaMusicaDelPremio';
import { foto } from '@/components/blog-guia/fotos';
import { soloDjTexto } from '@/data/preciosDjFuentes';
import { TARIFAS, rangoHoras } from '@/data/tarifasDj';

const path = '/blog/dj-para-eventos-corporativos-precio';
const C = '#065F46';

export default function BlogDJCorporativo() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para eventos corporativos: precio 2027" h1="DJ para eventos corporativos: precio en 2027 y qué hace en una gala con premios"
      metaDesc={`Un DJ para un evento corporativo cuesta ${rangoHoras(4)} las 4 horas. Precios para presentaciones, galas y premios, y el guion que hay que darle.`}
      entradilla="En una gala casi no se baila. El DJ está para que alguien suba a por su premio y no se oigan sus zapatos."
      publicada="2026-05-23" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Eventos corporativos' }]}
      foto={foto('corp-1', 'Una mujer sonríe con su premio en una mano y un ramo de flores en la otra', '50% 35%')} color={C}
      pieza={<LaMusicaDelPremio articulo={path} />}
      indice={[{ id: 'pieza', label: 'Dale tú a la música' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'guion', label: 'El guion' }, { id: 'sala', label: 'Lo que hay que preguntar al hotel' }]}
      pregunta="¿Lo organizas o lo pinchas?"
      caminos={[
        { id: 'empresa', titulo: 'Lo organizo', Icon: Briefcase, color: C, indice: [{ id: 'elegir', label: 'Cómo elegirlo' }], contenido: <>
          <H2 id="elegir">Cómo elegirlo</H2>
          <P>Un DJ de discoteca puede ser buenísimo y no saber qué hacer con un discurso. Pregúntale esto:</P>
          <Lista color={C} filas={[
            { que: 'Qué ha hecho', como: '«¿Has llevado una entrega de premios?». Que te cuente cómo fue, con detalles.' },
            { que: 'Con qué dispara', como: 'Los golpes de música van en botones sueltos, no buscando la canción en una lista.' },
            { que: 'Cómo te sigue', como: 'Quién le hace la señal y dónde se pone esa persona. Se tienen que ver.' },
            { que: 'Qué se pone', como: 'Si vais de traje, él también. Hay que decirlo, no se adivina.' },
            { que: 'La factura', como: 'Pídela antes de cerrar. En una empresa sin factura no se paga nada.' },
          ]} />
          <Invitacion color={C} titulo="DJs para tu evento" texto="Mira su precio por hora y pregunta a varios a la vez." boton="Ver DJs" href="/contratar-dj" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7C2D12', indice: [{ id: 'gala', label: 'Tu primera gala' }], contenido: <>
          <H2 id="gala">Tu primera gala</H2>
          <P>Pide el guion y márcalo a mano. Una raya donde entra música y otra donde se corta. Con treinta premios te vas a perder si lo llevas en la cabeza.</P>
          <P>Llega cuando prueben los micros, no después. Es el único rato en el que el técnico del hotel tiene tiempo para ti. Y lleva los temas cortados: seis entradas de veinte segundos, sin letra, que empiecen arriba desde el primer golpe.</P>
          <P>Si te equivocas, sigue. La sala no se ha enterado, y si pones cara se entera.</P>
          <Invitacion color="#7C2D12" titulo="Que te llamen las empresas" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para un evento corporativo?', a: `${soloDjTexto(4)}. El sonido, las luces, el técnico y el desplazamiento pueden ir aparte.` },
        { q: '¿Qué diferencia a un DJ corporativo de uno de discoteca?', a: 'El de discoteca elige qué suena y manda en la pista. El de empresa sigue un guion: música para entrar, entradas para los premios, silencio en los discursos y, al final, algo para bailar que no ofenda a nadie.' },
        { q: '¿El DJ necesita equipo propio para eventos corporativos?', a: 'Muchos hoteles y centros de congresos tienen sonido, y el DJ solo se conecta. Confírmalo con el técnico de la sala antes de contratar, porque si no lo hay hace falta alquilarlo.' },
        { q: '¿Qué música se pone en una fiesta de empresa?', a: 'Mientras la gente llega y cena, algo tranquilo y sin letra. Después de los discursos, éxitos que conozcan los de veinticinco y los de sesenta. Lo más bruto, si se pone, a última hora.' },
        { q: '¿Hay que hacer un briefing previo con el DJ corporativo?', a: 'Sí, y con una hoja basta: horarios, quién habla, cuántos premios hay, cómo se dicen los nombres difíciles, qué canción quiere el jefe y cuál no puede sonar.' },
      ]}
      sigue={<>Si lo tuyo es una cena con baile, mejor lee <A href="/blog/dj-empresa-precio">DJ para la cena de empresa</A>. Y si organizas todo el evento, <A href="/blog/como-organizar-evento-corporativo">por dónde se empieza</A>.</>} tag="DJ"
    >
      <Cifra n={rangoHoras(4)} color={C}>por cuatro horas de DJ, sin equipo. Es la mitad central de lo que publican {TARIFAS.djs} DJs en XPEAK ({TARIFAS.fecha}).</Cifra>
      <H2 id="precio">Cuánto cuesta</H2>
      <Lista color={C} filas={[
        { que: 'Presentación', como: <>{rangoHoras(3)} por tres horas. Un producto nuevo, unas copas y gente que quiere hablar.</> },
        { que: 'Premios y cóctel', como: <>{rangoHoras(4)} por cuatro horas, más el rato de ensayo.</> },
        { que: 'Gala con fiesta', como: <>{rangoHoras(6)} por seis horas, de la alfombra al último baile.</> },
      ]} />
      <P>Es la tarifa por hora, multiplicada. Si te piden ensayo por la mañana, cuenta esas horas también. Para hacerte una idea, <A href="https://www.cronoshare.com/servicios/djs-profesionales">Cronoshare</A> da 350-500 € como lo habitual para cualquier evento en España.</P>
      <P>Lo que dispara la factura no es el DJ. Son las pantallas, las luces y el técnico, que a menudo ya van en el precio de la sala. Pregúntalo antes de pagarlos dos veces.</P>
      <H2 id="guion">El guion</H2>
      <P>Ponlo en una hoja, con la hora a la izquierda y lo que suena a la derecha. Este es de una gala de tarde, con seis premios:</P>
      <Lista color={C} filas={[
        { que: '19:30', como: 'Puertas. Música suave, que se pueda dar la mano y decir el nombre.' },
        { que: '20:00', como: 'Se corta en seco. Diez segundos de silencio y todo el mundo mira al escenario.' },
        { que: '20:05', como: 'Discurso. Nada de fondo, aunque lo pida el director. Con música debajo se entiende peor.' },
        { que: '20:20', como: 'Premios. Una entrada para cada uno, y que no sea la misma seis veces.' },
        { que: '20:50', como: 'Foto de grupo. La canción más alegre de la tarde.' },
        { que: '21:00', como: 'Cóctel, y luego baile.' },
      ]} />
      <FotoGrande foto={foto('corp-2', 'La silueta de un DJ detrás de su portátil, junto a un micrófono, con luz azul', '50% 45%')} pie="El micro, siempre a mano del DJ. Es quien lo enciende y quien lo salva." />
      <H2 id="sala">Lo que hay que preguntar al hotel</H2>
      <P><S>¿Quién abre el micro?</S> Es la pregunta que nadie hace. Si lo lleva el técnico del hotel y la música la lleva el DJ, tienen que estar juntos o hablarse por el pinganillo.</P>
      <P>Después, lo de siempre. Dónde se pone la mesa del DJ, si ve el escenario desde ahí, a qué hora se puede montar y a qué hora se apaga todo. Y si hay otro acto en la sala de al lado, porque lo vais a oír.</P>
      <P>Si es en la capital, tienes los <A href="/contratar-dj/madrid">DJs de Madrid</A> con su precio a la vista.</P>
    </GuiaRevista>
  );
}
