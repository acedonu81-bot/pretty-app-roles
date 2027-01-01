import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SinSalirDelLadrillo from '@/components/blog-guia/SinSalirDelLadrillo';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { rangoDiscoMovil, DISCO_MOVIL } from '@/data/preciosDjFuentes';
import { TARIFAS_MADRID } from '@/data/tarifasDj';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=3195&k=mad';
const CHOTIS = 'https://es.wikipedia.org/wiki/Chotis';
const PRECIOS = [
  { que: 'Solo el DJ, 4 horas', precio: `${4 * TARIFAS_MADRID.p25}-${4 * TARIFAS_MADRID.p75} €` },
  { que: 'Solo el DJ, 6 horas', precio: `${6 * TARIFAS_MADRID.p25}-${6 * TARIFAS_MADRID.p75} €` },
  { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
];
const RESPUESTA = `Solo el DJ, para 6 horas de fiesta, sale entre ${6 * TARIFAS_MADRID.p25} y ${6 * TARIFAS_MADRID.p75} €, según la tarifa que publican ${TARIFAS_MADRID.djs} DJs de Madrid en XPEAK. Con su equipo, una disco móvil sale por ${rangoDiscoMovil(6)} las 6 horas, según las ${DISCO_MOVIL.n} de toda España que publican precio. La ceremonia, el cóctel y el viaje pueden ir aparte.`;

const path = '/blog/dj-bodas-madrid';
const C = '#7F1D1D';

export default function BlogDJBodaMadrid() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Madrid: precio 2027 por horas y zonas" h1="DJ para bodas en Madrid: cuánto cuesta y qué cambia según la zona"
      metaDesc="Cuánto cuesta un DJ para una boda en Madrid en 2027 con tarifas de DJs de aquí, qué cambia entre la sierra, el sur y la capital, y qué preguntar antes."
      entradilla="Para un chotis basta un ladrillo. Para vuestra boda, algo más de pista y un DJ que sepa cuándo ponerlo."
      publicada="2026-05-28" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Madrid' }]}
      foto={fotoCiudad('madrid')!} color={C}
      pieza={<SinSalirDelLadrillo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Baila en un ladrillo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sitio', label: 'Sierra, sur o capital' }, { id: 'chotis', label: 'Poner un chotis' }, { id: 'hora', label: 'La hora de cierre' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cuánto tarda en llegar', como: 'Un sábado por la tarde, salir de Madrid hacia la sierra lleva lo suyo. Que llegue con dos horas de margen, no con una.' },
            { que: 'Qué hace si cierran a la una', como: 'Que te enseñe cómo reparte la noche: qué quita, qué adelanta y cuál es la última canción.' },
            { que: 'Si conoce la finca', como: 'Muchas tienen limitador. Si ya ha trabajado allí, sabe a qué volumen salta.' },
            { que: 'Qué pone a los abuelos', como: 'Un pasodoble, un chotis o una rumba. Si no tiene ninguno, pregúntale qué piensa hacer con ellos.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Madrid" href="/contratar-dj/madrid" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E40AF', indice: [{ id: 'ruta', label: 'La furgoneta y la M-30' }], contenido: <>
          <H2 id="ruta">La furgoneta y la M-30</H2>
          <P>En la capital lo difícil es aparcar para descargar. Pide al hotel la puerta de servicio, el ancho del montacargas y el teléfono de quien abre.</P>
          <P>Mira también las normas de circulación por el centro antes de dar el sí. Una multa se come la mitad de lo que has cobrado por el cóctel.</P>
          <Invitacion color="#1E40AF" titulo="Que te escriban las parejas de Madrid" texto="Tu tarifa, tus sesiones y hasta qué pueblo vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Madrid?', a: RESPUESTA },
        { q: '¿Con cuánta antelación se reserva un DJ en Madrid?', a: 'Para un sábado de junio o septiembre, en cuanto tengáis la finca. Entre semana o en invierno hay más margen.' },
        { q: '¿El DJ cobra el viaje a la sierra?', a: 'Unos sí y otros no. Dad el nombre de la finca al pedir precio y que el total lo lleve ya dentro.' },
        { q: '¿Se puede bailar en una azotea de Madrid?', a: 'A veces con música baja y hasta una hora temprana. Preguntad al local qué le permite su licencia y dejad el baile fuerte para un salón interior.' },
        { q: '¿Cómo se baila un chotis?', a: 'Él gira sobre las puntas con los pies juntos y ella baila alrededor. Después, unos pasos adelante y otros atrás. Con dos parejas mayores que sepan, el resto se anima.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-burgos">cómo se hace en Burgos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Madrid</H2>
      <PreciosDj grande filas={PRECIOS} fuentes={['madrid', 'disco']}>
        <P>Las dos primeras filas son tarifas de DJs de Madrid. <S>La diferencia grande está en si trae él los altavoces o los pone la finca.</S></P>
      </PreciosDj>
      <H2 id="sitio">Sierra, sur o capital</H2>
      <Lista color={C} filas={[
        { que: 'El Escorial y Guadarrama', como: 'Jardines preciosos y noches frescas hasta en julio. Tened el baile preparado bajo techo.' },
        { que: 'Aranjuez y Chinchón', como: 'Calor de verdad en verano. La ceremonia, tarde; la pista, a la sombra hasta que caiga el sol.' },
        { que: 'Alcalá y el Henares', como: 'Fincas grandes cerca de la autovía y también cerca de casas. Preguntad por el límite de ruido.' },
        { que: 'Madrid capital', como: 'Hoteles y palacetes con hora fija y montacargas pequeño. El equipo, cuanto más compacto, mejor.' },
      ]} />
      <H2 id="chotis">Poner un chotis</H2>
      <P>El dicho es que <A href={CHOTIS}>no hace falta más que un ladrillo</A> para bailarlo. Funciona al final del aperitivo o justo después del primer baile, cuando los mayores todavía tienen los zapatos puestos.</P>
      <FotoGrande foto={foto('djmad-2', 'Una pareja vestida de chulapos baila agarrada en la plaza de la Villa de Madrid', '50% 35%')} pie="Chulapos en la plaza de la Villa, San Isidro de 2026. Él apenas mueve los pies del sitio." />
      <P>Uno y no más. Dura unos tres minutos y detrás tiene que entrar algo que conozcan todos, para que la pista que acaban de llenar los abuelos no se vacíe.</P>
      <H2 id="hora">La hora de cierre</H2>
      <P>Cada finca tiene la suya y muchas no perdonan ni diez minutos. Si cierran a las dos y la cena acaba a las doce y media, quedan hora y media de baile.</P>
      <Lista color={C} filas={[
        { que: 'Adelantad la ceremonia', como: 'Media hora antes por la tarde es media hora más de fiesta. Es lo más barato que se puede comprar.' },
        { que: 'Acortad los discursos', como: 'Dos, y de tres minutos. El tercero siempre lo pide quien no se había preparado nada.' },
        { que: 'Escribid la última canción', como: 'Que el DJ sepa cuál es y a qué minuto entra. Nada de terminar a media estrofa.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>En julio la máxima media es de 32,1 grados y en enero de 9,8, según <A href={CLIMA}>AEMET</A>, en el Retiro. Julio y agosto son los meses más secos, con menos de 2 días de lluvia cada uno.</P>
      <P>Mayo engaña: es agradable, con 22,2 grados, y llueve 7 días de media. San Isidro cae el 15, así que ese fin de semana la ciudad está de fiesta y las habitaciones suben.</P>
    </GuiaRevista>
  );
}
