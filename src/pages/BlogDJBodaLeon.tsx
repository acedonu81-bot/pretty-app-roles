import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LevantaElPendon from '@/components/blog-guia/LevantaElPendon';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=2661&k=cle';
const PENDONES = 'https://www.diariodeleon.es/cultura/260922/2098140/pendones-concejiles-leon-san-froilan.html';

const path = '/blog/dj-bodas-leon';
const C = '#14532D';

export default function BlogDJBodaLeon() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en León: precio 2027, frío y fincas" h1="DJ para bodas en León: cuánto cuesta y cómo no pasar frío en julio"
      metaDesc="Cuánto cuesta un DJ para una boda en León en 2027, por qué hace falta chaqueta en agosto y qué cambia entre la ciudad, el Bierzo y la montaña."
      entradilla="En julio se baja a 12 grados de madrugada. La pista, dentro, y las mantas, a mano."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en León' }]}
      foto={fotoCiudad('leon')!} color={C}
      pieza={<LevantaElPendon articulo={path} />}
      indice={[{ id: 'pieza', label: 'Levanta el pendón' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'frio', label: 'La noche refresca' }, { id: 'sujeto', label: 'Todo bien sujeto' }, { id: 'sitio', label: 'León, Bierzo o montaña' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'A qué hora mete el baile dentro', como: 'Antes de que la gente pida el abrigo. En León eso es a las once, no a la una.' },
            { que: 'Con qué sujeta los altavoces', como: 'Trípode abierto, peso abajo y cable pegado al suelo. Si es al aire libre, que lo cuente él antes de que preguntes.' },
            { que: 'Si conoce la sala', como: 'En la ciudad hay salones con techo bajo y otros con bóveda. No suenan igual.' },
            { que: 'Cuánto cuesta subir a la montaña', como: 'Riaño o Babia están a más de una hora. El viaje y dormir, por escrito.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7F1D1D', indice: [{ id: 'invierno', label: 'Trabajar con frío' }], contenido: <>
          <H2 id="invierno">Trabajar con frío</H2>
          <P>En enero hiela más de la mitad de las noches. Saca el equipo de la furgoneta una hora antes: un portátil helado que entra en una sala caliente se empapa por dentro.</P>
          <P>Lleva tu propio alargador largo y una regleta buena. En una casa de pueblo el enchufe de la pista suele ser también el de la estufa.</P>
          <Invitacion color="#7F1D1D" titulo="Que te escriban las parejas de León" texto="Tu tarifa, tus sesiones y si subes a la montaña." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en León?', a: respuestaPrecioBoda('leon') },
        { q: '¿Hace frío en una boda en León en verano?', a: 'De día no: julio llega a 27 grados. De madrugada baja a 12. Unas mantas en la zona de barra y el baile a cubierto lo resuelven.' },
        { q: '¿Qué mes es mejor para casarse en León?', a: 'Julio y agosto, con 27 grados y menos de 3 días de lluvia. Septiembre también va bien: 23 grados de día, pero 10 de noche.' },
        { q: '¿Se puede casar uno en invierno?', a: 'Sí, y con más fechas libres. En enero la máxima media es de 7 grados y hiela 18 o 19 días. Todo en un mismo edificio y autobús para volver.' },
        { q: '¿Qué es un pendón leonés?', a: 'Una bandera enorme del pueblo, con una vara de varios metros, que se lleva entre varios en fiestas y romerías. Algunas bodas de pueblo lo sacan a la puerta de la iglesia.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-valladolid">cómo se hace en Valladolid</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en León</H2>
      <PreciosBodaCiudad ciudad="leon" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de León con el precio publicado. <S>Para la montaña y el Bierzo, pide el precio con el viaje dentro.</S></P>
      </PreciosBodaCiudad>
      <H2 id="frio">La noche refresca</H2>
      <P>En agosto hay 26,9 grados de máxima media y 12,3 de mínima, según <A href={CLIMA}>AEMET</A>. Son quince grados de diferencia entre el cóctel y la última canción.</P>
      <Lista color={C} filas={[
        { que: 'Cóctel fuera, baile dentro', como: 'Es el orden que funciona. La gente entra con ganas y no se enfría.' },
        { que: 'Estufas en la barra', como: 'No en la pista. Quien baila no las necesita y quien mira, sí.' },
        { que: 'Mantas en un cesto', como: 'Una por cada tres invitados. Desaparecen en veinte minutos.' },
        { que: 'Una lenta a tiempo', como: 'Cuando la gente se abraza, nadie mira el reloj ni el termómetro.' },
      ]} />
      <H2 id="sujeto">Todo bien sujeto</H2>
      <P>Los pendones de los pueblos <A href={PENDONES}>miden entre cinco y quince metros</A> y se llevan entre varios, porque una tela de ese tamaño con viento no la para uno solo. Con una carpa o una pantalla pasa lo mismo.</P>
      <P>Dos puntos de sujeción en cada cosa alta, peso en los pies y nada colgado de una guirnalda. Si a mediodía ya mueve los manteles, los altavoces se bajan a media altura.</P>
      <FotoGrande foto={foto('djleo-2', 'Varios pendones de colores en una romería de la provincia de León', '50% 45%')} pie="La romería de la Virgen de Castrotierra. Cada pueblo con el suyo." />
      <H2 id="sitio">León, Bierzo o montaña</H2>
      <Lista color={C} filas={[
        { que: 'León capital', como: 'Hoteles y salones cerca del casco viejo. Los invitados van a pie y se despide la noche en el Húmedo.' },
        { que: 'El Bierzo', como: 'Viñas, castaños y unos grados más. Hay bodegas y casas rurales con salón propio.' },
        { que: 'La Bañeza y Astorga', como: 'Llano, sitio para aparcar y cocina seria. El cocido puede durar más que la ceremonia.' },
        { que: 'Babia, Riaño y Picos', como: 'Lo más bonito y lo más frío. Duerme todo el mundo allí, también el DJ.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>Junio tiene 24 grados y menos de 5 días de lluvia, con noches de 10. Mayo es traicionero: casi 9 días de lluvia y 6,6 grados de madrugada.</P>
      <P>San Froilán, a primeros de octubre, llena la ciudad de pendones y de gente. Es un fin de semana precioso y sin un hotel libre, así que o reserváis con mucho tiempo o lo dejáis pasar.</P>
    </GuiaRevista>
  );
}
