import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SubeElEquipo from '@/components/blog-guia/SubeElEquipo';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=5530E&k=and';
const ORDENANZA = 'https://www.granada.org/inet/wordenanz.nsf/xtod/DD6619F422B09A77C1257C9A00298415';

const path = '/blog/dj-bodas-granada';
const C = '#8A3B12';

export default function BlogDJBodaGranada() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Granada: precio 2027 y cómo llegar arriba" h1="DJ para bodas en Granada: cuánto cuesta y cómo se sube el equipo"
      metaDesc="Cuánto cuesta un DJ para una boda en Granada en 2027, cómo se sube el equipo a un carmen del Albaicín y por qué hace falta una chaqueta en septiembre."
      entradilla="El sitio con las mejores vistas no tiene dónde aparcar. Sube tú el equipo y entenderás el presupuesto."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Granada' }]}
      foto={fotoCiudad('granada')!} color={C}
      pieza={<SubeElEquipo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Sube el equipo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'carmen', label: 'En un carmen' }, { id: 'sitio', label: 'Otros sitios' }, { id: 'noche', label: 'Calor de día, frío de noche' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si conoce el sitio', como: 'Dile la dirección exacta, no «en el Albaicín». De una calle a otra cambia si llega la furgoneta.' },
            { que: 'Cuántos vienen a montar', como: 'Una persona sola no sube un subgrave de 47 kilos. Si viene solo, traerá menos equipo.' },
            { que: 'A qué hora necesita entrar', como: 'Con cuesta, una hora y media antes de lo normal. Avisa al carmen.' },
            { que: 'Qué equipo llevaría', como: 'Para ochenta personas en un patio sobran dos altavoces buenos. Menos peso y menos líos con el volumen.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Granada" href="/contratar-dj/granada" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'cuesta', label: 'Trabajar en cuesta' }], contenido: <>
          <H2 id="cuesta">Trabajar en cuesta</H2>
          <P>Ve antes con el móvil y haz el camino a pie, grabando. Cuenta los escalones y mira el suelo: en el empedrado las ruedas pequeñas se clavan. Un carro de ruedas grandes con aire lo cambia todo.</P>
          <P>Cobra la subida. Escríbelo aparte: «porte a pie, dos personas». Quien se casa lo entiende a la primera si ve la línea; si lo metes dentro, solo ve que eres más caro.</P>
          <Invitacion color="#1E3A8A" titulo="Que te escriban las parejas de Granada" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Granada?', a: respuestaPrecioBoda('granada') },
        { q: '¿Puede entrar la furgoneta en el Albaicín?', a: 'El Albaicín bajo tiene el paso restringido y cámaras que leen matrículas. Pregunta al carmen si tramita la autorización y con cuántos días. Si no, hay que subir a pie.' },
        { q: '¿Hasta qué hora se puede poner música en un carmen?', a: 'Lo decide la licencia de cada sitio y suele ser pronto, porque hay vecinos pared con pared. Pide la hora por escrito y pensad dónde sigue la fiesta.' },
        { q: '¿Hace frío por la noche?', a: 'En septiembre la mínima media es de 12,8 grados, con casi 30 de día. Mantas en una cesta y una estufa cerca de la barra.' },
        { q: '¿Qué fechas se llenan antes?', a: 'Los sábados de mayo, junio y septiembre. Evita el Corpus, que es la feria de Granada: hoteles llenos y calles cortadas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-malaga">cómo se hace en Málaga</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Granada</H2>
      <PreciosBodaCiudad ciudad="granada" grande>
        <P>Son tarifas de DJs de Andalucía. <S>Si hay que subir el equipo a pie, cuenta con una persona más y dos o tres horas de trabajo que no se ven.</S></P>
      </PreciosBodaCiudad>
      <H2 id="carmen">En un carmen</H2>
      <P>Una casa con huerto y la Alhambra enfrente. Es la foto que quiere todo el mundo y el sitio más difícil de montar de la ciudad.</P>
      <Lista color={C} filas={[
        { que: 'El acceso', como: <>El ayuntamiento controla el paso al <A href={ORDENANZA}>Albaicín bajo</A> con cámaras. Pregunta por la autorización con un mes de margen.</> },
        { que: 'El volumen', como: 'Patios abiertos y vecinos a dos metros. Muchos piden auriculares a partir de cierta hora: una fiesta silenciosa aquí tiene sentido.' },
        { que: 'El espacio', como: 'Terrazas a distintas alturas. Un altavoz pequeño en cada una suena mejor que dos grandes abajo.' },
        { que: 'La bajada', como: 'A las tres de la mañana, con tacones y empedrado. Que haya taxis avisados y zapatos planos en la puerta.' },
      ]} />
      <FotoGrande foto={foto('djgra-2', 'Un ciclista sube la Cuesta del Chapiz, entre casas blancas, con la Alhambra al fondo', '50% 70%')} pie="La Cuesta del Chapiz. Por esta sí pasan coches; por muchas de al lado, no." />
      <H2 id="sitio">Otros sitios</H2>
      <Lista color={C} filas={[
        { que: 'La Vega', como: 'Cortijos en llano, con aparcamiento. Todo lo que el Albaicín no tiene. Mosquitos en junio.' },
        { que: 'Un hotel del centro', como: 'Montacargas y sala cerrada: se puede bailar hasta tarde. Reserva hueco en la calle para descargar.' },
        { que: 'La costa', como: 'Almuñécar y Salobreña están a una hora. Otro clima: allí de noche no hace falta chaqueta.' },
        { que: 'Sierra Nevada', como: 'Preciosa y complicada. Mira el tiempo tres días antes y ten a mano una sala.' },
      ]} />
      <H2 id="noche">Calor de día, frío de noche</H2>
      <P>En el aeropuerto de Granada la máxima media de julio es de 34,8 grados y la mínima de 15,7, según <A href={CLIMA}>AEMET</A>. Casi veinte grados de diferencia entre la ceremonia y el baile.</P>
      <P>El equipo también lo nota: con el fresco de la madrugada se moja todo lo que está fuera. Una funda sobre la mesa cuando no se usa y los cables, lejos de la hierba.</P>
    </GuiaRevista>
  );
}
