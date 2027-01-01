import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AbreLaNavaja from '@/components/blog-guia/AbreLaNavaja';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8175&k=clm';
const ARMAS = 'https://www.boe.es/buscar/act.php?id=BOE-A-1993-6202';

const path = '/blog/dj-bodas-albacete';
const C = '#3F4A1E';

export default function BlogDJBodaAlbacete() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Albacete: precio 2027, Feria y fincas" h1="DJ para bodas en Albacete: cuánto cuesta y cómo evitar la semana de Feria"
      metaDesc="Cuánto cuesta un DJ para una boda en Albacete en 2027, qué pasa en la Feria de septiembre, cómo son las noches en una finca y cómo regalar una navaja."
      entradilla="Del 7 al 17 de septiembre cuesta muchísimo encontrar un DJ libre. El resto del año, es de los sitios más fáciles para casarse."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Albacete' }]}
      foto={fotoCiudad('albacete')!} color={C}
      pieza={<AbreLaNavaja articulo={path} />}
      indice={[{ id: 'pieza', label: 'Cuenta los muelles' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'regalo', label: 'Navajas de regalo' }, { id: 'sitio', label: 'Ciudad, finca o sierra' }, { id: 'feria', label: 'La Feria' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si tiene libre septiembre', como: 'La Feria va del 7 al 17. Muchos DJs la tienen cogida de un año para otro.' },
            { que: 'Si viene de Madrid, Valencia o Murcia', como: 'La ciudad queda en medio de las tres. Pregunta qué cobra por el viaje y a qué hora llega.' },
            { que: 'Cómo ilumina una nave grande', como: 'Muchas fincas de la zona tienen salones enormes. Con cien personas, que cierre la pista con luces.' },
            { que: 'Qué hace si refresca', como: 'En mayo la noche baja de diez grados. La pista, dentro; la barra, al lado.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Albacete" href="/contratar-dj/albacete" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7F1D1D', indice: [{ id: 'hueco', label: 'Haz pequeña la pista' }], contenido: <>
          <H2 id="hueco">Haz pequeña la pista</H2>
          <P>En un salón para cuatrocientos, ciento veinte invitados parecen pocos. Acerca las mesas, baja las luces del fondo y pon los altavoces mirando a un cuadrado de ocho por ocho.</P>
          <P>Una pista apretada se llena antes. Ya la abrirás tú cuando no quepan.</P>
          <Invitacion color="#7F1D1D" titulo="Que te escriban las parejas de Albacete" texto="Tu tarifa, tus sesiones y las provincias a las que vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Albacete?', a: respuestaPrecioBoda('albacete') },
        { q: '¿Se puede celebrar una boda durante la Feria de Albacete?', a: 'Se puede, pero los hoteles y los músicos se reservan con muchísimo tiempo. Si queréis septiembre, mirad la última semana: el calor afloja y la ciudad ha vuelto a la normalidad.' },
        { q: '¿Se pueden regalar navajas a los invitados?', a: 'Sí, es un regalo muy de aquí. Elegidlas pequeñas: las de más de 11 centímetros de hoja solo se pueden tener en casa. Y quien vuelva en avión tiene que facturarla.' },
        { q: '¿Por qué se da una moneda cuando te regalan una navaja?', a: 'Porque regalar algo que corta, dicen, corta la amistad. Con una moneda ya no es un regalo, es una compra. En una boda da para un momento muy bueno.' },
        { q: '¿Hace frío por la noche en verano?', a: 'Refresca. En julio la máxima media es de 33 grados y la mínima, de 17. En una finca a las dos de la mañana se agradece una manta.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-toledo">cómo se hace en Toledo</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Albacete</H2>
      <PreciosBodaCiudad ciudad="albacete" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Albacete con el precio publicado. <S>Pide precio a alguno de Murcia o de Valencia también: a veces el viaje no lo encarece tanto.</S></P>
      </PreciosBodaCiudad>
      <H2 id="regalo">Navajas de regalo</H2>
      <P>Pocas ciudades tienen un detalle de boda tan claro. Con las iniciales y la fecha en la hoja, se guarda toda la vida.</P>
      <Lista color={C} filas={[
        { que: 'Que sea pequeña', como: 'Seis o siete centímetros de hoja. Corta queso y cabe en un bolsillo.' },
        { que: 'A los adultos', como: 'En mesa aparte y con una lista. A los niños, otra cosa.' },
        { que: 'La moneda', como: 'Poned un cuenco al lado. Cada invitado deja una y se lleva la suya. El DJ lo explica en una frase.' },
        { que: 'El avión', como: 'Un cartel: «si vuelas, a la maleta facturada». Os ahorra un disgusto ajeno en el control.' },
      ]} />
      <P>El <A href={ARMAS}>Reglamento de Armas</A> no deja llevar por la calle navajas de más de 11 centímetros de hoja. Solo valen para tenerlas en casa, de adorno o en una colección.</P>
      <FotoGrande foto={foto('djalb-2', 'Interior del Pasaje de Lodares, una galería con techo de cristal', '50% 45%')} pie="El Pasaje de Lodares, en pleno centro. Cinco minutos de fotos a cubierto, llueva o queme el sol." />
      <H2 id="sitio">Ciudad, finca o sierra</H2>
      <Lista color={C} filas={[
        { que: 'La ciudad', como: 'Hoteles y salones con aparcamiento. Lo más cómodo si viene gente de tres provincias.' },
        { que: 'Fincas de la llanura', como: 'Sitio de sobra y cielo enorme. Viento algunas tardes: sujetad carteles y flores.' },
        { que: 'Chinchilla y Alcalá del Júcar', como: 'Pueblos en cuesta, muy fotogénicos. El equipo se baja a mano el último tramo.' },
        { que: 'Sierra de Alcaraz y Riópar', como: 'Pinos y agua. Hay hora y media de coche, así que poned autobús.' },
      ]} />
      <H2 id="feria">La Feria</H2>
      <P>Diez días, del 7 al 17 de septiembre, con toda la ciudad en la calle hasta la madrugada. Los invitados de fuera pueden venir encantados, si encuentran cama.</P>
      <P>Hay quien lo aprovecha: boda el viernes y Feria el sábado. En ese caso, cerrad el DJ con un año y pedidle que no acabe muy tarde.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Junio es el mes más cómodo: 29 grados de máxima media, casi 14 de noche y tres días de lluvia, según <A href={CLIMA}>AEMET</A>. Septiembre se le parece, con 27, quitando los días de Feria.</P>
      <P>En mayo y octubre las noches rondan los nueve grados. El cóctel, al sol de la tarde. El baile, bajo techo.</P>
    </GuiaRevista>
  );
}
