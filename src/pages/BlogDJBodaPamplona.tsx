import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CabeElGigante from '@/components/blog-guia/CabeElGigante';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=9263D&k=nav';
const AYTO = 'https://www.pamplona.es/en/node/48883';
const COMPARSA = 'https://es.wikipedia.org/wiki/Comparsa_de_gigantes_y_cabezudos_de_Pamplona';

const path = '/blog/dj-bodas-pamplona';
const C = '#991B1B';

export default function BlogDJBodaPamplona() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Pamplona: precio 2027 y altura del salón" h1="DJ para bodas en Pamplona: cuánto cuesta y qué cabe en el salón"
      metaDesc="Cuánto cuesta un DJ para una boda en Pamplona en 2027, qué altura de techo piden las luces y qué cambia entre la ciudad, la Ultzama y la Ribera."
      entradilla="Se miden las mesas, la pista y el pasillo. El techo no lo mira nadie hasta que llega el gigante."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Pamplona' }]}
      foto={fotoCiudad('pamplona')!} color={C}
      pieza={<CabeElGigante articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cabe el gigante?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'medir', label: 'Medir el salón' }, { id: 'gigantes', label: 'Gigantes en la boda' }, { id: 'sitio', label: 'Ciudad, valle o Ribera' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cuánto mide su torre', como: 'La altura de las luces montadas, en metros. Con eso y el techo del salón se acaba la duda.' },
            { que: 'Qué hace si no cabe', como: 'Focos en el suelo apuntando a la pared. Quedan muy bien y no cuelga nada.' },
            { que: 'Por dónde entra', como: 'Puerta, pasillo y ascensor. Lo más ancho que lleva es la caja de los altavoces.' },
            { que: 'Qué pone de aquí', como: 'Alguna jota y algo de verbena. Que no os convierta la boda en el seis de julio, salvo que queráis.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#14532D', indice: [{ id: 'metro', label: 'Llevar un metro' }], contenido: <>
          <H2 id="metro">Llevar un metro</H2>
          <P>Pide tres medidas por teléfono: techo, puerta y distancia al enchufe. Si no las saben, que te manden un vídeo andando desde la calle hasta la pista.</P>
          <P>Las vigas bajan más que el techo y las lámparas más que las vigas. Cuenta siempre desde lo más bajo.</P>
          <Invitacion color="#14532D" titulo="Que te escriban las parejas de Pamplona" texto="Tu tarifa, tus sesiones y lo que ocupa tu montaje." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Pamplona?', a: respuestaPrecioBoda('pamplona') },
        { q: '¿Qué altura de techo hace falta para las luces?', a: 'Una torre suele quedarse en unos tres metros. Con techos de 2,60 se ponen los focos en el suelo. Pedid la medida exacta al DJ.' },
        { q: '¿Cuánto miden los gigantes de Pamplona?', a: 'Unos 3,70 metros según el Ayuntamiento, con 59 a 64 kilos de peso. Cuando los baila el porteador suben un poco más.' },
        { q: '¿Se puede llevar gigantes a una boda?', a: 'Los de la comparsa de la ciudad salen cuando toca. Hay grupos de pueblos y barrios con los suyos que hacen salidas: escribidles con meses y decid la altura de la puerta.' },
        { q: '¿Es buena idea casarse en San Fermín?', a: 'Del 6 al 14 de julio la ciudad está llena y los hoteles por las nubes. Mejor mayo, junio o septiembre.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-logrono">cómo se hace en Logroño</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Pamplona</H2>
      <PreciosBodaCiudad ciudad="pamplona" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Pamplona con el precio publicado. <S>Manda con el mensaje la altura del techo y el DJ sabrá qué luces llevar.</S></P>
      </PreciosBodaCiudad>
      <H2 id="medir">Medir el salón</H2>
      <P>Cinco minutos con un metro el día que vais a ver el sitio. Se apunta y se lo mandáis a todos.</P>
      <Lista color={C} filas={[
        { que: 'El techo', como: 'Desde el suelo hasta lo más bajo que cuelgue: viga, lámpara o aire acondicionado.' },
        { que: 'La puerta', como: 'Ancho y alto. Por ahí pasan los altavoces, la tarta y, con suerte, un rey.' },
        { que: 'La pista', como: 'Seis por seis metros para unas cien personas bailando por turnos. Nunca bailan todas a la vez.' },
        { que: 'El enchufe', como: 'Cuál está más cerca y qué más hay en esa línea. Las neveras de la barra, aparte.' },
      ]} />
      <H2 id="gigantes">Gigantes en la boda</H2>
      <P>Los de Pamplona son ocho, cuatro parejas de reyes. Miden <A href={AYTO}>en torno a 3,70 metros y pesan entre 59 y 64 kilos</A>, y con el porteador debajo <A href={COMPARSA}>llegan a 3,80</A>.</P>
      <FotoGrande foto={foto('djpam-2', 'Los gigantes de Pamplona bailan en la plaza del Ayuntamiento rodeados de gente', '50% 50%')} pie="Los gigantes en la plaza del Ayuntamiento. En la calle no hay techo, y por eso giran tranquilos." />
      <P>Si consigues que vayan unos, que bailen fuera, al salir de la ceremonia. Con gaita y tamboril de verdad. El DJ descansa un rato y nadie lo echa de menos.</P>
      <H2 id="sitio">Ciudad, valle o Ribera</H2>
      <Lista color={C} filas={[
        { que: 'Pamplona', como: 'Palacios y hoteles con escaleras. Preguntad por el montacargas y por la hora de descarga en el casco viejo.' },
        { que: 'La Ultzama y el norte', como: 'Caseríos con vigas de madera: bonitas y bajas. Aquí el metro hace más falta que en ningún sitio.' },
        { que: 'La Ribera', como: 'Bodegas y naves altas cerca de Tudela. Caben las luces, las torres y los gigantes de dos en dos.' },
        { que: 'Roncesvalles y el Pirineo', como: 'Bodas pequeñas y frescas. Carretera de montaña: el equipo, el justo.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>Julio es el mes con menos lluvia y aun así tiene 4,3 días. Mayo pasa de 9. Son cifras de <A href={CLIMA}>AEMET</A>, en el aeropuerto. Aquí la carpa no es un lujo.</P>
      <P>Agosto llega a 28,3 grados de máxima media y baja a 14,5. Septiembre, a 24,5 y 12. Para bailar fuera de noche, julio o agosto y con chaqueta a mano.</P>
    </GuiaRevista>
  );
}
