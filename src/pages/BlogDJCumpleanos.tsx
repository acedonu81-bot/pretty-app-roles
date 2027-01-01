import { Cake, Headphones } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LosDiecisiete from '@/components/blog-guia/LosDiecisiete';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { presupuestosDjTexto } from '@/data/presupuestosDj';
import { discoMovilTexto, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/dj-para-cumpleanos-precio';
const C = '#6D28D9';

export default function BlogDJCumpleanos() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para cumpleaños: precio 2027 por horas y qué incluye" h1="DJ para un cumpleaños: cuánto cuesta y qué lleva"
      metaDesc="Cuánto cuesta un DJ para un cumpleaños en 2027: precio por horas, solo o con altavoces y luces, qué preguntar y en qué orden va la música de la noche."
      entradilla="El precio por horas, con equipo y sin él. Y antes, un truco para que baile todo el mundo: las edades."
      publicada="2026-05-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Cumpleaños' }]}
      foto={foto('djcum-1', 'Tres amigos con gorros de fiesta ríen junto a una tarta de chocolate con velas y bengalas', '50% 40%')} color={C}
      pieza={<LosDiecisiete articulo={path} />}
      indice={[{ id: 'pieza', label: 'Las edades de tu fiesta' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'equipo', label: 'Qué tiene que traer' }, { id: 'noche', label: 'El orden de la noche' }, { id: 'casa', label: 'En casa o en un local' }]}
      pregunta="¿Cumples tú o pinchas?"
      caminos={[
        { id: 'cumplo', titulo: 'Busco DJ', Icon: Cake, color: C, indice: [{ id: 'pedir', label: 'Qué escribirle' }], contenido: <>
          <H2 id="pedir">Qué escribirle</H2>
          <P>Con cinco datos te puede dar un precio cerrado a la primera: qué día, en qué sitio, de qué hora a qué hora, cuántos sois y si necesitas que lleve los altavoces.</P>
          <P>Añade una frase sobre la gente. «Cuarenta personas, casi todos de cuarenta, y mis padres» le dice más que una lista de canciones.</P>
          <Invitacion color={C} titulo="Pide precio para tu cumpleaños" texto="Escribes una vez y te contestan los DJs que tienen ese día libre." boton="Pedir precio" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#0F766E', indice: [{ id: 'repetir', label: 'Que te repitan' }], contenido: <>
          <H2 id="repetir">Que te repitan</H2>
          <P>En un cumpleaños todos se conocen. Si sale bien, en esa sala están tus tres próximos encargos. Pregunta el nombre de quien cumple, dilo bien por el micro y ten su canción lista para después de la tarta.</P>
          <P>Lleva un altavoz pequeño que puedas subir por una escalera. Muchas fiestas son en un piso o en un bar sin equipo, y ahí no cabe una torre.</P>
          <Invitacion color="#0F766E" titulo="Que te escriban para el próximo" texto="Tu tarifa, tus sesiones y tu ciudad." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para un cumpleaños?', a: `${soloDjTexto(4)}. Con altavoces y luces, ${discoMovilTexto(4)}. ${presupuestosDjTexto}.` },
        { q: '¿Cuántas horas se contrata?', a: 'Cuatro horas cubren una fiesta normal: una de llegada con música suave y tres de baile. Si hay cena, que llegue para los postres y te ahorras dos horas.' },
        { q: '¿El DJ trae los altavoces?', a: 'Unos sí y otros no. Quien solo pincha cobra menos y usa el equipo del local. Pregúntalo en el primer mensaje, porque cambia el precio.' },
        { q: '¿Con cuánta antelación hay que reservarlo?', a: 'Un mes va bien para un sábado normal. En diciembre, junio y las noches de víspera de fiesta, dos o tres. Si te queda una semana, escribe igual: siempre hay alguien con una cancelación.' },
        { q: '¿Se puede poner un DJ en casa?', a: 'Sí, con dos cuidados: avisar a los vecinos y bajar los graves a partir de las once, que es lo que atraviesa la pared. Tu ayuntamiento marca el horario y el ruido permitido.' },
      ]}
      sigue={<>Sigue con <A href="/blog/tipos-de-animacion-para-eventos">qué más animar en una fiesta</A> o mira <A href="/blog/mejores-plataformas-contratar-dj-espana">dónde contratar un DJ</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ para un cumpleaños</H2>
      <PreciosDj grande
        filas={[
          { que: 'Solo el DJ, 2 horas', precio: rangoHoras(2) },
          { que: 'Solo el DJ, 3 horas', precio: rangoHoras(3) },
          { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
          { que: 'Con altavoces y luces, 3 horas', precio: rangoDiscoMovil(3) },
          { que: 'Con altavoces y luces, 4 horas', precio: rangoDiscoMovil(4) },
        ]}
        fuentes={['xpeak', 'disco']}
      />
      <P><S>Lo que han pedido de verdad.</S> {presupuestosDjTexto}.</P>
      <P><S>Si el local ya tiene altavoces, no pagues otros.</S> Mira los DJs de <A href="/contratar-dj/madrid">Madrid</A>, <A href="/contratar-dj/barcelona">Barcelona</A>, <A href="/contratar-dj/valencia">Valencia</A> o <A href="/contratar-dj/sevilla">Sevilla</A> con su tarifa puesta.</P>
      <H2 id="equipo">Qué tiene que traer</H2>
      <Lista color={C} filas={[
        { que: 'Hasta 40 personas', como: 'Dos altavoces y la mesa. En un salón o un bar pequeño no hace falta más.' },
        { que: 'De 40 a 100', como: 'Los mismos dos, más grandes, y un subwoofer si hay pista. Aquí las luces ya se notan.' },
        { que: 'Al aire libre', como: 'Más altavoz del que crees, porque el sonido se va. Y un enchufe que no sea el de la nevera.' },
        { que: 'Un micro', como: 'Para la tarta y para quien quiera decir algo. Inalámbrico, que si no hay tirones.' },
      ]} />
      <P>¿Aún no sabes cuántos vais a ser? Manda una <A href="/invitaciones/cumpleanos">invitación de cumpleaños por WhatsApp</A>. Es gratis: cada uno dice si viene y a ti te sale la lista.</P>
      <FotoGrande foto={foto('djcum-3', 'Una tarta con velas sobre una mesa en el jardín y tres amigos charlando detrás', '50% 60%')} pie="La tarta, cuando la pista está llena. Si la sacas al principio, la fiesta se sienta." />
      <H2 id="noche">El orden de la noche</H2>
      <Lista color={C} filas={[
        { que: 'La llegada', como: 'Una hora de música que deje hablar. Todavía falta gente y nadie quiere ser el primero en bailar.' },
        { que: 'La primera tanda', como: 'Lo que conocen los mayores. Bailan antes que los demás y arrastran.' },
        { que: 'La tarta', como: 'A mitad del baile. Baja la música, luces fuera, y justo después la canción de quien cumple.' },
        { que: 'Tu gente', como: 'La última hora es para lo que os gusta a los de siempre. Ya no hay que convencer a nadie.' },
      ]} />
      <H2 id="casa">En casa o en un local</H2>
      <P>En casa ahorras la sala y pierdes la hora: a medianoche toca bajar. En un local puedes seguir, pero pregunta si te dejan llevar a tu propio DJ y si cobran por ello.</P>
      <P>Si la fiesta es en una terraza o un jardín, ten pensado dónde meter la mesa si llueve. Con diez minutos de margen basta.</P>
    </GuiaRevista>
  );
}
