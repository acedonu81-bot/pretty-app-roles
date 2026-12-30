import { Gem, Scissors } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaMananaDeLaBoda from '@/components/blog-guia/LaMananaDeLaBoda';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-peluquera-a-domicilio-en-bodas';
const C = '#7E3F6B';
const INDEED = 'https://es.indeed.com/career/peluquero/salaries';

export default function BlogTrabajarPeluqueraDomicilio() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de peluquera a domicilio en bodas y eventos" h1="Cómo trabajar de peluquera a domicilio en bodas y eventos"
      metaDesc="Guía para peluqueras y peluqueros que quieren trabajar a domicilio en bodas y eventos en España: sueldo de referencia según Indeed, qué material llevar y cómo conseguir novias."
      entradilla="En el salón, si te retrasas, la siguiente espera leyendo una revista. En casa de una novia hay un fotógrafo, una madre, un perro y una iglesia que no espera. El peinado te sale solo. La mañana hay que montarla."
      publicada="2026-10-26" migas={[{ nombre: 'Peluquería', href: '/directorio/peluqueria' }, { nombre: 'A domicilio' }]}
      foto={foto('peluqueria-1', 'Peluquera secando el pelo con un cepillo redondo')} color={C}
      pieza={<LaMananaDeLaBoda articulo={path} />}
      indice={[{ id: 'pieza', label: '¿A qué hora empiezas?' }, { id: 'prueba', label: 'La prueba vale más que el peinado' }, { id: 'maletin', label: 'El maletín' }, { id: 'cobrar', label: 'Cuánto cobrar' }]}
      pregunta="¿Peinas o te casas?"
      caminos={[
        { id: 'peino', titulo: 'Soy peluquera', Icon: Scissors, color: C, indice: [{ id: 'novias', label: 'De dónde salen las novias' }, { id: 'acuerdo', label: 'El acuerdo por escrito' }], contenido: <>
          <H2 id="novias">De dónde salen las novias</H2>
          <P>De otras bodas. La madrina a la que peinaste tiene una hija, y la amiga que te vio trabajar se casa en primavera. Por eso conviene dejar algo en la mesa: una tarjeta con tu nombre al lado de las horquillas.</P>
          <Lista color={C} filas={[
            { que: 'Maquilladoras', como: 'Compartís la misma mañana y la misma silla. Buscad una con la que os entendáis y ofreced el servicio juntas.' },
            { que: 'Tiendas de novia', como: 'Quien acaba de elegir vestido pregunta por el pelo ese mismo día.' },
            { que: 'Fotógrafos', como: 'Pídeles la foto del peinado por detrás. Es la que nunca haces tú y la que más se guarda.' },
          ]} />
          <H2 id="acuerdo">El acuerdo por escrito</H2>
          <P>Fecha, dirección, cuántas personas y a qué hora está lista la última. Señal para guardar el día. Qué pasa si a mitad de mañana aparecen dos primas más, que aparecen siempre: ponles precio y límite de hora.</P>
          <Invitacion color={C} titulo="Enseña recogidos hechos por ti" texto="Tus fotos, tu zona y si vas sola o con compañera." boton="Crear mi perfil de peluquera" href="/auth?mode=register&role=peluqueria" />
        </> },
        { id: 'busco', titulo: 'Busco peluquera', Icon: Gem, color: '#0E7490', indice: [{ id: 'novia', label: 'Para que salga bien' }], contenido: <>
          <H2 id="novia">Para que la mañana salga bien</H2>
          <Lista color="#0E7490" filas={[
            { que: 'La silla', como: 'Junto a una ventana, sin brazos y a una altura que no le rompa la espalda. Y una mesa vacía.' },
            { que: 'El pelo', como: 'Lavado la víspera y seco, salvo que ella te diga otra cosa.' },
            { que: 'La ropa', como: 'Camisa de botones. Nada que salga por la cabeza después.' },
            { que: 'La lista', como: 'Quién se peina, decidido antes. Ese día no se añade nadie.' },
          ]} />
          <P>Los precios están en <A href="/blog/peluqueria-domicilio-eventos-precio">peluquería a domicilio para eventos</A>.</P>
          <Invitacion color="#0E7490" titulo="Mira peinados de verdad" boton="Ver peluqueras" href="/directorio/peluqueria" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto gana una peluquera en España?', a: 'Según Indeed, el sueldo medio de un peluquero/a contratado en España es de 2.471 € al mes (octubre de 2026). Los servicios a domicilio para bodas se cobran aparte y cada profesional pone su precio.' },
        { q: '¿Qué necesito para ir a domicilio?', a: 'Un maletín completo con herramientas y productos, un alargador, medio de transporte y una buena organización de horarios si haces varios servicios la misma mañana.' },
        { q: '¿Cuánto se tarda en peinar a una novia?', a: 'Cuenta alrededor de hora y media, con el velo puesto, y unos cuarenta minutos por cada invitada. Son tiempos de partida: cronométrate en la prueba y usa los tuyos.' },
        { q: '¿Cómo consigo novias como peluquera a domicilio?', a: 'Haz fotos de tus peinados, colabora con maquilladoras y fotógrafos y crea tu perfil donde los organizadores buscan peluqueras por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquilladora-conseguir-clientes">cómo conseguir clientes como maquilladora</A> o con <A href="/blog/peluqueria-domicilio-eventos-precio">cuánto cuesta la peluquería a domicilio</A>.</>} tag="Bodas"
    >
      <P>Quien te contrata para una boda paga por una cosa que en el salón no se ve: <S>que tú seas la única persona tranquila de la casa</S>.</P>
      <H2 id="prueba">La prueba vale más que el peinado</H2>
      <P>Hazla uno o dos meses antes, a la misma hora de la boda y con el escote parecido al del vestido. Mira cómo aguanta el pelo después de tres horas, no recién hecho. Pídele que mande una foto por la noche.</P>
      <P>Apunta todo: qué productos, cuántas horquillas, cuánto tardaste. Ese papel es lo que te deja trabajar sin nervios el día de verdad. Y cóbrala: es media tarde de trabajo.</P>
      <FotoGrande foto={foto('peluqueria-4', 'Recogido bajo despeinado visto por detrás')} pie="La foto por detrás y con luz de ventana es la que te trae la siguiente novia." />
      <H2 id="maletin">El maletín</H2>
      <Lista color={C} filas={[
        { que: 'Lo de siempre', como: 'Secador, plancha, tenacilla, cepillos, peines y el doble de horquillas de las que crees.' },
        { que: 'Lo que falta en las casas', como: 'Alargador de cinco metros, ladrón, espejo de pie plegable y una luz pequeña.' },
        { que: 'Lo que salva', como: 'Un segundo secador, champú en seco, hilo del color del pelo para sujetar un velo rebelde y una camisa limpia para ti.' },
        { que: 'Lo que cuida', como: 'Una sábana para el suelo. La madre de la novia te recordará por eso.' },
      ]} />
      <FotoGrande foto={foto('peluqueria-2', 'Herramientas de peluquería sobre fondo rosa')} pie="Coloca todo siempre en el mismo orden. A las siete de la mañana trabaja la mano, no la cabeza." />
      <H2 id="cobrar">Cuánto cobrar</H2>
      <Cifra n="2.471 €" color={C}>Sueldo medio al mes de una peluquera contratada en España según <A href={INDEED}>Indeed</A>, con 1.400 salarios publicados (octubre de 2026).</Cifra>
      <P>Esa cifra es de salón. Úsala como suelo: divide entre las horas que trabajas al mes y sabrás cuánto vale tu hora sentada. A una boda súmale el madrugón, el viaje, la prueba, los productos y el sábado, que no vas a poder vender a nadie más.</P>
    </GuiaRevista>
  );
}
