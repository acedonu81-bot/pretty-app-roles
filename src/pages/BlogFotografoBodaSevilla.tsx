import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, Cifra, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { ALCAZAR_SEVILLA } from '@/data/preciosFotografo';

const path = '/blog/fotografo-boda-sevilla';
const C = '#B45309';

export default function BlogFotografoBodaSevilla() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Sevilla" slug="sevilla" publicada="2026-06-03" color={C}
      titulo="Fotógrafo para bodas en Sevilla: precio y guía 2027" h1="Fotógrafo para bodas en Sevilla: cuánto cuesta y cómo esquivar el calor"
      metaDesc="Precio medio de un fotógrafo de boda en Sevilla con su fuente, cuánto cobra el Real Alcázar por las fotos y qué hacer con el calor y el sol alto."
      entradilla="En julio, a las seis de la tarde, el maquillaje dura lo que tardas en cruzar la Plaza de España."
      foto={COMMONS.sevillaPlaza('La Plaza de España de Sevilla por la tarde, casi vacía y con sombras largas', '40% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Sevilla', lat: 37.39, lon: -5.99 }} color="#7C2D12" foto={COMMONS.sevillaDia('El edificio central de la Plaza de España de Sevilla', '50% 45%')} mes={6} hora={18 * 60}
        titulo="Espera a que baje" intro="Aquí el sol se pone tarde y pega fuerte hasta el final. Mueve la hora y mira cuándo se puede salir a la calle con traje." escapada="a la plaza" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'calor', label: 'El plan contra el calor' }, { id: 'sitios', label: 'Dónde y con qué permiso' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué dejar hablado' }], titulo: 'Busca quien ya conozca el calor', texto: 'Mira sus bodas y su tarifa y escríbele con la fecha.', contenido: <>
        <H2 id="elegir">Qué dejar hablado</H2>
        <Lista color={C} filas={[
          { que: 'El horario', como: 'A qué hora llega y a qué hora se va. En verano aquí se cena tarde y el baile empieza a las tantas: pregunta cuánto vale cada hora de más.' },
          { que: 'La iglesia', como: 'Hay párrocos que no dejan moverse durante la misa ni usar flash. Que llame él antes de ese día.' },
          { que: 'El flamenco', como: 'Si va a haber coro o una sorpresa, díselo. Lo que no sabe que va a pasar, no lo fotografía.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Tu trabajo, a la vista de quien se casa en Sevilla', texto: 'Reportajes, tarifa y fechas. Te escriben los novios directamente.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Ofrece dos salidas en vez de una: diez minutos a la sombra después de la ceremonia y un cuarto de hora cuando baje el sol. Los novios lo agradecen y tú tienes dos luces.</P>
        <P>Enseña alguna boda de agosto. Quien se casa en agosto en Sevilla lleva meses oyendo que está loco, y busca a alguien que ya haya pasado por eso.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Sevilla?', a: 'En el artículo damos la media de la provincia que publicó boda.es en octubre de 2026. El álbum, el segundo fotógrafo y el vídeo suelen ir aparte.' },
        { q: '¿Cuánto cuesta hacerse fotos de boda en el Real Alcázar?', a: `La ordenanza del Patronato fija ${ALCAZAR_SEVILLA.precio} por hora o fracción para fotografías de bodas. Hay que pedirlo antes y lo pagáis vosotros, aparte del fotógrafo.` },
        { q: '¿A qué hora conviene casarse en verano?', a: 'Lo más tarde que os deje la iglesia o la finca. En julio el sol se pone sobre las diez menos cuarto: una ceremonia a las ocho menos cuarto os deja casi una hora de buena luz al salir.' },
        { q: '¿Hace falta permiso en la Plaza de España?', a: 'Se ven parejas haciéndose fotos cada semana. Si lleváis focos, dron o queréis reservar una zona, preguntad en el Ayuntamiento.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué preguntar a un fotógrafo de boda</A> o con <A href="/blog/fotografo-boda-malaga">las bodas en Málaga</A>.</>}
    >
      <P>De mayo a septiembre, un fotógrafo en Sevilla no busca la luz. <S>Busca la sombra</S>. El que no lo tiene claro os pone a posar al sol, y en las fotos salís los dos con los ojos cerrados.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Sevilla</H2>
      <Precio ciudad="Sevilla" provincia="Sevilla" color={C} extras={[
        { id: 'segundo', como: 'Con muchos invitados se nota: uno está con vosotros y el otro con la gente.' },
        { id: 'video', como: 'Si hay coro rociero o palmas, una foto no suena.' },
        { id: 'album', como: 'Algunos lo incluyen. Que te lo pongan por escrito.' },
      ]} />
      <H2 id="calor">El plan contra el calor</H2>
      <Lista color={C} filas={[
        { que: 'Antes', como: 'Las fotos de los preparativos, junto a una ventana que dé al norte y con el aire puesto. La chaqueta, lo último.' },
        { que: 'Al salir', como: 'El arroz y las fotos de familia en la acera de sombra. Diez minutos, con la lista de grupos hecha.' },
        { que: 'Al caer el sol', como: 'Vosotros dos solos, un cuarto de hora. Los invitados están en el cóctel y no se van a enterar.' },
        { que: 'En el bolsillo', como: 'Pañuelos de papel, un abanico y agua. Parece una tontería hasta que ves las fotos.' },
      ]} />
      <FotoGrande foto={COMMONS.sevillaRio('El Guadalquivir y el puente de Triana justo después de ponerse el sol')} pie="El río, con el sol ya puesto. Quedan unos minutos de luz rosa y se está mucho mejor." />
      <H2 id="sitios">Dónde y con qué permiso</H2>
      <Cifra n={ALCAZAR_SEVILLA.precio} color={C}>por hora o fracción cobra el Real Alcázar por las fotografías de bodas. Está en <A href={ALCAZAR_SEVILLA.url}>su ordenanza de 2025</A>. Pide confirmación del precio de tu año al reservar.</Cifra>
      <P>La Plaza de España os la conocéis: a última hora las galerías dan sombra y la fachada coge color. El río, desde la orilla de Triana, funciona cuando ya no hay sol. Y el barrio de Santa Cruz tiene sombra a casi cualquier hora, porque las calles se hicieron estrechas para eso.</P>
      <P>Si os casáis en una hacienda de fuera, quedaos allí. Un olivar a las nueve de la noche os da mejores fotos que una hora de atasco.</P>
    </ArticuloFotografo>
  );
}
