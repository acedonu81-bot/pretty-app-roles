import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PisaLaUva from '@/components/blog-guia/PisaLaUva';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=9170&k=rio';
const MATEO = 'https://es.wikipedia.org/wiki/Fiestas_de_San_Mateo_(Logro%C3%B1o)';

const path = '/blog/dj-bodas-logrono';
const C = '#4A1942';

export default function BlogDJBodaLogrono() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Logroño: precio 2027, bodegas y vendimia" h1="DJ para bodas en Logroño: cuánto cuesta y a qué ritmo empezar"
      metaDesc="Cuánto cuesta un DJ para una boda en Logroño en 2027, a qué ritmo abrir la pista y qué cambia en una bodega de La Rioja cuando coincide la vendimia."
      entradilla="La uva se pisa a un ritmo y la pista también. Encuentra el vuestro con los pies."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Logroño' }]}
      foto={fotoCiudad('logrono')!} color={C}
      pieza={<PisaLaUva articulo={path} />}
      indice={[{ id: 'pieza', label: 'Pisa la uva' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'ritmo', label: 'De lento a rápido' }, { id: 'sitio', label: 'Haro, ciudad o sierra' }, { id: 'vendimia', label: 'Si coincide la vendimia' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Con qué ritmo abre', como: 'Que te diga tres canciones para empezar. Si son de las rápidas, la pista se cansa antes de llenarse.' },
            { que: 'Si puede sonar en la sala de barricas', como: 'Hay bodegas que no quieren graves junto al vino. Se pregunta a la bodega, no al DJ.' },
            { que: 'Cuándo para', como: 'Un descanso corto para la recena hace que la gente vuelva con hambre de bailar.' },
            { que: 'Qué lleva de repuesto', como: 'Otro ordenador y otro cable. Que te los nombre sin pensarlo.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#3F5212', indice: [{ id: 'pulso', label: 'Subir sin que se note' }], contenido: <>
          <H2 id="pulso">Subir sin que se note</H2>
          <P>De una canción a la siguiente, tres o cuatro golpes por minuto más. Nadie lo nota y en una hora has pasado de la rumba al house.</P>
          <P>Cuando veas sillas ocupadas, baja diez de golpe con una que se cante. Descansan de pie, que es lo que quieres.</P>
          <Invitacion color="#3F5212" titulo="Que te escriban las parejas de La Rioja" texto="Tu tarifa, tus sesiones y los estilos que tocas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Logroño?', a: respuestaPrecioBoda('logrono') },
        { q: '¿A qué ritmo se empieza la fiesta de una boda?', a: 'Entre 100 y 115 golpes por minuto va muy bien: rumba, funk y pop conocido. Lo rápido se guarda para la segunda mitad.' },
        { q: '¿Se puede bailar dentro de una bodega?', a: 'Muchas tienen una sala para eso y otra para el vino. Preguntad en cuál se puede poner música, a qué volumen y hasta qué hora.' },
        { q: '¿Conviene casarse en San Mateo?', a: 'Si os gusta el jaleo, sí. La semana del 21 de septiembre Logroño está en fiestas y los hoteles se llenan. Reservad habitaciones antes que nada.' },
        { q: '¿Hace frío por la noche en verano?', a: 'Refresca: en julio la mínima media es de 15,6 grados. Una chaqueta y el baile dentro o bajo carpa.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-pamplona">cómo se hace en Pamplona</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Logroño</H2>
      <PreciosBodaCiudad ciudad="logrono" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Logroño con el precio publicado. <S>Si la bodega ya tiene sonido, pide las dos cifras: con equipo y sin él.</S></P>
      </PreciosBodaCiudad>
      <H2 id="ritmo">De lento a rápido</H2>
      <P>Una noche que sale bien sube poco a poco. Así suele ir, con números para que os entendáis con el DJ:</P>
      <Lista color={C} filas={[
        { que: 'El primer baile, 60 a 85', como: 'Balada o vals. Con dos minutos sobra, que mirando de pie se hace largo.' },
        { que: 'La primera hora, 95 a 115', como: 'Rumba, pop de siempre y algo de reguetón. Entran los padres y los tíos.' },
        { que: 'El centro, 118 a 128', como: 'Lo que se salta y se canta. Aquí cabe también la petición del testigo.' },
        { que: 'El final, lo que pida la sala', como: 'Tres rápidas, una abrazados y la última que habéis elegido vosotros.' },
      ]} />
      <FotoGrande foto={foto('djlog-2', 'Hileras de viñas verdes con montes al fondo en Aldeanueva de Ebro', '50% 60%')} pie="Viñas de Aldeanueva de Ebro, en La Rioja. Para las fotos, la última hora de sol." />
      <H2 id="sitio">Haro, ciudad o sierra</H2>
      <Lista color={C} filas={[
        { que: 'Haro y la Rioja Alta', como: 'Bodegas con sala propia. Entrad a verla con el DJ: la acústica de una nave de piedra engaña.' },
        { que: 'Logroño capital', como: 'Se va andando de la iglesia al hotel. El aperitivo por la calle Laurel, para pocos y avisando.' },
        { que: 'Calahorra y la Rioja Baja', como: 'Más calor y más distancia entre casas. Buen sitio para alargar la música fuera.' },
        { que: 'La Demanda', como: 'Robles, fresco y carreteras lentas. Que el equipo llegue de día y se quede a dormir.' },
      ]} />
      <H2 id="vendimia">Si coincide la vendimia</H2>
      <P>Las fiestas de San Mateo son la semana del 21 de septiembre y su acto central es <A href={MATEO}>el pisado de la uva</A>, con la ofrenda del primer mosto. En 2027 ese día cae en martes.</P>
      <P>Para una boda es la época más bonita y la más ocupada. Tractores por el camino, la bodega trabajando y el aparcamiento lleno de remolques. Preguntad por dónde entran los invitados y quién riega el polvo.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Agosto es el mes más seco del verano, con 3,4 días de lluvia. Mayo es el más mojado de los que se eligen para casarse, con 8. Los datos son de <A href={CLIMA}>AEMET</A>, en el aeropuerto.</P>
      <P>Julio llega a 30,1 grados de máxima media y trae 4 días de tormenta. Una carpa reservada sin haberla pagado entera os deja dormir tranquilos.</P>
    </GuiaRevista>
  );
}
