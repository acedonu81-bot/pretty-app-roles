import { Church, Disc3 } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaHucha from '@/components/blog-guia/LaHucha';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { COMUNION, discoMovilTexto, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { euros, rangoHoras } from '@/data/tarifasDj';

const path = '/blog/cuanto-cuesta-una-comunion-en-espana';
const C = '#1E3A8A';
/** Solo la comida, con el cubierto medio de la Asociación Española de Consumidores. */
const COMIDA = [30, 50, 80].map(n => ({ que: `Comida para ${n} personas, a ${COMUNION.cubierto}`, precio: `${euros(n * parseInt(COMUNION.cubierto))} €` }));

export default function BlogComunionCosto() {
  return (
    <GuiaRevista
      path={path} titulo="Cuánto cuesta una comunión en España 2027" h1="¿Cuánto cuesta una comunión en España? Presupuesto completo 2027"
      metaDesc={`Una comunión cuesta de media ${COMUNION.media} en 2026. Cuánto sale la comida según los invitados, el DJ, la animación y el mago, con la fuente de cada precio.`}
      entradilla="La cifra asusta entera. Por partes se entiende, y se ve enseguida dónde se va. Coge la hucha y gasta."
      publicada="2026-05-23" migas={[{ nombre: 'Comuniones', href: '/blog/comuniones-guia-completa' }, { nombre: 'Cuánto cuesta' }]}
      foto={foto('comunion-1', 'Dos niños vestidos de fiesta caminan de la mano, de espaldas', '50% 60%')} color={C}
      pieza={<LaHucha articulo={path} />}
      indice={[{ id: 'pieza', label: 'Rompe la hucha' }, { id: 'precio', label: 'Cuánto cuesta cada cosa' }, { id: 'lista', label: 'La lista manda' }, { id: 'ahorrar', label: 'Dónde se ahorra' }]}
      pregunta="¿La organizas o trabajas en ellas?"
      caminos={[
        { id: 'familia', titulo: 'Organizo una comunión', Icon: Church, color: C, indice: [{ id: 'orden', label: 'En qué orden pagar' }], contenido: <>
          <H2 id="orden">En qué orden se reserva</H2>
          <P>Casi todas caen en los mismos fines de semana de mayo. Quien llama en marzo elige entre lo que queda. Este orden evita sustos:</P>
          <Lista color={C} filas={[
            { que: '1. La fecha', como: 'Te la da la parroquia o el ayuntamiento. Sin ella, nadie te puede decir si está libre.' },
            { que: '2. El sitio', como: 'Lo primero que se llena. Pregunta si tiene una zona donde los niños puedan correr sin cruzar la calle.' },
            { que: '3. Quien los entretiene', como: 'DJ, mago o animación. Con veinte niños, vale más que cualquier centro de mesa.' },
            { que: '4. Las fotos', como: 'Si las haces otro día, eliges luz y no pierdes una hora de comida.' },
            { que: '5. Lo pequeño', como: 'Recordatorios, tarta, flores. Aquí es donde se recorta si la hucha tiembla.' },
          ]} />
          <Invitacion color={C} titulo="Busca quien los haga bailar" texto="Mira perfiles y precios y escríbeles con tu fecha." boton="Organizar la comunión" href="/organizar-eventos" />
        </> },
        { id: 'oficio', titulo: 'Trabajo en comuniones', Icon: Disc3, color: '#9A3412', indice: [{ id: 'mayo', label: 'Llenar mayo' }], contenido: <>
          <H2 id="mayo">Llenar mayo sin quemarte</H2>
          <P>Una comunión es una fiesta con dos públicos que no quieren lo mismo: los niños, de una a cinco, y los padres, cuando los niños ya no pueden más. Quien enseña que sabe llevar los dos trabaja más que quien enseña un equipo enorme.</P>
          <P>Di en tu perfil a qué hora montas, hasta cuándo te quedas y si haces juegos. Son las tres preguntas que te van a hacer siempre. Tienes más en <A href="/blog/disco-movil-para-comuniones">disco móvil para comuniones</A>.</P>
          <Invitacion color="#9A3412" titulo="Enseña una comunión tuya" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una comunión de media en España?', a: `De media, ${COMUNION.media} en 2026, según la Asociación Española de Consumidores. La comida es lo que más pesa: el cubierto sale por ${COMUNION.cubierto} de media.` },
        { q: '¿Cuántos invitados es lo habitual en una comunión?', a: 'No hay un número oficial. Haz la lista en dos partes, familia cercana y el resto, y calcula el cubierto con cada una. Verás enseguida cuánto te cuesta la segunda.' },
        { q: '¿Se puede ahorrar en el DJ de la comunión?', a: `Sí. Pregunta al restaurante si ya tiene altavoces: así contratas solo al DJ. Si no hay, ${discoMovilTexto(4)}, con el equipo puesto.` },
        { q: '¿El fotógrafo de la comunión también hace vídeo?', a: 'Algunos sí. Si quieres las dos cosas, pide un solo presupuesto y compáralo con el de contratarlas por separado.' },
      ]}
      sigue={<>Sigue con <A href="/blog/comuniones-guia-completa">la guía completa de comuniones</A>, con <A href="/blog/catering-comuniones-precio-persona">el catering por persona</A> o con <A href="/blog/animadores-infantiles-comuniones-cumpleanos">los animadores infantiles</A>.</>} tag="Eventos"
    >
      <Cifra n={COMUNION.media} color={C}>de media en 2026, según la Asociación Española de Consumidores. Más de la mitad se puede ir en la comida, así que lo decide casi todo el número de sillas.</Cifra>
      <P>La media no es una meta. <S>Con treinta personas y un sitio sencillo se hace una comunión preciosa por bastante menos</S>, y nadie de ocho años ha contado nunca los centros de mesa.</P>
      <H2 id="precio">Cuánto cuesta cada cosa</H2>
      <PreciosDj
        filas={[
          { que: 'Comunión completa, gasto medio', precio: COMUNION.media },
          ...COMIDA,
          { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
          { que: 'Disco móvil, el DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
          { que: 'Animación infantil', precio: COMUNION.animacion },
          { que: 'Mago', precio: COMUNION.mago },
          { que: 'Mesa dulce', precio: COMUNION.mesaDulce },
        ]}
        fuentes={['comunion', 'xpeak', 'disco']}
      >
        El cubierto va de {COMUNION.cubiertoRango} según el sitio y el menú. Para fotógrafo, traje y recordatorios no tenemos una fuente fiable: pide dos o tres presupuestos con el mismo encargo.
      </PreciosDj>
      <FotoGrande foto={foto('comunion-2', 'Una mesa de dulces al aire libre con macarons y una tarta', '50% 60%')} pie="La mesa dulce dura diez minutos. Sácala después de comer, no antes." />
      <H2 id="lista">La lista manda</H2>
      <P>Diez sillas más, al cubierto medio, son {euros(10 * parseInt(COMUNION.cubierto))} €. Es más de lo que cuestan juntos el mago y la animación. Antes de mirar flores, haz dos listas: los que el niño echaría de menos y los demás. La segunda es la que tienes que pensar.</P>
      <H2 id="ahorrar">Dónde se ahorra sin que se note</H2>
      <Lista color={C} filas={[
        { que: 'El día', como: 'Los domingos de mayo celebra todo el mundo. Un sábado, o una fecha en junio, te da más sitios y más margen para negociar.' },
        { que: 'Un solo encargo', como: 'Pregunta al DJ si anima a los niños, y al fotógrafo si hace vídeo. Dos trabajos de una vez dan pie a pedir mejor precio.' },
        { que: 'El menú de niños', como: 'Comen menos y quieren otra cosa. No pagues por ellos un cubierto de adulto.' },
        { que: 'Los altavoces', como: 'Si el restaurante tiene, contratas solo al DJ.' },
      ]} />
    </GuiaRevista>
  );
}
