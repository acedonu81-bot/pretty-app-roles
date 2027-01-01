import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElUltimoBarco from '@/components/blog-guia/ElUltimoBarco';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=1109&k=can';

const path = '/blog/dj-bodas-santander';
const C = '#0B4F6C';

export default function BlogDJBodaSantander() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Santander: precio 2027 y plan de vuelta" h1="DJ para bodas en Santander: cuánto cuesta y a qué hora se corta la música"
      metaDesc="Cuánto cuesta un DJ para una boda en Santander en 2027, cuándo poner la última canción si hay barco o autobús y qué hacer los días de lluvia."
      entradilla="Una boda con barco acaba cuando sale el barco. El DJ tiene que saberlo antes que nadie."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Santander' }]}
      foto={fotoCiudad('santander')!} color={C}
      pieza={<ElUltimoBarco articulo={path} />}
      indice={[{ id: 'pieza', label: 'El último barco' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'vuelta', label: 'La vuelta' }, { id: 'sitio', label: 'Ciudad, playa o valles' }, { id: 'lluvia', label: 'La lluvia' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'A qué hora pone la última', como: 'Con barco o autobús, tres cuartos de hora antes de que salga. Que lo sepa él y que lo sepa el camarero.' },
            { que: 'Cómo avisa de que se acaba', como: '«Quedan dos» funciona. Encender la luz de golpe, no.' },
            { que: 'Si tiene plan para dentro', como: 'En Santander llueve 124 días al año. El salón tiene que estar cableado desde la mañana.' },
            { que: 'Hasta dónde va', como: 'A Potes hay casi hora y media, y al final son curvas. Pregunta si se queda a dormir.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Santander" href="/contratar-dj/santander" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#3F4A1E', indice: [{ id: 'ultima', label: 'Practica el final' }], contenido: <>
          <H2 id="ultima">Practica el final</H2>
          <P>Todo el mundo ensaya cómo empezar y casi nadie cómo acabar. Ten tres finales preparados: uno de veinte minutos, uno de diez y uno de una canción, por si el autobús se adelanta.</P>
          <P>Pide el teléfono del conductor. Si llega tarde, tú decides si la gente espera bailando o mirando la carretera.</P>
          <Invitacion color="#3F4A1E" titulo="Que te escriban las parejas de Cantabria" texto="Tu tarifa, tus sesiones y hasta qué valle vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Santander?', a: respuestaPrecioBoda('santander') },
        { q: '¿Se puede ir a la boda en barco?', a: 'Sí. Hay lanchas que cruzan la bahía hacia Pedreña y Somo, y se alquilan para bodas. Hablad antes de la hora de vuelta y de qué pasa si hay mala mar.' },
        { q: '¿A qué hora se pone la última canción si hay autobús?', a: 'Unos cuarenta y cinco minutos antes de que salga el último. Entre el guardarropa, el baño y las despedidas, la gente tarda eso en moverse.' },
        { q: '¿En qué mes llueve menos en Santander?', a: 'Julio, con algo más de siete días. Junio y agosto andan muy cerca. Ningún mes baja de ahí, así que la carpa o el salón van siempre en el plan.' },
        { q: '¿Se puede celebrar una boda en la playa?', a: 'La playa es dominio público: hace falta permiso, y montar sonido casi nunca se autoriza. Lo que sí se hace mucho es casarse en un sitio que da a ella.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-bilbao">cómo se hace en Bilbao</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Santander</H2>
      <PreciosBodaCiudad ciudad="santander" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Cantabria con el precio publicado. <S>Si la fiesta acaba a una hora fija por el barco, no pagues horas que no vas a usar.</S></P>
      </PreciosBodaCiudad>
      <H2 id="vuelta">La vuelta</H2>
      <P>Las <A href="https://www.losreginas.com/">lanchas de Los Reginas</A> cruzan la bahía todos los días y también hacen bodas. Llegar en una es de las mejores entradas que se pueden hacer. Volver pide más cabeza.</P>
      <Lista color={C} filas={[
        { que: 'Dos salidas', como: 'Una a medianoche para los mayores y otra al final. Nadie se siente atrapado.' },
        { que: 'La última canción, antes', como: 'Cuarenta y cinco minutos. En la pieza de arriba se ve por qué.' },
        { que: 'Alguien en el muelle', como: 'Con la lista en la mano. Siempre falta uno, y siempre está en el baño.' },
        { que: 'Un taxi apuntado', como: 'El número de dos compañías, en un cartel al lado del guardarropa.' },
      ]} />
      <FotoGrande foto={foto('djsnt-2', 'Una lancha roja de pasajeros amarrada en Santander', '50% 55%')} pie="Con esto cruzan la bahía. De noche y con ochenta invitados, mejor contratada que improvisada." />
      <H2 id="sitio">Ciudad, playa o valles</H2>
      <Lista color={C} filas={[
        { que: 'El Sardinero y el centro', como: 'Hoteles con salón y vecinos encima. Sonido moderado y hora de cierre en el contrato.' },
        { que: 'La Magdalena y la costa', como: 'Vistas enormes y viento. Nada que pese menos de dos kilos se queda donde lo pones.' },
        { que: 'Pedreña, Somo y Liencres', como: 'Prados sobre el mar. Mira el camino de noche: muchos no tienen luz.' },
        { que: 'Liébana y los Valles Pasiegos', como: 'Casonas y silencio. Poca cobertura, así que la música va guardada en el ordenador.' },
      ]} />
      <H2 id="lluvia">La lluvia</H2>
      <P>Son 124 días al año, según <A href={CLIMA}>AEMET</A>, y en verano no se libra: entre siete y nueve cada mes. La diferencia es que en julio suele ser un rato.</P>
      <P>Por eso el cóctel se monta medio dentro y medio fuera desde el principio. Si hay que moverse, son diez pasos. El DJ, con un altavoz en cada lado, solo cambia de mando.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Julio y agosto son los más cálidos, con máximas de 24 grados y noches de 16. Se baila muy bien y nadie se derrite, pero hace falta una chaqueta.</P>
      <P>La Semana Grande cae alrededor del 25 de julio, por Santiago. Hoteles llenos, tráfico y fuegos artificiales. Si os casáis ese fin de semana, avisad a los invitados en enero.</P>
    </GuiaRevista>
  );
}
