import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaGalerna from '@/components/blog-guia/LaGalerna';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=1024E&k=pva';
const GALERNA = 'https://aemetblog.es/2018/04/20/la-galerna-del-cantabrico/';

const path = '/blog/dj-bodas-san-sebastian';
const C = '#155E75';

export default function BlogDJBodaSanSebastian() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en San Sebastián: precio 2027 y plan de lluvia" h1="DJ para bodas en San Sebastián: cuánto cuesta y qué hacer si cambia el tiempo"
      metaDesc="Cuánto cuesta un DJ para una boda en San Sebastián en 2027, qué es una galerna, cómo preparar el plan de lluvia y qué cambia entre ciudad, costa y caserío."
      entradilla="Llueve 141 días al año. Aquí no se cruza los dedos: se tienen dos sitios montados."
      publicada="2026-06-04" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en San Sebastián' }]}
      foto={fotoCiudad('san-sebastian')!} color={C}
      pieza={<LaGalerna articulo={path} />}
      indice={[{ id: 'pieza', label: 'La galerna' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'lluvia', label: 'El plan de lluvia' }, { id: 'sitio', label: 'Ciudad, costa o caserío' }, { id: 'musica', label: 'La cena es larga' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cuánto tarda en pasar todo dentro', como: 'Si dice media hora, mal. Con un segundo altavoz ya puesto en el salón, es un minuto.' },
            { que: 'Si tiene música en euskera', como: 'Y sabe cuándo ponerla. Dile qué cantan en vuestra cuadrilla y de qué año son.' },
            { que: 'Cómo lleva una sobremesa larga', como: 'Aquí se come despacio. Necesita dos horas de música que no moleste a nadie.' },
            { que: 'A qué hora se acaba', como: 'En el centro hay vecinos y muchos hoteles cortan pronto. Pide la hora antes de firmar.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7F1D1D', indice: [{ id: 'dos', label: 'Monta dos veces' }], contenido: <>
          <H2 id="dos">Monta dos veces</H2>
          <P>Lleva un altavoz pequeño para la terraza y deja el equipo grande dentro desde el principio. Si llueve, apagas uno y enciendes otro. Nadie carga nada con el traje mojado.</P>
          <P>Mira el aviso de AEMET la noche antes y a mediodía. Si habla de galerna, la ceremonia de fuera se hace con todo sujeto o no se hace.</P>
          <Invitacion color="#7F1D1D" titulo="Que te escriban las parejas de Gipuzkoa" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en San Sebastián?', a: respuestaPrecioBoda('san-sebastian') },
        { q: '¿Qué es una galerna?', a: 'Un cambio brusco de viento en el Cantábrico, casi siempre en primavera o verano y después de un día bueno. Según AEMET puede bajar la temperatura 12 grados en veinte minutos, con rachas cercanas a 100 kilómetros por hora.' },
        { q: '¿En qué mes llueve menos?', a: 'En junio, julio y septiembre, con unos diez días cada uno. No hay ningún mes seco, así que el plan de lluvia va siempre.' },
        { q: '¿Se puede bailar al aire libre?', a: 'Hasta la hora que diga el sitio. En la ciudad suele ser pronto; en un caserío, algo más tarde. Tened el salón preparado para seguir.' },
        { q: '¿El DJ tiene que hablar euskera?', a: 'No, pero ayuda. Si queréis que presente en los dos idiomas, pedidlo al reservar y que os mande una prueba de voz.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-bilbao">cómo se hace en Bilbao</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en San Sebastián</H2>
      <PreciosBodaCiudad ciudad="san-sebastian" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Gipuzkoa con el precio publicado. <S>Pide que el segundo altavoz, el del plan de lluvia, vaya ya en el presupuesto.</S></P>
      </PreciosBodaCiudad>
      <H2 id="lluvia">El plan de lluvia</H2>
      <P>Una <A href={GALERNA}>galerna</A> no es lo normal. Lo normal es que chispee a las siete. En los dos casos sirve lo mismo: el salón listo desde la mañana.</P>
      <Lista color={C} filas={[
        { que: 'Una sola persona decide', como: 'No vosotros. Una hermana con carácter o la coordinadora, y a una hora fijada: dos horas antes.' },
        { que: 'Paraguas en la puerta', como: 'Iguales y blancos, en un cubo. Salen bien en las fotos y la gente cruza el jardín sin correr.' },
        { que: 'La carpa, atada', como: 'Con peso y con vientos. Una carpa suelta es una vela de barco.' },
        { que: 'Música desde dentro', como: 'Si el salón ya suena cuando entran, parece que era el plan.' },
      ]} />
      <FotoGrande foto={foto('djsse-2', 'La playa de La Concha vista a través de la barandilla blanca del paseo', '50% 50%')} pie="La Concha un día tranquilo. Así empieza también el día que entra la galerna." />
      <H2 id="sitio">Ciudad, costa o caserío</H2>
      <Lista color={C} filas={[
        { que: 'Hoteles del centro', como: 'Salones clásicos con vistas al mar. Hora de cierre estricta y descarga por la calle de atrás.' },
        { que: 'Igueldo y Ulia', como: 'Arriba, con toda la bahía delante. Sopla más que abajo: todo sujeto.' },
        { que: 'Hondarribia, Getaria, Zarautz', como: 'Pescado, txakoli y casco viejo. Las calles son estrechas para la furgoneta.' },
        { que: 'Un caserío', como: 'Prado, piedra y vecinos lejos. Es donde más se baila, y donde hay que mirar cuántos enchufes hay.' },
      ]} />
      <H2 id="musica">La cena es larga</H2>
      <P>En muchas bodas de aquí se come en serio y la sobremesa se alarga. Si el baile empieza a las seis y medio salón sigue con el café, no es culpa del DJ.</P>
      <P>Haz que suba poco a poco. Primero canciones que se cantan sentados, luego una que conozcan los padres, y a la tercera ya hay corro. Un <S>aurresku</S> antes del baile abre la pista mejor que cualquier éxito, si lo baila alguien de la familia.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Agosto es el mes más cálido y solo llega a 22,5 grados de máxima media, según <A href={CLIMA}>AEMET</A>, en Igueldo. Por la noche, 16,5. Nadie se derrite, pero en el jardín hacen falta chales.</P>
      <P>Septiembre tiene 21 grados y 10 días de lluvia, lo mismo que julio. Es también el mes del festival de cine, y entonces no queda una habitación.</P>
    </GuiaRevista>
  );
}
