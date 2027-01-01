import { IdCard, Search } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ComoSeLlamaba from '@/components/blog-guia/ComoSeLlamaba';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaOficio } from '@/data/preciosOficios';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8025&k=val';

const path = '/blog/precio-azafatas-alicante';
const C = '#9A3412';

export default function BlogPrecioAzafatasAlicante() {
  return (
    <GuiaRevista
      path={path} titulo="Azafatas para eventos en Alicante: precio 2027 y cuántas pedir" h1="Azafatas para eventos en Alicante: cuánto cuestan y qué pedirles"
      metaDesc="Cuánto cuesta una azafata para eventos, ferias y bodas en Alicante en 2027, qué idiomas pedir en la costa, cuántas hacen falta y cómo aguantar el calor."
      entradilla="Recibir bien es acordarse de la gente. Prueba con cinco caras y siete segundos."
      publicada="2026-06-14" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Azafatas"
      migas={[{ nombre: 'Azafatas', href: '/contratar-azafata' }, { nombre: 'Alicante' }]}
      foto={fotoCiudad('alicante')!} color={C}
      pieza={<ComoSeLlamaba articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cómo se llamaba?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'nombre', label: 'Recibir por el nombre' }, { id: 'donde', label: 'Feria, hotel o boda' }, { id: 'idiomas', label: 'Los idiomas' }, { id: 'calor', label: 'El calor' }]}
      pregunta="¿Buscas azafatas o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco azafatas', Icon: Search, color: C, indice: [{ id: 'encargo', label: 'El encargo, en cuatro líneas' }], contenido: <>
          <H2 id="encargo">El encargo, en cuatro líneas</H2>
      <Lista color={C} filas={[
        { que: 'Qué hacen', como: 'Recibir, repartir, acompañar o vender. Son trabajos distintos y no todo el mundo vale para todos.' },
        { que: 'Dónde están de pie', como: 'A la sombra, al sol o con aire acondicionado. Cambia la ropa y los descansos.' },
        { que: 'Quién es importante', como: 'Cinco fotos con nombre y cargo, la víspera. Que no le pidan la invitación al alcalde.' },
        { que: 'Cuándo descansan', como: 'Diez minutos cada dos horas, por turnos. Se nota en la cara a las seis de la tarde.' },
      ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Ves a quien trabaja por la zona y les escribes." boton="Ver personal en Alicante" href="/contratar-staff/alicante" />
        </> },
        { id: 'soy', titulo: 'Soy azafata', Icon: IdCard, color: '#0E5A6B', indice: [{ id: 'memoria', label: 'Un truco para los nombres' }], contenido: <>
          <H2 id="memoria">Un truco para los nombres</H2>
          <P>Repite el nombre en voz alta nada más oírlo: «Encantada, Vicent». Y únelo a algo que veas, las gafas o la barba. Con eso sube mucho lo que recuerdas al rato.</P>
          <P>Pide la lista con fotos el día antes y estúdiatela en el autobús. Cuando saludas por su nombre a alguien que no te conoce, el cliente pregunta quién eres.</P>
          <Invitacion color={"#0E5A6B"} titulo="Enseña los idiomas que hablas" texto="Tu tarifa, tu zona y los días libres." boton="Crear mi perfil" href="/auth?mode=register&role=azafata" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobran las azafatas de eventos en Alicante?', a: respuestaOficio('azafatas', 'Alicante') },
        { q: '¿Cuántas azafatas hacen falta?', a: 'Una por cada setenta u ochenta invitados que lleguen a la vez, y siempre dos como mínimo. Si una se va al baño, la puerta no se queda sola.' },
        { q: '¿Qué idiomas conviene pedir?', a: 'Inglés para casi todo. En actos con residentes de la costa, también francés, alemán o neerlandés. Y valenciano si el acto es del ayuntamiento o de la Generalitat.' },
        { q: '¿Quién pone el uniforme?', a: 'Lo normal es que lo ponga quien contrata si quiere uno concreto. Si vale con ir de negro, dilo y cada una trae lo suyo.' },
        { q: '¿Con cuánto tiempo las reservo?', a: 'Tres o cuatro semanas. Para Hogueras, en junio, y para los sábados de verano, dos meses.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-azafatas-eventos-espana">los precios de azafatas en toda España</A> o mira <A href="/blog/como-trabajar-de-azafata-de-eventos">cómo trabajar de azafata de eventos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta una azafata en Alicante</H2>
      <div className="mb-8"><PreciosOficio oficio="azafatas" grande /></div>
      <P>Son tarifas de toda España, porque de Alicante aún no hay bastantes publicadas. <S>Pregunta si el precio cambia en domingo o de noche.</S></P>
      <H2 id="nombre">Recibir por el nombre</H2>
      <P>Nadie pide que se aprendan doscientos. Con diez basta: quien paga, quien habla, quien viene de lejos y quien se enfada si no le reconocen.</P>
      <Lista color={C} filas={[
        { que: 'Una hoja con fotos', como: 'Cara, nombre, cargo y qué mesa. Una sola hoja, que quepa en la mano.' },
        { que: 'Cómo se pronuncia', como: 'Los apellidos extranjeros, escritos como suenan. Evita el momento de mirar la tarjeta y callarse.' },
        { que: 'Quién avisa', como: 'Cuando llega el importante, una acompaña y otra escribe al organizador.' },
      ]} />
      <FotoGrande foto={foto('azali-2', 'Acreditaciones de un congreso colgadas de sus cordones azules', '50% 50%')} pie="La tarjeta es para los demás. Quien recibe ya debería saberse el nombre." />
      <H2 id="donde">Feria, hotel o boda</H2>
      <Lista color={C} filas={[
        { que: 'En la feria', como: 'El recinto está junto al aeropuerto, ya en término de Elche. Sin coche se llega mal, así que arregla el transporte.' },
        { que: 'En un hotel de la playa', como: 'Hay huéspedes que no son de tu acto. Hace falta una persona en el ascensor, no solo en la sala.' },
        { que: 'En el puerto o un barco', como: 'Suela de goma y una lista impresa. Una vez que zarpa, ya no llega nadie.' },
        { que: 'En una boda', como: 'Entrada, abanicos y autobús de vuelta. Con dos personas se arregla.' },
      ]} />
      <H2 id="idiomas">Los idiomas</H2>
      <P>En la costa viven miles de personas de media Europa. Un acto de una inmobiliaria o de una clínica puede tener más invitados de fuera que de aquí. Mira la lista antes de pedir «inglés» por costumbre.</P>
      <P>Y pruébalo. Una llamada de dos minutos en ese idioma, explicando cómo llegar al baño y a qué hora es el café, aclara más que cualquier título.</P>
      <H2 id="calor">El calor</H2>
      <P>Julio y agosto pasan de 30 grados de máxima media, con noches de 21, según <A href={CLIMA}>AEMET</A>. De pie al sol con chaqueta nadie sonríe más de una hora.</P>
      <P>Sombra en la puerta, agua a mano y turnos de media hora si están fuera. Septiembre y octubre son mucho más amables: 28 y 25 grados. Llueve poco, unos 37 días en todo el año.</P>
    </GuiaRevista>
  );
}
