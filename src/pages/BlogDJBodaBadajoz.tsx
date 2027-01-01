import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DosRelojes from '@/components/blog-guia/DosRelojes';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=4452&k=ext';
const ELVAS = 'https://es.wikipedia.org/wiki/Elvas';

const path = '/blog/dj-bodas-badajoz';
const C = '#14532D';

export default function BlogDJBodaBadajoz() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Badajoz: precio 2027, calor y Portugal" h1="DJ para bodas en Badajoz: cuánto cuesta y qué hora es en Elvas"
      metaDesc="Cuánto cuesta un DJ para una boda en Badajoz en 2027, cómo no liarse con la hora si vienen invitados de Portugal y a qué hora empezar con este calor."
      entradilla="Al otro lado del puente es una hora menos. Si viene gente de Elvas, ponedlo en la invitación."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Badajoz' }]}
      foto={fotoCiudad('badajoz')!} color={C}
      pieza={<DosRelojes articulo={path} />}
      indice={[{ id: 'pieza', label: 'Dos relojes' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'portugal', label: 'Invitados de Portugal' }, { id: 'calor', label: 'El calor manda' }, { id: 'sitio', label: 'Ciudad, Mérida o dehesa' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'A qué hora empieza con sol', como: 'Si te propone montar a las cuatro en julio, que te diga dónde está la sombra.' },
            { que: 'Qué canciones portuguesas lleva', como: 'Pídele tres. Con una que canten ellos, la mesa de Elvas es la primera en levantarse.' },
            { que: 'Cómo enfría el equipo', como: 'Los amplificadores se apagan solos si se calientan. Sombra y aire por detrás.' },
            { que: 'Qué hora usa', como: 'Todo en hora española, escrito. También si él vive al otro lado.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7C2D12', indice: [{ id: 'calor-dj', label: 'Montar con cuarenta grados' }], contenido: <>
          <H2 id="calor-dj">Montar con cuarenta grados</H2>
          <P>Descarga a primera hora y vuelve por la tarde. Lo que dejes en la furgoneta al sol se recalienta, y el ordenador es lo primero que falla.</P>
          <P>Si cruzas a tocar a Portugal, pregunta antes qué papeles hacen falta para facturar allí y quién paga los derechos de la música. No es igual que aquí.</P>
          <Invitacion color="#7C2D12" titulo="Que te escriban las parejas de Badajoz" texto="Tu tarifa, tus sesiones y si también tocas en Portugal." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Badajoz?', a: respuestaPrecioBoda('badajoz') },
        { q: '¿Qué diferencia de hora hay entre Badajoz y Portugal?', a: 'Una hora menos en Portugal, todo el año. Cuando en Badajoz son las 18:00, en Elvas son las 17:00.' },
        { q: '¿Qué hora se pone en la invitación?', a: 'Las dos si vienen portugueses: «a las 18:00, las 17:00 en Portugal». Y en el autobús, la hora del sitio de donde sale.' },
        { q: '¿A qué hora se celebra una boda de verano en Badajoz?', a: 'A partir de las ocho, con el sol bajando. En julio la máxima media es de 34,8 grados.' },
        { q: '¿Qué música se pone si vienen portugueses?', a: 'Pop portugués que se baile y las de siempre en español, que allí se conocen. El fado, para la cena y bajito.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-salamanca">cómo se hace en Salamanca</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Badajoz</H2>
      <PreciosBodaCiudad ciudad="badajoz" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Badajoz con el precio publicado. <S>Las fincas quedan lejos unas de otras: pide que el viaje venga ya sumado.</S></P>
      </PreciosBodaCiudad>
      <H2 id="portugal">Invitados de Portugal</H2>
      <P><A href={ELVAS}>Elvas</A> está a diez kilómetros en línea recta. Los teléfonos cambian de hora solos cerca de la frontera, y a veces se equivocan de antena. Fiaos del papel.</P>
      <Lista color={C} filas={[
        { que: 'La invitación', como: 'Las dos horas juntas. Ocupa una línea y evita que media familia llegue con la novia ya dentro.' },
        { que: 'El autobús', como: 'Un cartel en el cristal con la hora de salida y «hora española» al lado.' },
        { que: 'Los discursos', como: 'Dos frases en portugués bastan. Ensayadlas con alguien de allí.' },
        { que: 'La música', como: 'Una tanda de tres canciones suyas a mitad de noche. Mejor juntas que repartidas.' },
      ]} />
      <FotoGrande foto={foto('djbad-2', 'La Puerta de Palmas de Badajoz, con sus dos torres redondas de piedra', '50% 50%')} pie="Puerta de Palmas, en Badajoz. Por aquí se salía hacia Portugal." />
      <H2 id="calor">El calor manda</H2>
      <P>En julio se ve el cielo despejado 20 días y casi no llueve. También se llega a 34,8 grados de máxima media, según <A href={CLIMA}>AEMET</A>, y eso es la media: hay tardes mucho peores.</P>
      <P>La noche se queda en 17,3 y es una maravilla. Así que todo se corre: ceremonia a las ocho, cena a las diez y media y baile hasta donde deje la finca.</P>
      <H2 id="sitio">Ciudad, Mérida o dehesa</H2>
      <Lista color={C} filas={[
        { que: 'Badajoz y alrededores', como: 'Fincas a pocos minutos y buena carretera. Lo más cómodo si viene gente de los dos lados.' },
        { que: 'Mérida', como: 'Piedra romana para las fotos. Para tocar cerca de un monumento hace falta permiso: se pide con meses.' },
        { que: 'Tierra de Barros', como: 'Viñas, olivos y naves grandes. Polvo en verano: el equipo, en alto y tapado.' },
        { que: 'Tentudía y la sierra', como: 'Más fresco y más curvas. Que nadie tenga que volver conduciendo.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>Mayo y octubre son los cómodos: 25,7 y 24,1 grados de máxima. En octubre ya llueve, 7 días de media. Septiembre sigue siendo verano, con 30,5.</P>
      <P>En enero hay niebla 10 días. Si os casáis entonces, la ceremonia a mediodía y los coches con tiempo.</P>
    </GuiaRevista>
  );
}
