import { Briefcase, Mic } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LeeloEnVozAlta from '@/components/blog-guia/LeeloEnVozAlta';
import { foto } from '@/components/blog-guia/fotos';

const RITMO = 'https://www.omnicalculator.com/everyday-life/words-to-minutes';

const path = '/blog/como-elegir-presentador-evento-empresa';
const C = '#1E3A8A';

export default function BlogComoElegirPresentadorEventoEmpresa() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo elegir presentador para un evento de empresa (2027)" h1="Cómo elegir presentador para un evento de empresa"
      metaDesc="Presentador, ponente, moderador o alguien de la casa: cuál necesita tu evento de empresa, qué vídeo pedirle y qué mandarle antes para que salga bien."
      entradilla="Lee medio minuto en alto y sabrás por qué se paga a alguien para hacerlo."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Presentadores"
      migas={[{ nombre: 'Speakers y presentadores', href: '/contratar-speaker' }, { nombre: 'Cómo elegir presentador' }]}
      foto={foto('presen-1', 'Un hombre sentado en el escenario habla con un micrófono ante el público', '50% 35%')} color={C}
      pieza={<LeeloEnVozAlta articulo={path} />}
      indice={[{ id: 'pieza', label: 'Léelo en voz alta' }, { id: 'cual', label: 'A quién necesitas' }, { id: 'video', label: 'Qué mirar en su vídeo' }, { id: 'mandar', label: 'Qué mandarle' }, { id: 'palabras', label: 'Cuántas palabras caben' }, { id: 'dia', label: 'El día del evento' }]}
      pregunta="¿Buscas presentador o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco presentador', Icon: Briefcase, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntarle' }], contenido: <>
          <H2 id="preguntar">Qué preguntarle antes de cerrar</H2>
          <Lista color={C} filas={[
            { que: '¿Qué harías si el ponente no llega?', como: 'Quien tiene oficio contesta al momento y con dos ideas.' },
            { que: '¿Vienes al ensayo?', como: 'Media hora la víspera o a primera hora. Pregunta si entra en el precio.' },
            { que: '¿Te escribes tú los textos?', como: 'Unos sí y otros leen lo que les des. Las dos cosas valen, pero hay que saberlo.' },
            { que: '¿Cómo te vistes?', como: 'Que pregunte por el color del fondo. Un traje azul sobre pantalla azul desaparece.' },
          ]} />
          <Invitacion color={C} titulo="Di el día, la ciudad y el idioma" texto="Mira quién presenta cerca y cómo lo hace." boton="Ver speakers y presentadores" href="/contratar-speaker" />
        </> },
        { id: 'soy', titulo: 'Presento eventos', Icon: Mic, color: '#9A3412', indice: [{ id: 'video-tuyo', label: 'El vídeo que te contrata' }], contenido: <>
          <H2 id="video-tuyo">El vídeo que te contrata</H2>
          <P>Noventa segundos, sin música encima y sin cortes rápidos. Una entrada, un momento en que algo no salió como estaba previsto y una despedida. Quien contrata quiere oírte hablar, no ver un anuncio.</P>
          <P>Graba un acto pequeño si no tienes uno grande. El aniversario de una asociación, con buen sonido, vale más que un palacio de congresos donde no se te entiende.</P>
          <Invitacion color="#9A3412" titulo="Enseña cómo presentas" texto="Tu vídeo, tus idiomas y tu tarifa." boton="Crear mi perfil" href="/auth?mode=register&role=speaker" />
        </> },
      ]}
      faqs={[
        { q: '¿Necesito un presentador o un ponente?', a: 'Si quieres que alguien lleve el acto de principio a fin, un presentador. Si quieres que alguien cuente algo que solo esa persona sabe, un ponente. En una jornada larga suelen hacer falta los dos.' },
        { q: '¿Puede presentar alguien de la empresa?', a: 'Sí, si le gusta y ensaya. Funciona en actos cortos y de confianza. Si además tiene que recibir clientes, mejor que lo haga otra persona: no se puede estar en la puerta y en el escenario.' },
        { q: '¿Con cuánto tiempo se contrata?', a: 'Un mes va bien para un acto con guion, varios ponentes y ensayo. Para una presentación sencilla bastan dos semanas, si esa persona está libre.' },
        { q: '¿Qué necesita saber antes del evento?', a: 'El orden de los actos con sus horas, los nombres y cómo se pronuncian, el tono que queréis y de qué no hay que hablar. Con una semana de margen.' },
        { q: '¿Cuánto cuesta un presentador de eventos?', a: 'Cambia mucho con las horas, el idioma y si escribe el guion. No hay una tarifa oficial. Pide el precio cerrado a dos o tres, con ensayo, viaje y horas incluidos, y compara eso.' },
      ]}
      sigue={<>Sigue con <A href="/blog/organizar-evento-empresa-paso-a-paso">cómo organizar un evento de empresa</A> o con <A href="/blog/humorista-cena-empresa-como-elegir">cómo elegir humorista para la cena</A>.</>}
    >
      <H2 id="cual">A quién necesitas</H2>
      <Lista color={C} filas={[
        { que: 'Presentador', como: 'Abre, presenta, tapa los huecos y cierra. Para galas, premios y convenciones.' },
        { que: 'Ponente', como: 'Da una charla propia y se va. No le pidas que también presente a los demás.' },
        { que: 'Moderador', como: 'Para mesas redondas. Su trabajo es cortar a tiempo y que hable el que no habla.' },
        { que: 'Presentador en dos idiomas', como: 'Que cambie de uno a otro sin repetirlo todo. Si traduce cada frase, el acto dura el doble.' },
        { que: 'Alguien de la casa', como: 'Para menos de cincuenta personas que se conocen. Cálido y barato, si ensaya.' },
      ]} />
      <P><S>Empieza por lo que puede fallar:</S> si hay seis ponentes y una hora justa, busca moderador. Si hay premios y nervios, busca presentador.</P>
      <H2 id="video">Qué mirar en su vídeo</H2>
      <P>Pide uno sin editar, de un acto entero si puede ser. En tres minutos se ve casi todo:</P>
      <Lista color={C} filas={[
        { que: 'Dónde mira', como: 'Al público o al papel. Un vistazo a la ficha está bien. Leerla entera, no.' },
        { que: 'Qué hace en un silencio', como: 'Si lo aguanta, tiene tablas. Si lo llena con «bueno, pues nada», no.' },
        { que: 'Cómo dice los nombres', como: 'Despacio y bien. Es lo único que recuerda el premiado.' },
        { que: 'Si se ríe la gente', como: 'La del vídeo, no la de una pista de risas. Y si se ríe de algo que harías en tu empresa.' },
      ]} />
      <FotoGrande foto={foto('presen-2', 'Una persona presenta en un escenario junto a una pantalla ante una sala llena', '50% 45%')} pie="Con una sala llena no se oye lo que has escrito, se oye cómo lo dicen." />
      <H2 id="mandar">Qué mandarle</H2>
      <Lista color={C} filas={[
        { que: 'El orden con horas', como: 'A qué hora empieza cada cosa y quién puede acortar si vais tarde.' },
        { que: 'Los nombres en audio', como: 'Una nota de voz de cada ponente diciendo el suyo. Diez segundos que evitan un mal rato.' },
        { que: 'Lo que no se toca', como: 'Un despido reciente, un cliente que se ha ido, una broma que ya no hace gracia.' },
        { que: 'Un teléfono', como: 'De alguien que esté en la sala ese día y pueda decidir. Solo uno.' },
      ]} />
      <H2 id="palabras">Cuántas palabras caben</H2>
      <P>Hablando normal salen unas <A href={RITMO}>130 o 150 palabras por minuto</A>. Una bienvenida de dos minutos son unas 280: menos de una página. Si el director te ha mandado tres, son más de diez minutos.</P>
      <P>Léelo en alto con un cronómetro y quita. Casi siempre sobra el segundo párrafo, el que explica la historia de la empresa a quienes trabajan en ella.</P>
      <H2 id="dia">El día del evento</H2>
      <Lista color={C} filas={[
        { que: 'Una prueba de micro con ropa puesta', como: 'El de solapa roza con los collares y con algunas corbatas.' },
        { que: 'Agua sin gas, y dos botellas', como: 'Una detrás del atril y otra fuera del escenario.' },
        { que: 'Un reloj que se vea', como: 'En el suelo, delante. Mirar la muñeca le dice a todo el mundo que se aburre.' },
        { que: 'Un plan para el retraso', como: 'Qué se quita si vais veinte minutos tarde. Decidido antes y por escrito.' },
      ]} />
    </GuiaRevista>
  );
}
