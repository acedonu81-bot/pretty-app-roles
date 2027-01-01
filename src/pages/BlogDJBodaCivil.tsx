import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CaminaPorElPasillo from '@/components/blog-guia/CaminaPorElPasillo';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { rangoHoras } from '@/data/tarifasDj';
import { rangoDiscoMovil, soloDjTexto, discoMovilTexto } from '@/data/preciosDjFuentes';

const CODIGO = 'https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763';

const path = '/blog/dj-boda-civil-precio-canciones';
const C = '#3F6212';

export default function BlogDJBodaCivil() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para boda civil: precio y canciones por momento en 2027" h1="DJ para boda civil: cuánto cuesta y qué canciones poner"
      metaDesc="Cuánto cuesta un DJ para una boda civil en 2027 y qué canción poner en la entrada, la firma, la salida y el cóctel. Mide cuánto tardáis en el pasillo."
      entradilla="Una canción dura cuatro minutos y el pasillo, treinta segundos. Empieza por ahí."
      publicada="2026-05-04" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Boda civil' }]}
      foto={foto('djciv-1', 'Una pareja de espaldas ante un arco de flores, con los invitados sentados y montañas al fondo', '50% 45%')} color={C}
      pieza={<CaminaPorElPasillo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Camina por el pasillo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'canciones', label: 'Qué poner en cada momento' }, { id: 'sonido', label: 'Que se oigan los votos' }, { id: 'donde', label: 'Ayuntamiento, juzgado o finca' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si la ceremonia va incluida', como: 'Es otro equipo, en otro sitio y dos horas antes. Unos lo meten en el precio y otros no.' },
            { que: 'Cuántos micros lleva', como: 'Uno para quien os casa, uno para quien lee y uno de repuesto. Con un solo micro pasando de mano en mano, todo se alarga.' },
            { que: 'Quién le avisa de que salís', como: 'Alguien que os vea a vosotros y a él. Si espera a veros, llega tarde.' },
            { que: 'Qué hace si os paráis', como: 'A mitad de pasillo siempre hay un abrazo. Que tenga la canción larga y corte él.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7C2D12', indice: [{ id: 'ceremonia', label: 'Cobrar la ceremonia' }], contenido: <>
          <H2 id="ceremonia">Cobrar la ceremonia</H2>
          <P>Ponla en tu tarifa como una línea aparte, con lo que incluye: altavoz con batería, dos micros y estar allí una hora antes. Así nadie piensa que es «darle al play».</P>
          <P>Ensaya la entrada con alguien de la familia andando por el pasillo. Dos minutos, y ya sabes en qué segundo bajas la música.</P>
          <Invitacion color="#7C2D12" titulo="Enseña una ceremonia tuya" texto="Un vídeo de treinta segundos con un «sí, quiero» que se oiga bien." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda civil?', a: `${soloDjTexto(6)}. Con su equipo, ${discoMovilTexto(6)}. La música de la ceremonia puede ir aparte.` },
        { q: '¿Qué canción se pone en la entrada de una boda civil?', a: 'La que queráis. Funcionan bien las lentas y sin mucha letra: «A Thousand Years», «La vie en rose» en versión jazz o el «Canon» de Pachelbel. Elegid el trozo que mejor suena, no el principio.' },
        { q: '¿El DJ se ocupa también de la ceremonia?', a: 'Muchos sí. Hace falta un altavoz pequeño, micros y cuatro canciones: llegada, entrada, firma y salida. Preguntadlo al pedir precio.' },
        { q: '¿Hay música prohibida en una boda civil?', a: 'No. En una iglesia puede decidir el párroco. En una civil decidís vosotros, y quien la oficia solo os pedirá que no se alargue.' },
        { q: '¿Cuánto dura una ceremonia civil?', a: 'En un juzgado o un ayuntamiento, unos quince o veinte minutos. En una finca, con lecturas y votos, media hora. Más de cuarenta minutos al sol no lo aguanta nadie.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/10-errores-contratar-dj-boda">los errores al contratar DJ</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande filas={[
        { que: 'Solo el DJ, 4 horas: la fiesta', precio: rangoHoras(4) },
        { que: 'Solo el DJ, 6 horas: cóctel y fiesta', precio: rangoHoras(6) },
        { que: 'Solo el DJ, 8 horas: desde la ceremonia', precio: rangoHoras(8) },
        { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
      ]} fuentes={['xpeak', 'disco']}>
        <P><S>La ceremonia es lo que más cambia de un presupuesto a otro.</S> Pide que venga en una línea aparte.</P>
      </PreciosDj>
      <H2 id="canciones">Qué poner en cada momento</H2>
      <Lista color={C} filas={[
        { que: 'Llegada', como: 'Veinte minutos de música suave y sin estribillos: bossa, jazz, guitarra. La gente habla y se busca sitio.' },
        { que: 'Entrada', como: 'Una canción por persona que entra, o la misma para los dos. «A Thousand Years», «La vie en rose», el «Canon».' },
        { que: 'Firma', como: 'Instrumental. Dura más de lo que parece, entre testigos y fotos: dejad preparados cinco minutos.' },
        { que: 'Salida', como: 'Alegre desde el primer segundo. «Signed, Sealed, Delivered» empieza arriba y no hay que esperar.' },
        { que: 'Cóctel', como: 'Pop conocido en versiones tranquilas. Si alguien tiene que levantar la voz, está alta.' },
        { que: 'Primer baile', como: 'La vuestra. Dos minutos bastan, y a la mitad que entren los amigos.' },
      ]} />
      <FotoGrande foto={foto('djciv-2', 'Arco de flores rojas y telas lilas al final de un pasillo de boda', '50% 45%')} pie="El altavoz, detrás de las flores y apuntando a los invitados, no al arco." />
      <H2 id="sonido">Que se oigan los votos</H2>
      <Lista color={C} filas={[
        { que: 'Micro de solapa o de pie', como: 'En la mano tiembla, y las manos las necesitáis para los anillos.' },
        { que: 'Espuma en el micro', como: 'Al aire libre, una brisa suena como un camión.' },
        { que: 'El altavoz, a un lado', como: 'Delante de quien habla y nunca detrás. Detrás, pita.' },
        { que: 'Una prueba con voz', como: 'Diez segundos, con alguien sentado en la última fila que levante el pulgar.' },
      ]} />
      <H2 id="donde">Ayuntamiento, juzgado o finca</H2>
      <P>En el ayuntamiento y en el juzgado hay turno, y detrás de vosotros espera otra pareja. Preguntad si dejan poner música y llevad un altavoz pequeño con las canciones ya en orden.</P>
      <P>En una finca puede casaros el alcalde o un concejal en quien delegue, si acepta ir, o un notario en su zona. Lo dice el <A href={CODIGO}>Código Civil</A>. Si no puede ser, se firma entre semana y el sábado se hace la ceremonia con quien queráis: nadie va a notar la diferencia.</P>
    </GuiaRevista>
  );
}
