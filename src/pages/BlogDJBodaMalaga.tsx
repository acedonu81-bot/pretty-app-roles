import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EntreDosAviones from '@/components/blog-guia/EntreDosAviones';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=6155A&k=and';
const AENA = 'https://www.aena.es/es/prensa/el-aeropuerto-de-malaga-costa-del-sol-cierra-agosto-con-mas-de-3-millones---de-pasajeros-tras-crecer-un-66.html';

const path = '/blog/dj-bodas-malaga';
const C = '#7C2D12';

export default function BlogDJBodaMalaga() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Málaga: precio 2027 y qué hacer con los aviones" h1="DJ para bodas en Málaga: cuánto cuesta y cómo se salva la ceremonia"
      metaDesc="Cuánto cuesta un DJ para una boda en Málaga en 2027, cómo hacer la ceremonia en una finca cerca del aeropuerto y qué cambia entre costa, sierra y ciudad."
      entradilla="Muchas fincas de Málaga están a un paso del aeropuerto. Prueba a decir «sí, quiero» entre avión y avión."
      publicada="2026-06-02" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Málaga' }]}
      foto={fotoCiudad('malaga')!} color={C}
      pieza={<EntreDosAviones articulo={path} />}
      indice={[{ id: 'pieza', label: 'Entre dos aviones' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'ruido', label: 'Cerca del aeropuerto' }, { id: 'sitio', label: 'Costa, sierra o ciudad' }, { id: 'fuera', label: 'Invitados de fuera' }, { id: 'calor', label: 'El calor y el terral' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si ha pinchado en esa finca', como: 'Si dice que sí, que te cuente a qué hora cortan la música y dónde se enchufa. Ahí se nota.' },
            { que: 'Cuántos micros lleva', como: 'Uno para quien oficia, otro para quien lee y uno de repuesto. Con pinza si hay brisa.' },
            { que: 'Si presenta en inglés', como: 'Si la mitad de los invitados viene de fuera, no basta con poner música. Pídele un vídeo hablando.' },
            { que: 'Qué hace cuando pasa un avión', como: 'La respuesta buena es «me callo y espero». Subir el volumen no arregla nada.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Málaga" href="/contratar-dj/malaga" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1D4ED8', indice: [{ id: 'hueco', label: 'Trabajar con ruido' }], contenido: <>
          <H2 id="hueco">Trabajar con ruido</H2>
          <P>Ve el día antes a la hora de la ceremonia y cuenta cuánto tarda en pasar el siguiente. Con eso ya sabes si cabe una lectura entera o hay que partirla.</P>
          <P>Habla con quien oficia. Un gesto con la mano significa «para» y otro «sigue». Parece una tontería hasta que lo necesitas.</P>
          <Invitacion color="#1D4ED8" titulo="Que te escriban las parejas de Málaga" texto="Tu tarifa, tus sesiones y los idiomas que hablas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Málaga?', a: respuestaPrecioBoda('malaga') },
        { q: '¿Se puede hacer la ceremonia al lado del aeropuerto?', a: 'Sí. Ve antes a la finca el mismo día de la semana y a la misma hora y escucha. Si los aviones pasan cada pocos minutos, haced la ceremonia corta y con pausas.' },
        { q: '¿Hace falta un DJ que hable inglés?', a: 'Si vienen más de diez o quince invitados que no entienden español, sí. Los avisos importantes se dan en los dos idiomas: la cena, el primer baile y los autobuses.' },
        { q: '¿A qué hora conviene casarse en verano?', a: 'En julio y agosto, a partir de las ocho de la tarde. La máxima media pasa de 30 grados y el sol de las seis todavía castiga.' },
        { q: '¿Qué meses se llenan antes?', a: 'Mayo, junio, septiembre y octubre. En la costa se casa gente también en invierno, y ahí hay más donde elegir.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-granada">cómo se hace en Granada</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Málaga</H2>
      <PreciosBodaCiudad ciudad="malaga" grande>
        <P>Son tarifas de DJs de Andalucía. <S>Pregunta si el viaje va incluido: de la capital a Ronda o a Nerja hay una hora.</S></P>
      </PreciosBodaCiudad>
      <H2 id="ruido">Cerca del aeropuerto</H2>
      <P>En agosto de 2026 el aeropuerto de Málaga movió 20.312 vuelos, según <A href={AENA}>Aena</A>. Salen unos 655 al día: si se repartieran por igual, uno cada dos minutos y pico. De día van más seguidos.</P>
      <Lista color={C} filas={[
        { que: 'Id a escuchar', como: 'Un sábado a la hora de la ceremonia. Diez minutos callados en el jardín dicen más que el folleto.' },
        { que: 'Pregunta por dónde salen', como: 'Según el viento, despegan hacia un lado u otro. Un día no oyes nada y al siguiente pasan por encima.' },
        { que: 'Textos cortos', como: 'Dos lecturas de un minuto aguantan mejor que una de tres. Y deja un respiro entre frases.' },
        { que: 'La música, debajo', como: 'Una pieza suave mientras pasa el avión tapa el silencio raro. Se baja cuando se ha ido.' },
      ]} />
      <FotoGrande foto={foto('djmal-2', 'Invitados sentados a los dos lados de un pasillo de hierba, delante de un arco con telas', '50% 60%')} pie="Al aire libre, el altavoz va a media altura y a los lados. Nunca detrás de quien habla." />
      <H2 id="sitio">Costa, sierra o ciudad</H2>
      <Lista color={C} filas={[
        { que: 'Marbella y Estepona', como: 'Hoteles y villas con horario y limitador. Pide el papel donde ponga hasta qué hora se puede bailar fuera.' },
        { que: 'Nerja y Frigiliana', como: 'Calles con escalones y poca sombra para aparcar. Cuenta con media hora más de montaje.' },
        { que: 'Ronda y su sierra', como: 'Por la noche refresca aunque sea agosto. Mantas para la gente y cuidado con la humedad en los cables.' },
        { que: 'Málaga capital', como: 'Salones y terrazas. Hay que reservar sitio para descargar y suele haber sonido propio: que el DJ lo pruebe antes.' },
      ]} />
      <H2 id="fuera">Invitados de fuera</H2>
      <P>Si hay gente de tres países, no intentes que cada uno tenga su hora. Mezcla desde el principio: una que conozcan los de allí, una que conozcan los de aquí. A la tercera ya están juntos.</P>
      <P>Pasa al DJ tres canciones por país. Las elige la familia, no internet. Una canción de verbena irlandesa a las dos de la mañana vale por toda la boda.</P>
      <H2 id="calor">El calor y el terral</H2>
      <P>La máxima media en el aeropuerto es de 30,5 grados en julio y 30,8 en agosto, según <A href={CLIMA}>AEMET</A>. En mayo y octubre ronda los 24. En julio apenas llueve; en octubre, algo más de 4 días.</P>
      <P>Lo que no sale en la media es el terral: viento seco de tierra que sube la temperatura de golpe. Si lo anuncian para ese día, retrasad la ceremonia una hora y poned agua en cada silla.</P>
    </GuiaRevista>
  );
}
