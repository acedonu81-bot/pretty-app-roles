import { Camera, Search } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import UnaFotoAOscuras from '@/components/blog-guia/UnaFotoAOscuras';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { CASOS_FOTO, FOTO } from '@/data/contratosGuias';

const path = '/blog/fotografia-eventos-nocturnos';
const C = '#6D28D9';

export default function BlogFotografiaEventosNocturnos() {
  return (
    <GuiaRevista
      path={path} titulo="Fotografía de eventos nocturnos: ajustes y precio en 2027" h1="Fotografía de eventos nocturnos: cómo se hace y cuánto cuesta"
      metaDesc="Qué velocidad, ISO y objetivo usar en una fiesta, un concierto o una discoteca, cuándo usar el flash y lo que se paga por una noche de fotos."
      entradilla="Una cantante, un escenario casi negro y tu cámara. Haz la foto y luego hablamos de ajustes y de precios."
      publicada="2026-05-03" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Fotografía"
      migas={[{ nombre: 'Fotógrafos', href: '/blog/fotografos-eventos' }, { nombre: 'Eventos nocturnos' }]}
      foto={foto('fnoche-1', 'Una sala llena de gente bailando bajo luces rojas', '50% 60%')} color={C}
      pieza={<UnaFotoAOscuras articulo={path} />}
      indice={[{ id: 'pieza', label: 'Haz tú la foto' }, { id: 'ajustes', label: 'Los ajustes' }, { id: 'flash', label: 'Flash, sí o no' }, { id: 'precio', label: 'Cuánto cuesta una noche' }, { id: 'fotos', label: 'Las fotos que hacen falta' }]}
      pregunta="¿Buscas fotógrafo o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco fotógrafo', Icon: Search, color: C, indice: [{ id: 'pedir', label: 'Qué pedirle' }], contenido: <>
          <H2 id="pedir">Qué pedirle antes de contratar</H2>
          <P>Pide una noche entera, no sus diez mejores fotos. Diez fotos buenas las tiene cualquiera. En una noche entera ves si la gente sale movida, si hay caras y si a las tres de la mañana seguía trabajando.</P>
          <P>Acuerda cuántas entrega y cuándo. Para una sala, veinte fotos el domingo por la mañana valen más que doscientas el jueves.</P>
          <Invitacion color={C} titulo="Di qué noche es" texto="Te contestan los fotógrafos que tienen la fecha libre." boton="Ver fotógrafos" href="/contratar-fotografo" />
        </> },
        { id: 'soy', titulo: 'Soy fotógrafo', Icon: Camera, color: '#9D174D', indice: [{ id: 'salas', label: 'Entrar en las salas' }], contenido: <>
          <H2 id="salas">Entrar en las salas</H2>
          <P>Nadie abre un correo con un enlace a tu web. Ve una noche, habla con el encargado cuando esté tranquilo y mándale al día siguiente cinco fotos de su sala llena. Eso sí lo mira.</P>
          <P>Enseña poca variedad y toda de noche. Si mezclas bebés, comida y conciertos, el de la sala no sabe para qué llamarte.</P>
          <Invitacion color="#9D174D" titulo="Enseña tus noches" texto="Un perfil con tus fotos, tu tarifa y hasta dónde te mueves." boton="Crear mi perfil de fotógrafo" href="/auth?mode=register&role=fotografo" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué ajustes se usan para fotografiar una discoteca?', a: 'Un buen punto de partida es 1/125, f/1.8 o f/2.8 e ISO 3200, y de ahí subes o bajas según la luz. Si la gente baila, no bajes de 1/100. Dispara en RAW, que luego los rojos y los azules se recuperan mejor.' },
        { q: '¿Se puede usar flash en un concierto?', a: 'Muchas veces no: molesta al artista y al público. Pregunta antes a la sala. En una fiesta o una discoteca se usa más, rebotado en el techo o suave y mezclado con la luz de la pista.' },
        { q: '¿Qué objetivo es mejor para la noche?', a: 'Uno luminoso, de f/2.8 o menos. Un 35 mm sirve para la pista y un 85 mm para el escenario. Si solo puedes llevar uno, un 24-70 f/2.8.' },
        { q: '¿Cuánto cuesta un fotógrafo para una fiesta?', a: `Una noche o un acto suelto se paga a ${FOTO.rango.replace('-', ' a ')} con IVA, según lo que han pagado ayuntamientos, universidades y centros de cultura de Cataluña entre 2023 y 2026. Las fiestas de club de esa lista salen más caras: ${FOTO.fiesta.replace('-', ' a ')}.` },
        { q: '¿Se puede publicar la foto de alguien que salió en una fiesta?', a: 'Una foto general de la pista no suele dar problemas. Un primer plano de una persona reconocible, mejor con su permiso, y si es menor, con el de sus padres. Si alguien te pide que la quites, quítala.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografos-eventos">la guía de fotógrafos de eventos</A> o busca <A href="/contratar-fotografo">un fotógrafo por ciudad</A>.</>}
    >
      <H2 id="ajustes">Los ajustes, para empezar</H2>
      <Lista color={C} filas={[
        { que: 'Gente bailando', como: '1/160, f/2, ISO 3200. Espera al golpe de luz y dispara ahí, no cuando se apaga.' },
        { que: 'Artista en escenario', como: '1/200, f/2.8, ISO 3200. Mide la luz en la cara: si dejas que mida la cámara, el fondo negro la engaña.' },
        { que: 'Cena o cóctel', como: '1/80, f/2.8, ISO 1600. Hay menos movimiento y puedes bajar el ISO.' },
        { que: 'Foto de ambiente', como: '1/15 y pulso firme, o la cámara apoyada en la barra. Que la gente salga borrosa y la sala quieta.' },
      ]} />
      <P>Son números para la primera foto, no para toda la noche. <S>Si dudas entre grano y movida, elige grano.</S></P>
      <FotoGrande foto={foto('fnoche-3', 'Siluetas con los brazos en alto delante de los focos de una sala', '50% 60%')} pie="Con la luz de frente no hay caras. Entonces la foto son los brazos." />
      <H2 id="flash">Flash, sí o no</H2>
      <P>Sin flash guardas la luz de la sala, que es lo que ha pagado el dueño. Con flash guardas las caras, que es lo que quiere la gente. Muchos hacen las dos: velocidad lenta para que entre el color y un golpe flojo de flash para congelar a la persona.</P>
      <P>Apunta al techo si es bajo y blanco. Si es negro o está a seis metros, no vuelve nada.</P>
      <H2 id="precio">Cuánto cuesta una noche</H2>
      <PreciosDj grande
        filas={[
          { que: 'Una noche o un acto', precio: FOTO.rango },
          { que: 'Fiesta de club', precio: FOTO.fiesta },
          { que: 'Concierto pequeño', precio: FOTO.concierto },
          { que: 'Gala o entrega de premios', precio: FOTO.gala },
        ]}
        fuentes={['fotoNoche']}
      />
      <Cifra n={FOTO.mitad} color={C}>La mitad de esos encargos costó menos y la otra mitad, más. Te sirve para comparar. Pregunta siempre si el IVA va dentro.</Cifra>
      <Lista color={C} filas={CASOS_FOTO.map(c => ({ que: c.precio, como: <A href={c.url}>{c.que}</A> }))} />
      <H2 id="fotos">Las fotos que hacen falta</H2>
      <P>La sala llena desde arriba. El artista con el público detrás. Tres o cuatro grupos riéndose sin posar. La cola de la puerta. Un detalle: una mano, una copa, un cable. Con esas cinco se cuenta la noche entera.</P>
      <P>La de la sala llena se hace a una hora concreta, así que pregunta a qué hora se llena.</P>
    </GuiaRevista>
  );
}
