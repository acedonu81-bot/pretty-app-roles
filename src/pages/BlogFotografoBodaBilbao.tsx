import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/fotografo-boda-bilbao';
const C = '#0F766E';

export default function BlogFotografoBodaBilbao() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Bilbao" slug="bilbao" publicada="2026-06-03" color={C}
      titulo="Fotógrafo para bodas en Bilbao: precio y guía 2027" h1="Fotógrafo para bodas en Bilbao: precio y qué hacer si llueve"
      metaDesc="Precio medio de un fotógrafo de boda en Vizcaya con su fuente, cómo preparar las fotos por si llueve y qué sitios de Bilbao y la costa funcionan con nubes."
      entradilla="Puede que llueva. La pregunta es si vuestro fotógrafo ya lo sabía o se entera ese día."
      foto={COMMONS.bilbao('El museo Guggenheim de Bilbao junto a la ría', '45% 55%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Bilbao', lat: 43.26, lon: -2.93 }} color="#134E4A" foto={COMMONS.gaztelugatxe('Camino de piedra sobre el mar, cerca de San Juan de Gaztelugatxe', '45% 50%')} hora={17 * 60 + 30}
        titulo="En junio hay luz hasta las diez" intro="Lo que el norte quita en sol lo devuelve en horas. En verano hay tiempo de sobra para esperar a que escampe." escapada="a mirar el mar" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'lluvia', label: 'Si llueve' }, { id: 'sitios', label: 'Ría, monte o mar' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'La pregunta de la lluvia' }], titulo: 'Pregúntale por la lluvia', texto: 'Mira su trabajo y su tarifa, y escríbele. Por la respuesta sabrás mucho.', contenido: <>
        <H2 id="elegir">La pregunta de la lluvia</H2>
        <P>«¿Qué hacemos si llueve?». Si te dice que no va a llover, sigue buscando. Lo que quieres oír es algo así:</P>
        <Lista color={C} filas={[
          { que: 'Un sitio', como: '«Vamos a unos soportales que están a dos calles». Con nombre, y visto antes.' },
          { que: 'Un paraguas', como: '«Llevo dos transparentes». Los negros tapan la luz y salís con cara de entierro.' },
          { que: 'Un hueco', como: '«Os aviso cuando pare y salimos cinco minutos». En Bilbao suele parar.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Enseña tu boda más mojada', texto: 'Con tu tarifa y tu zona, para quien se casa en Bilbao y alrededores.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Pon en la portada una foto con lluvia. Los novios de aquí llevan un año mirando el cielo, y verla los tranquiliza más que cualquier frase.</P>
        <P>Apunta en el contrato qué pasa con las fotos de exterior si cae un diluvio: si se cambian de sitio o si las hacéis otro día, y si eso se cobra.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Bilbao?', a: 'La media de Vizcaya, según boda.es en octubre de 2026, está en el artículo. Queda por debajo de la española. Pregunta siempre si el IVA va incluido.' },
        { q: '¿Qué pasa con las fotos si llueve?', a: 'Se hacen igual. Con paraguas transparentes, bajo unos soportales o junto a una ventana grande. La luz de un día nublado es muy buena para los retratos.' },
        { q: '¿Se pueden hacer fotos de boda en San Juan de Gaztelugatxe?', a: 'Se puede ir, pero hay más de doscientos escalones y en temporada alta hay que reservar la entrada. Con vestido largo, mejor los miradores de antes de bajar.' },
        { q: '¿Se pueden hacer fotos en el Guggenheim?', a: 'Por fuera, en el paseo de la ría, hay parejas a menudo. Dentro es otra historia: hay que hablarlo con el museo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué preguntar a un fotógrafo de boda</A> o mira <A href="/blog/fotografo-boda-zaragoza">qué hacen en Zaragoza con el viento</A>.</>}
    >
      <P>Un cielo gris no estropea nada. Es un foco enorme y suave, y os favorece más que el sol de agosto. <S>Lo que estropea las fotos es no tener un sitio al que ir</S>.</P>
      <H2 id="lluvia">Si llueve</H2>
      <Lista color={C} filas={[
        { que: 'La víspera', como: 'Mirad juntos el tiempo por horas, no por días. Casi siempre hay un rato seco.' },
        { que: 'Al salir', como: 'La foto de grupo, en el pórtico de la iglesia o en las escaleras del ayuntamiento. Cubierta y con todos cerca.' },
        { que: 'Los dos', como: 'Un paraguas transparente, suelo mojado y las luces reflejadas. Hay parejas que querrían que lloviera solo por esta foto.' },
        { que: 'Los zapatos', como: 'Un segundo par en el coche. No sale en ninguna foto y os salva la noche.' },
      ]} />
      <FotoGrande foto={foto('boda-2', 'Una novia tira de la corbata del novio con el mar gris detrás', '50% 35%')} pie="Mar gris, cielo gris. Y no le falta nada." />
      <H2 id="sitios">Ría, monte o mar</H2>
      <P><b>La ría.</b> El titanio del Guggenheim cambia de color con las nubes, y con el suelo mojado se ve dos veces. El Casco Viejo tiene soportales y está al lado.</P>
      <P><b>El monte.</b> En Artxanda se ve todo Bilbao y se sube en funicular. Con niebla no se ve nada, así que preguntad arriba antes de subir.</P>
      <P><b>El mar.</b> Los acantilados de Getxo y Sopela miran al oeste. En junio, si abre, el sol se mete en el agua casi a las diez.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Bilbao</H2>
      <Precio ciudad="Bilbao" provincia="Vizcaya" color={C} extras={[
        { id: 'preboda', como: 'Con fecha abierta: se hace el día que salga bueno.' },
        { id: 'album', como: 'Mirad uno terminado, con la tapa y todo.' },
        { id: 'video', como: 'Un aurresku en la puerta de la iglesia se cuenta mejor así.' },
      ]} />
    </ArticuloFotografo>
  );
}
