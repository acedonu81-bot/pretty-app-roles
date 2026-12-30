import { Gem, Guitar } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import MontaElGrupo from '@/components/blog-guia/MontaElGrupo';
import { foto } from '@/components/blog-guia/fotos';
import { EN_VIVO } from '@/data/preciosDjFuentes';

const path = '/blog/como-conseguir-bolos-grupo-musical';
const C = '#B91C1C';

export default function BlogConseguirBolosGrupoMusical() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo conseguir bolos con tu grupo musical en bodas y eventos" h1="Cómo conseguir bolos con tu grupo musical"
      metaDesc="Guía para grupos y músicos que quieren tocar en bodas y eventos en España: repertorio, vídeo de muestra, formatos (ceremonia, cóctel, fiesta) y cómo conseguir contratos."
      entradilla="Sois cinco, ensayáis los martes y habéis tocado en todos los bares de la ciudad. En una boda podríais trabajar tres veces en la misma tarde, y casi ningún grupo lo ofrece."
      publicada="2026-10-26" migas={[{ nombre: 'Grupos musicales', href: '/directorio/grupo-musical' }, { nombre: 'Conseguir bolos' }]}
      foto={foto('grupo-1', 'Un grupo de rock tocando en directo sobre el escenario')} color={C}
      pieza={<MontaElGrupo articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuántos vais?' }, { id: 'formatos', label: 'Un grupo, tres tamaños' }, { id: 'repertorio', label: 'El repertorio que pide una boda' }]}
      pregunta="¿Tocáis o buscáis quien toque?"
      caminos={[
        { id: 'tocamos', titulo: 'Tenemos un grupo', Icon: Guitar, color: C, indice: [{ id: 'video', label: 'El vídeo' }, { id: 'cuentas', label: 'Quién cobra y quién factura' }], contenido: <>
          <H2 id="video">Un vídeo que no parezca un videoclip</H2>
          <P>El videoclip dice que sois buenos. El vídeo de una boda dice que sabéis estar en una. Grabad tres trozos de veinte segundos: uno con la gente comiendo tranquila, otro con alguien llorando en la ceremonia y otro con la pista saltando.</P>
          <P>Que se oiga al público. Y que la cantante salga hablando, aunque sean dos frases: van a contratar a unas personas, no solo a unas canciones.</P>
          <H2 id="cuentas">Quién cobra y quién factura</H2>
          <P>Es la conversación que rompe grupos. Tenedla antes del primer bolo.</P>
          <Lista color={C} filas={[
            { que: 'La factura', como: 'O la hace uno y los demás le facturan a él, o cada uno factura su parte, o vais con una sociedad. Decididlo con alguien que sepa de impuestos, no en la furgoneta.' },
            { que: 'El reparto', como: 'Primero se quitan gasolina, cena y alquiler de equipo. Lo que queda, a partes iguales o como hayáis hablado, pero escrito.' },
            { que: 'El sustituto', como: 'Quién toca si el batería tiene fiebre. Tened un nombre por instrumento y las partituras en una carpeta compartida.' },
            { que: 'El cliente', como: 'Por escrito: a qué hora probáis, cuántos pases, quién pone el equipo, cena para todos y señal.' },
          ]} />
          <Invitacion color={C} titulo="Un perfil, tres formatos" texto="Contad que podéis ir en dúo, en trío o completos. Las solicitudes de vuestra zona os llegan al perfil." boton="Crear el perfil del grupo" href="/auth?mode=register&role=grupo-musical" />
        </> },
        { id: 'busco', titulo: 'Buscamos grupo', Icon: Gem, color: '#7E22CE', indice: [{ id: 'elegir', label: 'Cómo elegirlo' }], contenido: <>
          <H2 id="elegir">Cómo elegir grupo para vuestra boda</H2>
          <Lista color="#7E22CE" filas={[
            { que: 'El momento', como: 'Decidid primero dónde los queréis: ceremonia, cóctel o fiesta. El precio cambia mucho de uno a otro.' },
            { que: 'El sitio', como: 'Preguntad a la finca hasta qué hora deja tocar fuera y si hay límite de volumen.' },
            { que: 'El hueco', como: 'Una banda descansa entre pases. Hablad de quién pone música mientras.' },
          ]} />
          <P>Tenéis los precios y una batería para jugar en <A href="/blog/grupo-musical-para-boda-precio">grupo musical para boda</A>.</P>
          <Invitacion color="#7E22CE" titulo="Escuchad a los que hay cerca" boton="Ver grupos en directo" href="/directorio/grupo-musical" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué tipo de grupo se contrata más para bodas?', a: 'Depende del momento: formatos pequeños para la ceremonia y el cóctel, y bandas más completas para la fiesta. Los grupos que cubren varios momentos son más fáciles de contratar.' },
        { q: '¿Hay que tocar versiones o se puede tocar música propia?', a: 'En bodas y eventos privados se piden sobre todo versiones conocidas. Podéis meter algún tema propio, pero la base debe ser música que los invitados reconozcan.' },
        { q: '¿Cuánto se cobra por tocar en una boda?', a: `Según la guía de Musiqua (septiembre de 2026), un dúo cuesta ${EN_VIVO.duo}, un trío ${EN_VIVO.trio} y una banda ${EN_VIVO.banda}. Es lo que paga el cliente, antes de repartir y de quitar gastos.` },
        { q: '¿Cómo conseguimos los primeros bolos?', a: 'Grabad un vídeo en directo, tocad en eventos de vuestro entorno y cread vuestro perfil donde los organizadores buscan grupos por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-en-vivo-para-bodas">música en vivo para bodas</A> o con <A href="/blog/grupo-musical-para-boda-precio">cuánto cuesta un grupo para una boda</A>.</>} tag="Bodas"
    >
      <P>Un grupo que solo se vende completo compite por un único rato de la boda, el último. Y ahí también está el DJ. <S>Con dos de vosotros podéis tocar en la iglesia, y con tres en el jardín.</S> Es más trabajo el mismo día, con el mismo viaje.</P>
      <H2 id="formatos">Un grupo, tres tamaños</H2>
      <Lista color={C} filas={[
        { que: 'Dos, ceremonia', como: 'Voz y guitarra o teclado. Cuatro canciones: entrada, firmas, un momento y salida. Ensayad la entrada con cronómetro, porque el pasillo dura lo que dura.' },
        { que: 'Tres, cóctel', como: 'Con bajo y sin batería. Hora y media de versiones tranquilas. Si la gente se acerca para hablar, vais altos.' },
        { que: 'Todos, fiesta', como: 'Dos pases de cuarenta y cinco minutos valen más que uno de hora y media. En el descanso, que suene algo.' },
      ]} />
      <Cifra n={EN_VIVO.banda} color={C}>Lo que cuesta una banda para una boda según la guía de <A href={EN_VIVO.url}>Musiqua</A>. Un dúo está en {EN_VIVO.duo} y un trío en {EN_VIVO.trio}.</Cifra>
      <P>Haced la cuenta por persona y por hora de verdad, desde que cargáis hasta que volvéis. A veces el dúo de la ceremonia sale mejor pagado que la banda entera.</P>
      <FotoGrande foto={foto('grupo-2', 'Manos tocando una guitarra acústica')} pie="Una guitarra y una voz: el formato que cabe en cualquier capilla." />
      <H2 id="repertorio">El repertorio que pide una boda</H2>
      <P>Cuarenta canciones que se sepan los padres, los primos y los amigos. La vuestra, la que habéis compuesto, puede ir en el cóctel. En la pista, la gente quiere cantar.</P>
      <P>Preparad la lista por momentos y mandádsela a la pareja con dos preguntas: cuáles tres no pueden faltar y cuál no queréis oír ni en broma. Ofreced aprender una canción nueva para ellos. Cuesta una tarde y es lo que cuentan luego a todo el mundo.</P>
    </GuiaRevista>
  );
}
