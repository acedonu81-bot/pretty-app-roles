import { Headphones, PartyPopper } from 'lucide-react';
import CalculadoraBoloNeto from '@/components/CalculadoraBoloNeto';
import GuiaRevista, { A, Cifra, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuatroSegundos from '@/components/blog-guia/CuatroSegundos';
import { foto } from '@/components/blog-guia/fotos';
import { usePrecioReal } from '@/lib/precioReal';

// La URL antigua (con "bolos") redirige con 301 a esta; nadie busca esa palabra (Search Console, 5 nov 2026: 0 impresiones).
const path = '/blog/trabajo-de-dj-en-espana';
const C = '#4C1D95';

export default function BlogConseguirBolosDJ() {
  const precio = usePrecioReal(['dj', 'disco-movil']);
  return (
    <GuiaRevista
      path={path} titulo="Trabajo de DJ en España 2027: cómo encontrarlo" h1="Cómo encontrar trabajo de DJ en España: dónde se contrata de verdad"
      metaDesc="Dónde buscar trabajo de DJ: salas, eventos privados y promotoras. Cómo se contrata en cada sitio, cuánto te queda por trabajo y un plan de 30 días."
      entradilla="A quien programa una sala le llegan mensajes como el tuyo todos los días. Lo lee mientras le ponen el café."
      publicada="2026-06-02" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Para DJs', href: '/blog/cuanto-cobra-un-dj-en-espana' }, { nombre: 'Encontrar trabajo' }]}
      foto={foto('bolos-1', 'Un DJ con auriculares y camiseta de techno, inclinado sobre la mesa de mezclas', '50% 45%')} color={C}
      pieza={<CuatroSegundos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Te lee cuatro segundos' }, { id: 'mercados', label: 'Quién contrata DJs' }, { id: 'miran', label: 'Qué miran de ti' }, { id: 'cobran', label: 'Cuánto te queda' }, { id: 'plan', label: 'Treinta días' }]}
      pregunta="¿Dónde quieres pinchar?"
      caminos={[
        { id: 'fiestas', titulo: 'En fiestas y bodas', Icon: PartyPopper, color: C, indice: [{ id: 'privados', label: 'Entrar en fiestas privadas' }], contenido: <>
          <H2 id="privados">Entrar en fiestas privadas</H2>
          <P>Empieza por aquí. Decide una persona, tiene fecha y está buscando ahora mismo. El camino hasta el primer trabajo pagado es el más corto.</P>
          <Lista color={C} filas={[
            { que: 'Dónde estar', como: 'Donde buscan: Google, Instagram y webs como XPEAK. Y en el móvil de las fincas, los caterings y las que organizan bodas de tu provincia.' },
            { que: 'Qué decir', como: 'Que has leído lo que piden. «Para sesenta personas en un jardín te llevo dos altavoces» gana a cualquier biografía.' },
            { que: 'Cómo cobrar', como: 'Una señal al reservar y el resto ese día. Con un papel, aunque sea el cumpleaños de tu primo.' },
          ]} />
          <Invitacion color={C} titulo="Un enlace con tus sesiones y tu tarifa" texto="Lo encuentra quien busca DJ en tu ciudad, y te llegan las solicitudes de tu zona." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
        { id: 'salas', titulo: 'En salas y festivales', Icon: Headphones, color: '#9D174D', indice: [{ id: 'sala', label: 'Entrar en una sala' }], contenido: <>
          <H2 id="sala">Entrar en una sala</H2>
          <P>Ve. Un martes, a tomar algo, y quédate hasta el final. Quien programa recibe veinte mensajes al día con un enlace. A la persona que ayudó a recoger cables, la recuerda.</P>
          <P>Te van a ofrecer abrir la noche. Di que sí y pincha para abrir: tranquilo, sin quemar los temas buenos del que viene después. Eso es lo que miran, y es lo que casi nadie hace.</P>
          <P>Los festivales vienen luego. Llaman a quien ya trae gente, y no se llega mandando correos.</P>
          <Invitacion color="#9D174D" titulo="Lleva tu enlace preparado" texto="Tus sesiones y tu vídeo en un sitio, para cuando te digan «mándame algo»." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Dónde se busca trabajo de DJ en España?', a: 'En tres sitios. En salas y bares, yendo en persona y con una sesión corta. En fiestas privadas y bodas, siendo fácil de encontrar en Google, Instagram o XPEAK, y conociendo a las fincas y caterings de tu zona. En festivales y promotoras, por recomendación y con público propio.' },
        { q: '¿Necesito experiencia para empezar a trabajar de DJ?', a: 'Para cumpleaños y fiestas pequeñas no hace falta un currículum largo, pero sí algo que enseñar: una sesión de media hora, un vídeo corto con gente y tu tarifa. Las salas miran sobre todo que seas puntual y que no vacíes la pista.' },
        { q: '¿Cuánto tardo en conseguir mi primer trabajo pagado?', a: 'No hay un plazo. Depende de tu ciudad y de lo que tengas preparado. Las fiestas privadas pequeñas suelen contestar antes que las salas.' },
        { q: '¿Tengo que ser autónomo para cobrar como DJ?', a: 'Si cobras de forma habitual, sí: alta en Hacienda y en la Seguridad Social, y factura. Las empresas no contratan sin ella. Lo contamos paso a paso en la guía para darse de alta como DJ.' },
        { q: '¿Cuánto cobra un DJ?', a: 'Depende del evento, las horas, el equipo y la ciudad. En XPEAK cada DJ publica su tarifa, y en este artículo se ve el rango de los que la han puesto. Antes de fijar la tuya, calcula cuánto te queda después de la cuota y los impuestos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/darse-de-alta-como-dj-autonomo">cómo darse de alta como DJ</A> o con <A href="/blog/cuanto-cobra-un-dj-en-espana">cuánto cobra un DJ en España</A>.</>} tag="DJ"
    >
      <P>Te habrán dicho que subas sesiones y seas constante. Vale, pero ¿a quién le escribes mañana por la mañana? Hay <S>tres sitios que contratan DJs, y cada uno busca una cosa distinta</S>. Si te equivocas de puerta, se te van los meses.</P>
      <H2 id="mercados">Quién contrata DJs</H2>
      <Lista color={C} filas={[
        { que: 'Salas y bares', como: 'Decide quien programa, o el dueño. Quiere que no le líes la noche. Te paga el local, un precio cerrado. Se entra abriendo.' },
        { que: 'Fiestas privadas', como: 'Decide quien cumple años, los novios o alguien de la empresa. Quiere fiarse de ti. Señal al reservar y el resto ese día.' },
        { que: 'Festivales', como: 'Decide el promotor. Quiere saber cuánta gente viene por ti. Cobras con factura y con plazo. Es donde se llega, no donde se empieza.' },
      ]} />
      <H2 id="miran">Qué miran de ti</H2>
      <Lista color={C} filas={[
        { que: 'Un vídeo con gente', como: 'Un minuto, y que en los primeros segundos se vea la pista. Tus manos en la mesa solo nos interesan a los DJs.' },
        { que: 'Un enlace', como: 'Fotos, sesión, vídeo y precio juntos. Nadie te va a buscar en cuatro sitios.' },
        { que: 'Un precio', como: 'Si comparan cinco perfiles y el tuyo no lo pone, se quedan con cuatro.' },
        { que: 'Que contestes hoy', como: 'Muchas veces gana el primero que responde claro, aunque no sea el más barato.' },
      ]} />
      <H2 id="cobran">Cuánto te queda</H2>
      {precio
        ? <Cifra n={`${precio.p25}-${precio.p75} €`} color={C}>por hora cobra la mitad de los {precio.n} DJs con tarifa publicada en XPEAK. La ha escrito cada uno en su perfil.</Cifra>
        : <P>Las tarifas que publican los DJs están en <A href="/blog/cuanto-cobra-un-dj-en-espana">cuánto cobra un DJ en España</A>.</P>}
      <P>Eso es lo que cobras. Lo que te queda es otra cosa, y conviene saberlo antes de decir que sí a todo:</P>
      <div className="mb-8"><CalculadoraBoloNeto articlePath={path} /></div>
      <H2 id="plan">Treinta días</H2>
      <P>No te prometo un trabajo en un mes. Sí que vas a saber quién te contesta y quién no.</P>
      <Lista color={C} filas={[
        { que: 'Semana 1', como: 'Prepara el enlace: foto, media hora de sesión, un vídeo de un minuto y tu tarifa. Sin esto no escribas a nadie.' },
        { que: 'Semana 2', como: 'Veinte mensajes a mano. Diez a locales y diez a fincas, caterings y gente que organiza bodas. Una frase sobre ellos y otra sobre ti.' },
        { que: 'Semana 3', como: 'Cumpleaños y comuniones. Di «tengo libre el sábado 14», que se entiende mejor que «disponible para eventos».' },
        { que: 'Semana 4', como: 'Pide una reseña a cada cliente y mira qué mensajes contestaron. Repite ese y tira los demás.' },
      ]} />
    </GuiaRevista>
  );
}
