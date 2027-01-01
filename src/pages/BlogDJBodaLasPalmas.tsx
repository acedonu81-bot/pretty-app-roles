import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SubeSobreLaNube from '@/components/blog-guia/SubeSobreLaNube';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=C649I&k=coo';
const ALISIO = 'https://es.wikipedia.org/wiki/Clima_de_Canarias';
const PICO = 'https://es.wikipedia.org/wiki/Pico_de_las_Nieves';

const path = '/blog/dj-bodas-las-palmas';
const C = '#1E4E79';

export default function BlogDJBodaLasPalmas() {
  return (
    <GuiaRevista
      path={path} titulo="DJ en Gran Canaria para bodas y eventos: precio 2027" h1="DJ en Gran Canaria para bodas y eventos: cuánto cuesta y dónde montar"
      metaDesc="Cuánto cuesta un DJ en Gran Canaria en 2027 para una boda, un cumpleaños o una fiesta de empresa, y qué cambia entre la playa, las medianías y la cumbre."
      entradilla="En la misma isla y a la misma hora puede haber sol, niebla y otra vez sol. Mira en cuál os casáis."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Las Palmas' }]}
      foto={fotoCiudad('las-palmas')!} color={C}
      pieza={<SubeSobreLaNube articulo={path} />}
      indice={[{ id: 'pieza', label: 'Sube sobre la nube' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sitio', label: 'Playa, medianías o cumbre' }, { id: 'viento', label: 'El viento' }, { id: 'eventos', label: 'Si no es una boda' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Buscas DJ o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si vive en la isla', como: 'Si viene de otra o de la Península, el avión, el hotel y el equipo alquilado van en la cuenta.' },
            { que: 'Cómo sujeta el equipo', como: 'Trípodes con peso y nada colgado a lo alto. En el sur sopla muchas tardes.' },
            { que: 'Qué idiomas habla', como: 'Si la mitad viene de fuera, que presente en español y en inglés sin leer.' },
            { que: 'Dónde enchufa', como: 'En fincas altas la corriente llega justa. Que pregunte la potencia y pida un generador a tiempo.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'salitre', label: 'Cuidar el equipo del salitre' }], contenido: <>
          <H2 id="salitre">Cuidar el equipo del salitre</H2>
          <P>Lo que montes junto al mar se limpia esa misma noche. Un paño apenas húmedo, secar bien y conectores al aire antes de cerrar las cajas.</P>
          <P>Si subes a la cumbre, deja el equipo cerrado hasta que se temple. Y calcula el doble de tiempo que dice el mapa: son curvas.</P>
          <Invitacion color="#9A3412" titulo="Que te escriban en Gran Canaria" texto="Tu tarifa, tus sesiones y si llevas equipo propio en la isla." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Gran Canaria?', a: respuestaPrecioBoda('las-palmas') },
        { q: '¿Y un DJ para un cumpleaños o una fiesta de empresa?', a: 'La tarifa por hora es la misma que la de una boda. Cambian las horas: con tres o cuatro basta, así que el total baja.' },
        { q: '¿Se puede poner música en la playa?', a: 'Con permiso. Preguntad en el ayuntamiento antes de contratar a nadie y tened un sitio cerrado de reserva. Los hoteles de costa suelen tener su propia zona.' },
        { q: '¿Hace falta plan para la lluvia?', a: 'En la costa, casi nunca en verano. En el norte y en la zona de nubes lo que moja es la niebla: una carpa con lados lo arregla.' },
        { q: '¿Puede venir un DJ de la Península?', a: 'Sí, y alquilar allí los altavoces. Sale a cuenta si es alguien que queréis mucho. Si no, buscad en la isla.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-mallorca">cómo se hace en Mallorca</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ en Gran Canaria</H2>
      <PreciosBodaCiudad ciudad="las-palmas" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Gran Canaria con el precio publicado. <S>Para un evento de tres o cuatro horas, divide: la tarifa va por hora.</S></P>
      </PreciosBodaCiudad>
      <H2 id="sitio">Playa, medianías o cumbre</H2>
      <P>El alisio llega húmedo y se queda atascado contra la montaña. Por eso hay más humedad <A href={ALISIO}>entre los 600 y los 1.200 metros</A>, y por encima se abre. El <A href={PICO}>Pico de las Nieves</A> está a 1.949.</P>
      <Lista color={C} filas={[
        { que: 'Las Palmas y Vegueta', como: 'Patios y hoteles. Vecinos al lado: pedid por escrito hasta qué hora se puede en el patio.' },
        { que: 'Maspalomas y Meloneras', como: 'Jardines de hotel y sol casi seguro. Muchos hoteles tienen su técnico; que hable con vuestro DJ.' },
        { que: 'Agaete y el noroeste', como: 'Fincas con palmeras frente al mar. El viento entra de lado y se lleva los papeles del discurso.' },
        { que: 'Tejeda y la cumbre', como: 'La vista más bonita de la isla y la noche más fría. Estufas, mantas y cena dentro.' },
      ]} />
      <FotoGrande foto={foto('djlpa-2', 'Atardecer en la playa de Las Canteras, con el sol entre nubes sobre el mar', '50% 60%')} pie="Atardecer en Las Canteras. Para la ceremonia, media hora antes de esta luz." />
      <H2 id="viento">El viento</H2>
      <P>Es lo que más equipos tira. Ni pancartas ni telones altos, los altavoces con peso en la base y la mesa del DJ pegada a una pared.</P>
      <P>El micrófono de la ceremonia, con espuma. Haced la prueba a la misma hora el día de antes: a las cinco y a las siete no sopla igual.</P>
      <H2 id="eventos">Si no es una boda</H2>
      <Lista color={C} filas={[
        { que: 'Cumpleaños en casa', como: 'Dos altavoces y cuatro horas. Avisad a los vecinos y acabad cuando dijisteis.' },
        { que: 'Fiesta de empresa', como: 'Música baja mientras se habla y media hora fuerte al final. Que el micro lo pruebe quien va a dar el discurso.' },
        { que: 'Hotel o terraza', como: 'Música de tarde, sin cortes y sin gritar por el micro. Cerrad con el local quién paga los derechos de autor.' },
      ]} />
      <H2 id="fechas">Las fechas</H2>
      <P>En la costa da igual el mes: la máxima media va de 20,8 grados en enero a 27,5 en agosto, y en junio, julio y agosto no llueve casi nunca. Son datos de <A href={CLIMA}>AEMET</A>, en el aeropuerto.</P>
      <P>La noche más fresca del año baja a 15 grados de media junto al mar. Por eso en enero se puede cenar fuera con una chaqueta, mientras en la Península ni se plantea.</P>
    </GuiaRevista>
  );
}
