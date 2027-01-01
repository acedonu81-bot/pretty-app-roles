import { PartyPopper, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import HazMalabares from '@/components/blog-guia/HazMalabares';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { ANIMACION_CALLE } from '@/data/animacionCalle';
import { CUCHUFLETA, eur, MUSICALES } from '@/data/preciosAnimadores';

const path = '/blog/tipos-de-animacion-para-eventos';
const C = '#5B21B6';

export default function BlogTiposAnimacionEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Tipos de animación para eventos: cuál elegir y cuánto cuesta" h1="Tipos de animación para eventos: cuál elegir y cuánto cuesta cada uno"
      metaDesc="Animadores infantiles, zancos, circo, mimos o juegos de empresa: qué hace cada uno, para quién sirve y cuánto cuesta en 2027, con contratos reales."
      entradilla="Mantener tres cosas en el aire y sonreír. Prueba tú primero y luego elegimos."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Animación"
      migas={[{ nombre: 'Animadores', href: '/contratar-animador' }, { nombre: 'Tipos de animación' }]}
      foto={foto('animac-1', 'Cientos de personas en un prado lanzan a la vez mazas, aros y pelotas de malabares al cielo', '50% 60%')} color={C}
      pieza={<HazMalabares articulo={path} />}
      indice={[{ id: 'pieza', label: 'Que no se caiga' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'tipos', label: 'Los tipos' }, { id: 'publico', label: 'Según quién viene' }, { id: 'sitio', label: 'Lo que necesita cada uno' }]}
      pregunta="¿Buscas animación o te dedicas a esto?"
      caminos={[
        { id: 'busco', titulo: 'Busco animación', Icon: PartyPopper, color: C, indice: [{ id: 'pedir', label: 'Qué preguntar' }], contenido: <>
          <H2 id="pedir">Qué preguntar antes de cerrar</H2>
          <Lista color={C} filas={[
            { que: 'Cuánto rato de verdad', como: 'Dos horas de zancos son dos pases de media hora con descanso. Pregunta los minutos en marcha.' },
            { que: 'Cuántas personas vienen', como: 'Con niños, un animador por cada diez o doce. Uno solo con treinta no anima, vigila.' },
            { que: 'Un vídeo de una fiesta entera', como: 'El de los mejores momentos lo tienen todos. Pide uno donde se vea al público.' },
            { que: 'Qué pasa si llueve', como: 'Fuego, zancos y malabares no salen con agua. Que haya un plan de interior y esté escrito.' },
          ]} />
          <Invitacion color={C} titulo="Cuenta qué celebras" texto="Cuántos sois, qué edades y dónde." boton="Ver animadores" href="/directorio/animador" />
        </> },
        { id: 'soy', titulo: 'Soy animador', Icon: Sparkles, color: '#0F766E', indice: [{ id: 'ofrecer', label: 'Cómo ofrecerte' }], contenido: <>
          <H2 id="ofrecer">Cómo ofrecerte</H2>
          <P>Di una cosa, no siete. «Zancos y burbujas para recibir» se entiende en un segundo. «Animación integral de eventos» no dice nada.</P>
          <P>Pon cuánto dura cada pase, qué necesitas en el suelo y cuántos metros de alto. Quien organiza lo agradece más que una rebaja.</P>
          <Invitacion color="#0F766E" titulo="Que te encuentren por lo que haces" texto="Tus vídeos, tu zona y tu tarifa." boton="Crear mi perfil de animador" href="/auth?mode=register&role=animador" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué tipos de animación hay para eventos?', a: 'Las más pedidas son cinco: animadores para niños, zancos y pasacalles, circo, mimos o estatuas, y juegos de grupo para empresas. Cada una pide un espacio y un público distintos.' },
        { q: '¿Cuánto cuesta la animación de un evento?', a: `Para niños, dos horas con un animador cuestan ${eur(MUSICALES.dosHoras[0])} en dos empresas de Madrid, sin IVA. Con dos animadores, entre ${eur(MUSICALES.dosHoras[1])} y ${eur(CUCHUFLETA.horas[2][1])}. Los zancos que contrataron varios ayuntamientos costaron ${ANIMACION_CALLE.zancos}, y un espectáculo de circo, ${ANIMACION_CALLE.circo}, con IVA.` },
        { q: '¿Qué animación va bien en una boda?', a: 'La que no interrumpe. Un mimo o unos zancos mientras llega la gente, magia de cerca en el cóctel. Y si hay niños, un animador para ellos en otra zona durante la cena.' },
        { q: '¿Y en una fiesta de empresa?', a: 'Algo donde nadie tenga que salir solo delante de todos. Juegos por mesas o por equipos de seis, con alguien que lleve el ritmo y sepa parar a tiempo.' },
        { q: '¿Con cuánta antelación se reserva?', a: 'Un mes para un cumpleaños. Dos o tres para una boda de mayo a septiembre. Para Navidad y Reyes, en octubre ya quedan pocos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/animadores-infantiles-comuniones-cumpleanos">los precios de animadores infantiles</A> o con <A href="/blog/como-elegir-mago-para-tu-evento">cómo elegir un mago</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta cada una</H2>
      <PreciosDj grande fuentes={['animadores', 'calle']} filas={[
        { que: 'Un animador para niños, 2 horas', precio: eur(MUSICALES.dosHoras[0]) },
        { que: 'Dos animadores, 2 horas', precio: `${MUSICALES.dosHoras[1]}-${eur(CUCHUFLETA.horas[2][1])}` },
        { que: 'Mago para niños, media hora', precio: eur(CUCHUFLETA.mago30) },
        { que: 'Zancos, una actuación en la calle', precio: ANIMACION_CALLE.zancos },
        { que: 'Espectáculo de circo', precio: ANIMACION_CALLE.circo },
      ]}>
        <P>La horquilla de los zancos depende de cuántos vayan: el contrato más alto era de cuatro. <S>Pide el precio por persona y por pase, y así comparas.</S></P>
      </PreciosDj>
      <H2 id="tipos">Los tipos</H2>
      <Lista color={C} filas={[
        { que: 'Animador infantil', como: 'Juegos, pintacaras, globos y mucha voz. Lleva el grupo de principio a fin para que los mayores coman.' },
        { que: 'Zancos y pasacalles', como: 'Se ven desde lejos y hacen que la gente mire hacia la puerta. Para recibir, para una calle, para una inauguración.' },
        { que: 'Circo', como: 'Malabares, acrobacia, equilibrios. Es un espectáculo: tiene principio, final y necesita que la gente se siente.' },
        { que: 'Mimos y estatuas', como: 'No hablan y no molestan. En un cóctel crean un rincón donde todos se hacen la foto.' },
        { que: 'Juegos de grupo', como: 'Para empresas y familias grandes. Aquí lo que pagas es a quien los dirige, no el material.' },
        { que: 'Burbujas', como: 'Parecen poca cosa y paran a un parque entero. Sin viento y sobre hierba, mejor.' },
      ]} />
      <FotoGrande foto={foto('animac-3', 'Una artista con zancos y sombrero hace pompas gigantes rodeada de niños que miran hacia arriba', '50% 45%')} pie="Zancos y pompas a la vez. Veinte niños quietos mirando hacia arriba." />
      <H2 id="publico">Según quién viene</H2>
      <Lista color={C} filas={[
        { que: 'Menos de 5 años', como: 'Media hora y cerca de sus padres. Música, pompas y nada que dé susto.' },
        { que: 'De 6 a 11', como: 'La edad perfecta para todo. Necesitan moverse: que haya juegos de correr y un rato de sentarse.' },
        { que: 'De 12 a 16', como: 'El payaso, no. Karaoke, baile, un taller de malabares donde aprendan ellos.' },
        { que: 'Adultos', como: 'Nada de sacarlos al centro a la fuerza. Que lo que pasa esté cerca y cada uno decida si entra.' },
      ]} />
      <FotoGrande foto={foto('animac-2', 'Un hombre y una mujer se pasan mazas azules subidos a dos muros, con el cielo detrás', '50% 50%')} pie="Pasarse mazas entre dos pide unos cuatro metros libres por arriba." />
      <H2 id="sitio">Lo que necesita cada uno</H2>
      <Lista color={C} filas={[
        { que: 'Altura', como: 'Los zancos y los malabares no caben en un salón de techo bajo. Mide antes, lámparas incluidas.' },
        { que: 'Suelo', como: 'Liso y seco para zancos. La hierba recién regada es lo peor.' },
        { que: 'Luz y sonido', como: 'Un espectáculo para cien personas necesita micro. Pregunta si lo traen o lo pones tú.' },
        { que: 'Un sitio para cambiarse', como: 'Con llave y espejo. Maquillarse en el coche les quita media hora.' },
      ]} />
    </GuiaRevista>
  );
}
