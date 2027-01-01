import { Sparkles, Wand2 } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QueHaCambiado from '@/components/blog-guia/QueHaCambiado';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { MAGO } from '@/data/preciosDjFuentes';

const path = '/blog/como-elegir-mago-para-tu-evento';
const C = '#3730A3';

export default function BlogComoElegirMagoEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo elegir un mago para tu evento, de adultos o de empresa" h1="Cómo elegir un mago para tu evento"
      metaDesc="Qué mago va mejor en una boda, una cena de empresa o un cumpleaños, qué preguntarle antes de contratarlo y cómo saber por el vídeo si es bueno."
      entradilla="Un buen mago no es más rápido que tú. Hace que mires a otro lado. Compruébalo en esta mesa."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Magia"
      migas={[{ nombre: 'Magos', href: '/contratar-mago' }, { nombre: 'Cómo elegir' }]}
      foto={foto('magele-1', 'Un mago con sombrero y chaleco mostaza enseña una baraja roja en primer plano', '60% 45%')} color={C}
      pieza={<QueHaCambiado articulo={path} />}
      indice={[{ id: 'pieza', label: 'Qué ha cambiado' }, { id: 'cual', label: 'Cuál para qué evento' }, { id: 'empresa', label: 'Empresa y adultos' }, { id: 'video', label: 'Cómo mirar su vídeo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'momento', label: 'En qué momento' }]}
      pregunta="¿Buscas mago o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco mago', Icon: Wand2, color: C, indice: [{ id: 'pedir', label: 'Qué preguntarle' }], contenido: <>
          <H2 id="pedir">Qué preguntarle</H2>
          <Lista color={C} filas={[
            { que: '¿Para cuánta gente a la vez?', como: 'De cerca, grupos de seis a diez. Para cien personas sentadas necesita escenario y micro.' },
            { que: '¿Sacas a gente?', como: 'Que te cuente cómo. Lo que quieres oír es que nunca deja mal a nadie.' },
            { que: '¿Qué necesitas del sitio?', como: 'Una mesa, luz, una pared detrás. Si dice que nada, pregunta otra vez.' },
            { que: '¿Cuánto dura un pase?', como: 'Media hora en escenario suele sobrar. De cerca, una hora y media con descansos.' },
          ]} />
          <Invitacion color={C} titulo="Mira cómo reacciona la gente" texto="Vídeos, zona y tarifa de cada uno." boton="Ver magos" href="/directorio/mago" />
        </> },
        { id: 'soy', titulo: 'Soy mago', Icon: Sparkles, color: '#9A3412', indice: [{ id: 'video-tuyo', label: 'El vídeo que vende' }], contenido: <>
          <H2 id="video-tuyo">El vídeo que vende</H2>
          <P>Graba las caras, no las manos. Quien te va a contratar ya se imagina el truco. Lo que no sabe es si sus invitados se van a reír.</P>
          <P>Di para quién es cada pase. Un «para empresas, 40 minutos, sin sacar a nadie a la fuerza» quita la duda que tiene todo el que organiza una cena.</P>
          <Invitacion color="#9A3412" titulo="Que te escriban por tu estilo" texto="Tu vídeo, tus formatos y tu zona." boton="Crear mi perfil de mago" href="/auth?mode=register&role=mago" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué mago va bien para un evento de empresa con adultos?', a: 'Uno de cerca durante el cóctel, que vaya por grupos, o un mentalista de media hora antes del postre. Pide un vídeo grabado en una empresa: el humor no es el mismo que en una boda.' },
        { q: '¿Cuánto cuesta un mago?', a: `Lo habitual está en ${MAGO.rango}, según Cronoshare. Una gala con escenario o un mentalista para una empresa cuesta más: pide presupuesto cerrado, con desplazamiento.` },
        { q: '¿Qué diferencia hay entre magia de cerca y de escenario?', a: 'En la de cerca pasa todo en tus manos y a un metro, para grupos pequeños. La de escenario es para todos a la vez y necesita luz, sonido y que la gente esté sentada.' },
        { q: '¿Sirve el mismo mago para niños y para adultos?', a: 'Pocos hacen bien las dos cosas. Si hay niños y mayores en la misma fiesta, pide un pase para cada grupo, no uno mezclado.' },
        { q: '¿Con cuánta antelación se reserva?', a: 'Un mes para una fiesta en casa, tres para una boda. Para una cena de Navidad de empresa, en septiembre.' },
      ]}
      sigue={<>Sigue con <A href="/blog/mago-precio-eventos-espana">cuánto cuesta un mago</A> o con <A href="/blog/tipos-de-animacion-para-eventos">otros tipos de animación</A>.</>}
    >
      <H2 id="cual">Cuál para qué evento</H2>
      <Lista color={C} filas={[
        { que: 'De cerca', como: 'Cartas, monedas y cosas que te pide prestadas. Va de grupo en grupo. Para cócteles, bodas y ferias.' },
        { que: 'Mentalista', como: 'Adivina, predice, acierta. Es magia para gente que dice que no le gusta la magia. Cenas de empresa y adultos.' },
        { que: 'De escenario', como: 'Un espectáculo con música y luces. Para galas, teatros y plazas, con todos mirando al mismo sitio.' },
        { que: 'Infantil', como: 'Los niños gritan, ayudan y se equivocan con él. El truco es lo de menos.' },
      ]} />
      <H2 id="empresa">Empresa y adultos</H2>
      <P>El miedo de quien organiza es siempre el mismo: que saquen al jefe y pase vergüenza. Dilo tal cual en la primera llamada. Un profesional te explica a quién elige y cómo.</P>
      <Lista color={C} filas={[
        { que: 'Dale contexto', como: 'Cuántos sois, si os conocéis y si hay gente de fuera. Con eso cambia la mitad del repertorio.' },
        { que: 'No pidas chistes de la empresa', como: 'Una mención al principio, bien. Diez suenan a encargo.' },
        { que: 'Ponle un final', como: 'Que acabe en alto y presente lo siguiente. Si se apaga poco a poco, la sala también.' },
      ]} />
      <FotoGrande foto={foto('magele-2', 'Las manos de un mago sujetan un ocho de picas', '50% 50%')} pie="De cerca se ve todo. Por eso funciona." />
      <H2 id="video">Cómo mirar su vídeo</H2>
      <Lista color={C} filas={[
        { que: 'Quita el sonido', como: 'Si sin música ya no pasa nada, la emoción la ponía la canción.' },
        { que: 'Mira a la gente', como: 'Busca a alguien que se gira hacia el de al lado. Ese gesto no se puede fingir.' },
        { que: 'Cuenta los cortes', como: 'Un plano seguido de un minuto vale más que treinta momentos sueltos.' },
        { que: 'Fíjate en el sitio', como: 'Si todo es teatro y tú tienes una terraza, pregunta si también trabaja así.' },
      ]} />
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande fuentes={['mago']} filas={[{ que: 'Mago para un evento, lo habitual', precio: MAGO.rango }]}>
        <P>Es una orientación para cualquier evento. <S>En bodas y empresas cambia mucho según los minutos y el viaje.</S> Lo tienes por tipo de evento en <A href="/blog/mago-precio-eventos-espana">precios de magos</A>.</P>
      </PreciosDj>
      <H2 id="momento">En qué momento</H2>
      <P>En el cóctel, cuando la gente aún no se conoce. En la cena, entre el segundo y el postre. Nunca mientras se sirve: los camareros pasan por delante y se pierde la mitad.</P>
      <P>Y nunca justo antes del baile. La gente se sienta para verlo y luego cuesta levantarla.</P>
    </GuiaRevista>
  );
}
