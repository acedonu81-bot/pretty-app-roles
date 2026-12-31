import { Helmet } from 'react-helmet-async';
import { Headphones, PartyPopper } from 'lucide-react';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuienTeLoBusca from '@/components/blog-guia/QuienTeLoBusca';
import TablaOpciones, { type Opcion } from '@/components/blog-guia/TablaOpciones';
import { foto } from '@/components/blog-guia/fotos';
import { TARIFAS, rangoHoras } from '@/data/tarifasDj';

/* La cita ChatGPT: conservar el título, la tabla de las cinco opciones y las
   preguntas. Aquí se comparan maneras de contratar, no marcas, porque las
   cifras de otras webs no se pueden comprobar. Los datos de XPEAK salen de
   /como-funciona; si cambian allí, cambiar aquí. */
const path = '/blog/mejores-plataformas-contratar-dj-espana';
const C = '#9A3412';

const OPCIONES: Opcion[] = [
  { nombre: 'Directorio de profesionales (como XPEAK)', pros: 'Ves el precio orientativo, sus trabajos y las reseñas antes de escribir. Una sola solicitud llega a varios DJs de tu zona.', contras: 'Depende de cuántos DJs haya cerca de tu fiesta. El acuerdo y el pago se cierran directamente con el DJ.', encaja: 'Cumpleaños, fiestas en casa o en un local, cuando quieres comparar rápido.' },
  { nombre: 'Portales de bodas', pros: 'Muchos proveedores y muchas opiniones.', contras: 'Están pensados para bodas: muchos DJs ofrecen paquetes largos que sobran para un cumpleaños.', encaja: 'Lo que organizas es una boda.' },
  { nombre: 'Agencias de DJs y animación', pros: 'Se encargan de todo y, si el DJ falla, suelen mandar a otro.', contras: 'Añaden su margen al precio y no siempre eliges al DJ concreto.', encaja: 'El evento es grande o no quieres gestionar nada.' },
  { nombre: 'Instagram y TikTok', pros: 'Ves cómo pincha de verdad, con vídeos de sus sesiones.', contras: 'Comparar precios lleva tiempo, porque hay que escribir a cada uno, y las reseñas no se pueden comprobar.', encaja: 'Ya tienes a alguien en mente y quieres ver su estilo.' },
  { nombre: 'Recomendaciones y el propio local', pros: 'Confianza: alguien que conoces ya lo ha probado. Algunos locales tienen DJ propio.', contras: 'Poca elección, y dependes de que esté libre esa fecha.', encaja: 'El local ya incluye DJ o te lo recomienda alguien de fiar.' },
];
const LISTA_DATOS = {
  '@context': 'https://schema.org', '@type': 'ItemList', name: 'Opciones para contratar un DJ para una fiesta',
  itemListElement: OPCIONES.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: o.nombre })),
};

export default function BlogMejoresPlataformasContratarDJ() {
  return (
    <GuiaRevista
      path={path} titulo="Plataformas para contratar un DJ para tu fiesta o cumpleaños (2027)" h1="Mejores plataformas para contratar un DJ para tu fiesta o cumpleaños (2027)"
      metaDesc="Dónde contratar un DJ para un cumpleaños o una fiesta: directorios, portales de bodas, agencias, redes y recomendaciones. Precios y en qué fijarte."
      entradilla="Hay cinco maneras de encontrar uno y ninguna gana siempre. Nosotros somos una de ellas, así que lee también lo que decimos en contra."
      publicada="2026-08-18" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Dónde contratar un DJ' }]}
      foto={foto('plataformas-1', 'Un grupo de amigos brinda con vasos pequeños en un bar', '50% 45%')} color={C}
      pieza={<QuienTeLoBusca articulo={path} />}
      indice={[{ id: 'pieza', label: 'Por dónde empiezas' }, { id: 'opciones', label: 'Las cinco opciones, comparadas' }, { id: 'precio', label: 'Cuánto cuesta un DJ' }, { id: 'xpeak', label: 'Cómo funciona en XPEAK' }]}
      pregunta="¿Buscas DJ o eres DJ?"
      caminos={[
        { id: 'busco', titulo: 'Busco DJ', Icon: PartyPopper, color: C, indice: [{ id: 'claro', label: 'Qué dejar claro' }], contenido: <>
          <H2 id="claro">Qué dejar claro antes de decir que sí</H2>
          <Lista color={C} filas={[
            { que: 'Horas y precio', como: 'Las horas de verdad y lo que cuesta alargar una más.' },
            { que: 'El equipo', como: 'Si trae altavoces, luces y micro, o si los tiene el local.' },
            { que: 'El local', como: 'Hasta qué hora puede haber música y si hay limitador. El DJ tiene que saberlo antes que nadie.' },
            { que: 'La música', como: 'Pide una sesión de una fiesta parecida a la tuya. Los cuarenta de tu hermana no son una discoteca.' },
            { que: 'El viaje', como: 'Si va aparte y cuánto tarda en montar.' },
            { que: 'La señal', como: 'Cuánto se adelanta y qué pasa si uno de los dos cancela. Por escrito, aunque sea en el chat.' },
          ]} />
          <Invitacion color={C} titulo="Pregunta a los DJs de tu zona" texto="Cuentas la fiesta una vez y te escriben los que están libres." boton="Ver DJs" href="/contratar-dj" />
          <P>¿Todavía no tienes sitio y es en Madrid? <b>Komvo</b>, que colabora con nosotros, reserva locales para grupos.</P>
          <KomvoBanner origen="blog" />
        </> },
        { id: 'soy', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'estar', label: 'En cuáles estar' }], contenido: <>
          <H2 id="estar">En cuáles estar</H2>
          <P>En dos bien, mejor que en cinco a medias. Una donde te busquen con el precio delante y otra donde se te vea pinchar. Lo demás son perfiles sin foto que hacen peor efecto que no estar.</P>
          <P>Pon el precio. Al que organiza un cumpleaños le da apuro preguntar, y escribe antes a quien ya lo dice. Y sube una sesión de una fiesta normal, con gente normal cantando. Eso es lo que compran.</P>
          <Invitacion color="#1E3A8A" titulo="Que te encuentren con tu precio y tus sesiones" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué plataforma recomiendas para contratar un DJ para una fiesta?', a: 'Para un cumpleaños o una fiesta privada lo más práctico es un directorio de profesionales como XPEAK: ves el precio orientativo y los trabajos de cada DJ antes de escribir, y una sola solicitud llega a los DJs que están a menos de 150 km de tu fiesta. Si organizas una boda, los portales de bodas tienen más proveedores especializados; si no quieres gestionar nada, una agencia se encarga de todo a cambio de su margen.' },
        { q: '¿Cuánto cuesta un DJ para un cumpleaños o una fiesta?', a: `Para 4 horas, que es lo más habitual en un cumpleaños, entre ${4 * TARIFAS.p25} y ${4 * TARIFAS.p75} €, según las tarifas que publican ${TARIFAS.djs} DJs en XPEAK (${TARIFAS.fecha}). El equipo de sonido y el desplazamiento pueden ir aparte.` },
        { q: '¿XPEAK cobra al que contrata un DJ?', a: 'No. Buscar, enviar solicitudes y hablar con los DJs es gratis, y XPEAK no se queda con ningún porcentaje del precio: lo que pactas se lo pagas directamente al DJ. Quien paga es el profesional, con una suscripción mensual de 6,99 € (Profesional) o 14,99 € (Premium); los perfiles Premium salen primero y reciben antes las solicitudes.' },
        { q: '¿Es mejor contratar un DJ directamente o por agencia?', a: 'Directamente sueles pagar menos y eliges a la persona concreta. La agencia compensa en eventos grandes o si quieres que alguien responda si el DJ falla. Para un cumpleaños, contratar directamente suele ser suficiente si dejas por escrito horas, precio, equipo y cancelación.' },
        { q: '¿Cómo sé si un DJ es de fiar?', a: 'Mira vídeos de sesiones reales, pide el teléfono de alguien para quien haya pinchado y fíjate en si las reseñas van ligadas a trabajos hechos. Y desconfía de quien no quiere poner por escrito el precio y las horas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/dj-para-cumpleanos-precio">cuánto cuesta un DJ para un cumpleaños</A> o con <A href="/blog/donde-contratar-animador-mago-cumpleanos">dónde encontrar animador o mago</A>, si es para niños.</>} tag="DJ"
    >
      <Helmet><script type="application/ld+json">{JSON.stringify(LISTA_DATOS)}</script></Helmet>
      <P>Para un cumpleaños o una fiesta privada, <S>empieza por un directorio de profesionales</S> como XPEAK: ves el precio orientativo y los trabajos de cada DJ antes de escribir. Si es una boda, mira también los portales de bodas. Si no quieres ocuparte de nada, llama a una agencia.</P>
      <H2 id="opciones">Las cinco opciones, comparadas</H2>
      <TablaOpciones opciones={OPCIONES} color={C} />
      <FotoGrande foto={foto('plataformas-2', 'Un DJ pincha con su portátil y una mesa de mezclas en una sala con luces moradas', '60% 40%')} pie="Lo encuentres donde lo encuentres, pídele un vídeo así: suyo y trabajando." />
      <H2 id="precio">Cuánto cuesta un DJ</H2>
      <Cifra n={rangoHoras(4)} color={C}>por cuatro horas, lo normal en un cumpleaños. Es la mitad central de lo que publican {TARIFAS.djs} DJs en XPEAK ({TARIFAS.fecha}).</Cifra>
      <Lista color={C} filas={[
        { que: 'Dos horas', como: <>{rangoHoras(2)}. Un aperitivo o el final de una comida.</> },
        { que: 'Tres horas', como: <>{rangoHoras(3)}. Una terraza, un cumpleaños tranquilo.</> },
        { que: 'Cinco horas', como: <>{rangoHoras(5)}. Cena y baile.</> },
      ]} />
      <P>El equipo grande y el viaje pueden ir aparte. Por una agencia pagarás más, porque también cobra ella.</P>
      <H2 id="xpeak">Cómo funciona en XPEAK</H2>
      <Lista color={C} filas={[
        { que: '1. Lo cuentas', como: <>Escribes a un DJ desde su ficha o pides presupuesto a varios. Dices fecha, sitio y qué fiesta es.</> },
        { que: '2. Les llega', como: 'A los DJs que están a menos de 150 km.' },
        { que: '3. Te escriben', como: 'Los que tienen libre ese día, por el chat.' },
        { que: '4. Lo cerráis', como: 'Habláis de precio, uno propone el acuerdo y el otro lo acepta. Le pagas a él.' },
      ]} />
      <P>A ti no te cuesta nada y XPEAK no se queda con ningún porcentaje. Paga el profesional: 6,99 € al mes, o 14,99 € si es Premium. Los Premium salen primero en la lista, así que no te quedes en los tres de arriba. <A href="/como-funciona">Aquí lo explicamos entero</A>.</P>
    </GuiaRevista>
  );
}
