import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EnciendeElCamino from '@/components/blog-guia/EnciendeElCamino';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=9771C&k=cat';
const CARACOL = 'https://ca.wikipedia.org/wiki/Aplec_del_Cargol';

const path = '/blog/dj-bodas-lleida';
const C = '#33475B';

export default function BlogDJBodaLleida() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Lleida: precio 2027, niebla y fincas" h1="DJ para bodas en Lleida: cuánto cuesta y qué hacer con la niebla"
      metaDesc="Cuánto cuesta un DJ para una boda en Lleida en 2027, cómo se organiza una fiesta con niebla y qué cambia entre la ciudad, Les Garrigues y el Pirineo."
      entradilla="En enero hay niebla 12 días de cada 31. Con unas pocas luces bien puestas, los invitados llegan igual."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Lleida' }]}
      foto={fotoCiudad('lleida')!} color={C}
      pieza={<EnciendeElCamino articulo={path} />}
      indice={[{ id: 'pieza', label: 'Enciende el camino' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'niebla', label: 'Una boda con niebla' }, { id: 'sitio', label: 'Llano, olivos o Pirineo' }, { id: 'calor', label: 'Y en verano, calor' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cómo llega si hay niebla', como: 'Que salga con una hora de más y llegue de día. Cargar y descargar a oscuras con niebla es media tarde perdida.' },
            { que: 'Cuánto suma subir al Pirineo', como: 'Hay pueblos a más de dos horas de la capital. Pregunta si el precio lleva ya el viaje y la noche de hotel.' },
            { que: 'Si pincha en catalán y en castellano', como: 'Las canciones y también lo que diga al micro. Dile qué idioma habla cada lado de la familia.' },
            { que: 'Qué hace con los mayores', como: 'Una rumba catalana a tiempo saca a bailar a más gente que tres éxitos del año.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9F1239', indice: [{ id: 'viaje', label: 'Aceptar una boda lejos' }], contenido: <>
          <H2 id="viaje">Aceptar una boda lejos</H2>
          <P>De Lleida a la Val d’Aran hay más de dos horas en un buen día. Pon el viaje y el hotel en el presupuesto desde la primera línea, no al final.</P>
          <P>Pide una foto del camino de entrada y de dónde está el enchufe. En una masía de piedra, del cuadro a la pista puede haber cuarenta metros de cable.</P>
          <Invitacion color="#9F1239" titulo="Que te escriban las parejas de Lleida" texto="Tu tarifa, tus sesiones y hasta dónde subes." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Lleida?', a: respuestaPrecioBoda('lleida') },
        { q: '¿Me caso en invierno con la niebla que hay?', a: 'Se puede y es más fácil encontrar fecha. Poned todo en el mismo edificio, pedid un autobús para los invitados y dejad iluminada la entrada desde la carretera.' },
        { q: '¿El DJ sube a una boda en el Pirineo?', a: 'Muchos sí, con el viaje aparte. Reservadle una habitación: nadie debería bajar un puerto a las cinco de la mañana después de trabajar.' },
        { q: '¿Qué mes es mejor para una boda fuera?', a: 'Junio y septiembre. En junio la máxima media es de 29,8 grados y llueve 3,5 días; en septiembre, 27,8 grados y 3,8 días.' },
        { q: '¿Coincide el Aplec del Caragol con mi boda?', a: 'Solo si es en mayo. Dura un fin de semana y llena la ciudad. Mirad la fecha de ese año antes de bloquear hoteles.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-girona">cómo se hace en Girona</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Lleida</H2>
      <PreciosBodaCiudad ciudad="lleida" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Lleida con el precio publicado. <S>Si la boda es en la montaña, pide el precio con viaje y dormir incluidos.</S></P>
      </PreciosBodaCiudad>
      <H2 id="niebla">Una boda con niebla</H2>
      <P>Enero tiene 12 días de niebla de media y la máxima se queda en 10 grados, según <A href={CLIMA}>AEMET</A>. Por eso hay fechas libres, y por eso hay que pensar en tres cosas.</P>
      <Lista color={C} filas={[
        { que: 'Luces desde la carretera', como: 'No en la puerta: en el desvío. Es donde se pierde la gente.' },
        { que: 'Un autobús', como: 'Nadie conduce, nadie se pierde y todos llegan a la vez. Sale desde la ciudad.' },
        { que: 'Las fotos, con niebla', como: 'Quedan muy bien y no se pueden repetir en junio. Diez minutos fuera y corriendo dentro.' },
        { que: 'La música, desde la entrada', como: 'Un altavoz pequeño en la puerta. Con niebla, se oye la fiesta antes de verla.' },
      ]} />
      <H2 id="sitio">Llano, olivos o Pirineo</H2>
      <Lista color={C} filas={[
        { que: 'Lleida ciudad', como: 'Hoteles y salas con la Seu Vella detrás. Descarga fácil y taxis a la salida.' },
        { que: 'El Segrià y el Pla', como: 'Masías grandes entre frutales. Mucho sitio para bailar y vecinos lejos.' },
        { que: 'Les Garrigues', como: 'Olivos, piedra y cooperativas de aceite. Muros gruesos: dentro retumba, así que mejor volumen bajo y altavoces repartidos.' },
        { que: 'Pallars, Ribagorça y Aran', como: 'Frío por la noche hasta en agosto. Baile dentro y el equipo, arriba la víspera.' },
      ]} />
      <FotoGrande foto={foto('djlle-2', 'Campos de melocotoneros en flor de color rosa en Aitona', '50% 60%')} pie="Aitona, con los melocotoneros en flor. Dura unas pocas semanas a finales del invierno." />
      <H2 id="calor">Y en verano, calor</H2>
      <P>El mismo llano de la niebla llega a 33 grados de máxima media en julio. La ceremonia, a partir de las siete y con sombra. El equipo del DJ también la necesita: un ordenador al sol se apaga solo.</P>
      <P>Guardad el agua fría junto a la pista y no en la barra. Quien tiene que hacer cola para beber, se queda en la barra.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Julio es el mes más seco, con menos de 2 días de lluvia. Mayo tiene 25 grados, 5,5 días de lluvia y <A href={CARACOL}>el Aplec del Caragol</A>, un fin de semana junto al Segre con la ciudad entera en la calle.</P>
      <P>Octubre se olvida mucho: 22 grados de día, fincas libres y casi 10 de noche. Con el baile dentro, es de los mejores.</P>
    </GuiaRevista>
  );
}
