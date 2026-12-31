import { Mic, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuienSeApunta from '@/components/blog-guia/QuienSeApunta';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { EN_VIVO, MAGO, MENU_EMPRESA, rangoDiscoMovil } from '@/data/preciosDjFuentes';

const path = '/blog/ideas-eventos-empresa-originales';
const C = '#B45309';

export default function BlogEventoEmpresaIdeas() {
  return (
    <GuiaRevista
      path={path} titulo="Ideas para eventos de empresa exclusivos y originales en 2027" h1="Ideas para eventos de empresa a los que la gente quiera ir"
      metaDesc="Ideas para eventos de empresa exclusivos, de equipo o con clientes, con precios de 2027, a quién le va cada plan y cómo montar un día fuera de la oficina."
      entradilla="El plan original no sirve de nada si va media oficina. Prueba siete planes con ocho compañeros que seguro que conoces."
      publicada="2026-06-14" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Eventos"
      migas={[{ nombre: 'Eventos de empresa', href: '/blog/como-organizar-evento-corporativo' }, { nombre: 'Ideas' }]}
      foto={foto('ideasemp-1', 'Tres compañeros se ríen con un vaso en la mano en la cocina de la oficina', '45% 35%')} color={C}
      pieza={<QuienSeApunta articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Quién se apunta?' }, { id: 'ideas', label: 'Ocho ideas' }, { id: 'exclusivo', label: 'Que sea exclusivo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'fuera', label: 'Un día fuera' }]}
      pregunta="¿Lo montas o actúas?"
      caminos={[
        { id: 'monto', titulo: 'Lo monto yo', Icon: PartyPopper, color: C, indice: [{ id: 'elegir', label: 'Cómo elegir' }], contenido: <>
          <H2 id="elegir">Cómo elegir sin hacer una encuesta</H2>
          <P>Las encuestas las gana siempre el mismo grupo de cinco. Haz otra cosa: piensa en quien nunca va y elige algo a lo que sí iría. Si esa persona se apunta, los demás también.</P>
          <P>Hazlo en horario de trabajo, o al menos que empiece dentro. Es la forma más clara de decir que quieres que vayan.</P>
          <Invitacion color={C} titulo="Di cuántos sois y qué día" texto="Magos, músicos, DJs y caterings te contestan con su precio." boton="Pedir presupuesto" href="/pedir" />
        </> },
        { id: 'actuo', titulo: 'Actúo en eventos', Icon: Mic, color: '#1D4ED8', indice: [{ id: 'vender', label: 'Gustar a una empresa' }], contenido: <>
          <H2 id="vender">Gustar a una empresa</H2>
          <P>Quien te contrata se juega quedar mal delante de sus compañeros. Quítale el miedo: manda un vídeo con gente vestida de oficina, di cuánto duras y promete que no sacas a nadie que no quiera.</P>
          <P>Si puedes actuar a la hora de comer, ponlo bien grande. Hay menos competencia que por la noche.</P>
          <Invitacion color="#1D4ED8" titulo="Que te vean las empresas" texto="Un perfil con tu vídeo, tu tarifa y tu ciudad." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué es un evento de empresa exclusivo?', a: 'Uno al que no se puede ir pagando una entrada: un sitio que abre solo para vosotros, un grupo pequeño y alguien que actúa a un metro. No tiene que ser caro. Tiene que ser difícil de repetir.' },
        { q: '¿Qué hacer con un equipo de 10 o 15 personas?', a: 'Una comida larga con un mago por la mesa, un taller de cocina o una visita a un sitio cerrado al público. Con pocos, lo que funciona es hablar. Evita lo que necesita público.' },
        { q: '¿Y con más de 100?', a: 'Comida o cóctel, algo que se vea desde el fondo y música al final. Divide a la gente en mesas mezcladas de departamentos, o cada uno se sienta con los de siempre.' },
        { q: '¿Cuánto cuesta por persona?', a: `La comida es lo que manda: un menú de empresa en Madrid cuesta ${MENU_EMPRESA.madrid.replace('-', ' a ')} por persona. Un mago cuesta ${MAGO.rango.replace('-', ' a ')} en total, así que con cuarenta personas añade muy poco a cada cubierto.` },
        { q: '¿Cuándo es mejor hacerlo?', a: 'Un jueves a mediodía va más gente que un viernes por la noche. Septiembre y enero son buenos meses: hay sitio, hay artistas libres y nadie tiene seis cenas esa semana.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-organizar-evento-corporativo">cómo organizar el evento</A> o mira <A href="/blog/humorista-cena-empresa-como-elegir">cómo elegir un humorista para la cena</A>.</>}
    >
      <H2 id="ideas">Ocho ideas que no son paintball</H2>
      <Lista color={C} filas={[
        { que: 'Mago por las mesas', como: 'Actúa a un palmo mientras coméis. La gente que no se conoce acaba hablando del mismo truco.' },
        { que: 'La carta la hacéis vosotros', como: 'Un cocinero y tres equipos: entrante, principal y postre. Luego se come lo que haya salido.' },
        { que: 'La banda de la oficina', como: 'Siempre hay uno que toca la batería. Ponle un grupo profesional detrás y que haga dos canciones.' },
        { que: 'Un museo cerrado', como: 'Muchos abren por la tarde para grupos. Un guía, una copa en el patio y nadie más dentro.' },
        { que: 'Cine de verano', como: 'Pantalla, sillas y un tráiler hecho con vídeos del año. La película casi es lo de menos.' },
        { que: 'Enseña lo tuyo', como: 'Tres compañeros cuentan en diez minutos algo que hacen fuera: abejas, carreras, ganchillo. Es la que más se recuerda y no cuesta nada.' },
        { que: 'Baile con profesor', como: 'Media hora de salsa antes de la música. Rompe el hielo mejor que una barra libre.' },
        { que: 'Desayuno con sorpresa', como: 'Un martes, sin avisar, con churros y un trío tocando en el portal. A las diez y media, todos trabajando.' },
      ]} />
      <FotoGrande foto={foto('ideasemp-3', 'Compañeros de trabajo juntan las manos sobre una mesa llena de papeles', '50% 40%')} pie="La foto de las manos juntas la tiene todo el mundo. Que os hagan una comiendo." />
      <H2 id="exclusivo">Que sea exclusivo sin gastar más</H2>
      <P>Lo exclusivo es que no haya nadie más. Un bar pequeño cerrado para veinte personas impresiona más que un reservado en un hotel de cinco estrellas. <S>Pregunta en martes: muchos sitios te lo dejan entero si les aseguras un consumo.</S></P>
      <P>Con clientes, invita a pocos y di cuántos sois. «Vamos a ser doce» hace que vengan los doce.</P>
      <H2 id="precio">Cuánto cuesta cada cosa</H2>
      <PreciosDj grande
        filas={[
          { que: 'Menú de empresa en Madrid, por persona', precio: MENU_EMPRESA.madrid },
          { que: 'Mago', precio: MAGO.rango },
          { que: 'Solista en directo', precio: EN_VIVO.solista },
          { que: 'Trío en directo', precio: EN_VIVO.trio },
          { que: 'DJ con equipo, 4 horas', precio: rangoDiscoMovil(4) },
        ]}
        fuentes={['menus', 'mago', 'vivo', 'disco']}
      />
      <Cifra n="40" color={C}>Entre cuarenta personas, un mago sale a lo que cuesta un café con tostada por cabeza. Lo que sube la cuenta es el menú: ajusta ahí primero.</Cifra>
      <H2 id="fuera">Un día fuera de la oficina</H2>
      <P>Lo llaman offsite. Sirve para hablar de lo que en la oficina no da tiempo, y falla cuando se llena de reuniones iguales que las de siempre.</P>
      <Lista color={C} filas={[
        { que: 'Mañana', como: 'Un solo tema, de diez a una, con una pizarra y sin portátiles. Que salga una decisión escrita.' },
        { que: 'Comida', como: 'Larga y en mesa grande. Si va a haber algo especial, ponlo aquí.' },
        { que: 'Tarde', como: 'Algo con las manos o al aire libre. Y a las seis, a casa: quien quiera quedarse, se queda.' },
        { que: 'El viaje', como: 'A menos de una hora. Si hay que dormir fuera, avisa con un mes: hay quien tiene niños y quien cuida de alguien.' },
      ]} />
    </GuiaRevista>
  );
}
