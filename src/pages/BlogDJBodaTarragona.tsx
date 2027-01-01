import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LevantaElCastell from '@/components/blog-guia/LevantaElCastell';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=0016A&k=cat';
const CONCURS = 'https://www.catalannews.com/things-to-do/item/catalonias-biggest-human-tower-competition-returns-this-weekend';

const path = '/blog/dj-bodas-tarragona';
const C = '#991B1B';

export default function BlogDJBodaTarragona() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Tarragona: precio 2027 y castellers" h1="DJ para bodas en Tarragona: cuánto cuesta y cómo encajar un castell"
      metaDesc="Cuánto cuesta un DJ para una boda en Tarragona en 2027, qué necesita una colla castellera en vuestra boda y qué cambia entre costa, Priorat y ciudad."
      entradilla="Un castell se hace sin prisa y se acaba abajo. Con la música de una boda pasa lo mismo."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Tarragona' }]}
      foto={fotoCiudad('tarragona')!} color={C}
      pieza={<LevantaElCastell articulo={path} />}
      indice={[{ id: 'pieza', label: 'Levanta el castell' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'colla', label: 'Una colla en la boda' }, { id: 'subir', label: 'Subir la noche por pisos' }, { id: 'sitio', label: 'Costa, Priorat o ciudad' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Cómo empieza la noche', como: 'Si te dice que de golpe con lo más fuerte, mala señal. Que te cuente la primera media hora.' },
            { que: 'Si ha trabajado con gralles', como: 'Son cortas, agudas y no llevan enchufe. El DJ se calla y no pone nada debajo.' },
            { que: 'A qué hora recoge', como: 'El contrato acaba cuando el equipo está cargado. Pregunta si la finca cobra esa hora.' },
            { que: 'En qué idiomas presenta', como: 'Catalán, castellano o los dos. Y si vienen de fuera, un tercero.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Tarragona" href="/contratar-dj/tarragona" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E40AF', indice: [{ id: 'silencio', label: 'Mientras suben' }], contenido: <>
          <H2 id="silencio">Mientras suben</H2>
          <P>La colla no quiere música: quiere oír a quien manda desde el suelo. Baja a cero en cuanto se junte la pinya y no toques nada hasta que el último esté abajo.</P>
          <P>Entonces sí. Aplausos, tres segundos y una que conozcan todos. Lleva el equipo lejos de la base: cuando se abre, ocupa mucho más de lo que parece.</P>
          <Invitacion color="#1E40AF" titulo="Que te escriban las parejas de Tarragona" texto="Tu tarifa, tus sesiones y los idiomas en que presentas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Tarragona?', a: respuestaPrecioBoda('tarragona') },
        { q: '¿Se puede llevar una colla castellera a una boda?', a: 'Sí, muchas colles hacen actuaciones para fuera de las fiestas. Escribidles con meses, diciendo el sitio y la hora. Necesitan suelo firme y llano y espacio alrededor.' },
        { q: '¿Cuándo se hace el castell en una boda?', a: 'Al salir de la ceremonia o al empezar el aperitivo. Con luz de día y antes de la barra. Después de cenar, ni hablar.' },
        { q: '¿Pueden subir los novios?', a: 'En la base, sí, si la colla quiere y os dice cómo poneros. Más arriba no: es gente que ensaya todo el año.' },
        { q: '¿Qué mes es mejor para casarse en Tarragona?', a: 'Junio y septiembre. En julio hay 2 días de lluvia de media y en octubre, 6. En mayo se está bien, con 22 grados de máxima.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-castellon">cómo se hace en Castellón</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Tarragona</H2>
      <PreciosBodaCiudad ciudad="tarragona" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Tarragona con el precio publicado. <S>La colla se habla aparte y directamente con ella: cada una tiene sus condiciones.</S></P>
      </PreciosBodaCiudad>
      <H2 id="colla">Una colla en la boda</H2>
      <P>Aquí el castell no es un adorno. En Tarragona se celebra cada dos años, el primer fin de semana de octubre, <A href={CONCURS}>el mayor concurso de castells</A>. La última edición fue en 2026, así que 2027 es un año con otoño más tranquilo.</P>
      <Lista color={C} filas={[
        { que: 'El suelo', como: 'Llano y firme. Césped mojado, grava o adoquín suelto no sirven. Mandadles una foto.' },
        { que: 'El sitio libre', como: 'Arriba, sin ramas ni cables. Abajo, un corro grande: la base crece cuando los invitados ayudan.' },
        { que: 'La hora', como: 'Una fija, y se respeta. Llegan juntos, calientan y suben. No pueden esperar a que acaben las fotos.' },
        { que: 'La música', como: 'Ninguna. Solo las gralles, que avisan a los de abajo de en qué momento va el castell.' },
      ]} />
      <FotoGrande foto={foto('djtar-2', 'Castell visto de cerca con los castellers agarrados por los hombros y la pinya debajo', '50% 45%')} pie="Concurs de Tarragona de 2026. Fíjate en la base: los de abajo son tan importantes como la niña de arriba." />
      <H2 id="subir">Subir la noche por pisos</H2>
      <Lista color={C} filas={[
        { que: 'La base', como: 'Aperitivo y cena con música que nadie nota. Si alguien pregunta qué suena, está demasiado alta.' },
        { que: 'El tronco', como: 'La primera media hora de baile es para los mayores. Son los que se van antes y los que más agradecen.' },
        { que: 'Arriba', como: 'Lo más fuerte, entre la una y las tres. Media hora seguida sin hablar por el micro.' },
        { que: 'Bajar', como: 'Tres canciones para ir aflojando y una última que se cante abrazados. Cortar en lo más alto deja a la gente enfadada en el aparcamiento.' },
      ]} />
      <H2 id="sitio">Costa, Priorat o ciudad</H2>
      <Lista color={C} filas={[
        { que: 'Salou y Cambrils', como: 'Hoteles con gente durmiendo encima. La fiesta larga va en sala cerrada, no en la terraza.' },
        { que: 'Priorat y Montsant', como: 'Bodegas y masías en cuesta. Poca cobertura y carretera estrecha: autobús para los invitados.' },
        { que: 'Delta del Ebro', como: 'Horizonte y mosquitos. Repelente en las mesas y focos lejos de la comida.' },
        { que: 'Tarragona capital', como: 'Piedra romana y calles cortadas. Pregunta a qué hora puede entrar la furgoneta.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>La máxima media en el aeropuerto de Reus es de 29,4 grados en agosto y 26,3 en septiembre, según <A href={CLIMA}>AEMET</A>. En mayo y en octubre, 22.</P>
      <P>Evitad los días alrededor del 23 de septiembre si os casáis en la capital: son las fiestas de Santa Tecla y las colles tienen la agenda llena.</P>
    </GuiaRevista>
  );
}
