import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TocaLasVieiras from '@/components/blog-guia/TocaLasVieiras';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=1495&k=gal';

const path = '/blog/dj-bodas-vigo';
const C = '#0F766E';

export default function BlogDJBodaVigo() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Vigo: precio 2027, pazos y rías" h1="DJ para bodas en Vigo: cuánto cuesta y cuándo salen las pandeteras"
      metaDesc="Cuánto cuesta un DJ para una boda en Vigo en 2027, cómo se mezcla con gaitas y pandeteras y qué cambia entre un pazo, la ría y un salón."
      entradilla="En una boda de Vigo siempre hay alguien que sabe tocar. Pon la base y coge tú las conchas."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Vigo' }]}
      foto={fotoCiudad('vigo')!} color={C}
      pieza={<TocaLasVieiras articulo={path} />}
      indice={[{ id: 'pieza', label: 'Toca las vieiras' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'pandereta', label: 'Cuando tocan los invitados' }, { id: 'sitio', label: 'Pazo, ría o salón' }, { id: 'lluvia', label: 'La lluvia, con números' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si deja tocar a la gente', como: 'Hay quien no suelta el micro. Mejor saberlo antes de que llegue la tía con la pandereta.' },
            { que: 'Qué lleva de música gallega', como: 'Que te ponga dos ejemplos. Con «algo de gaitas» no basta.' },
            { que: 'Si ha estado en ese pazo', como: 'Dónde se enchufa, por dónde se entra y a qué hora se quejan los vecinos.' },
            { que: 'Qué hace si llueve', como: 'Quieres un plan con hora y sitio.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9D174D', indice: [{ id: 'juntos', label: 'Pinchar con pandereteiras' }], contenido: <>
          <H2 id="juntos">Pinchar con pandereteiras</H2>
          <P>Una muiñeira va en seis por ocho y tu sesión en cuatro por cuatro. No las mezcles: para, déjalas solas y vuelve cuando acaben.</P>
          <P>Si quieren tocar encima de ti, baja a una base sencilla, sin voces y sin demasiados platos. Un micro a un metro, abierto poco a poco. El resto lo hacen ellas.</P>
          <Invitacion color="#9D174D" titulo="Que te escriban las parejas de Vigo" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Vigo?', a: respuestaPrecioBoda('vigo') },
        { q: '¿Se puede combinar DJ con gaiteros?', a: 'Sí, y se reparten bien: gaitas a la salida de la ceremonia y en la entrada al banquete, DJ desde el café. Que los dos sepan a qué hora acaba uno y empieza el otro.' },
        { q: '¿Llueve mucho en Vigo en verano?', a: 'En julio y agosto, unos 5 días al mes de media, según AEMET. En mayo son más de 12 y en octubre, 13. Un plan de interior hace falta todo el año.' },
        { q: '¿Hasta qué hora puede haber música?', a: 'Lo marca la licencia del sitio. En un pazo con casas cerca, pregunta a qué hora hay que bajar y a qué hora hay que apagar: no es la misma.' },
        { q: '¿Con cuánta antelación se reserva?', a: 'Para un sábado de junio a septiembre, entre seis meses y un año. Para un viernes o para el invierno, con dos o tres meses se encuentra.' },
      ]}
      sigue={<>Sigue con <A href="/blog/dj-bodas-a-coruna">la boda con viento, en A Coruña</A> o mira <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Vigo</H2>
      <PreciosBodaCiudad ciudad="vigo" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Vigo con el precio publicado. <S>Compara siempre con las mismas horas y con el mismo equipo.</S></P>
      </PreciosBodaCiudad>
      <H2 id="pandereta">Cuando tocan los invitados</H2>
      <P>Las <A href="https://gl.wikipedia.org/wiki/Cunchas_(instrumento_musical)">conchas</A> son un instrumento de verdad en Galicia: dos vieiras que se frotan por las estrías. Ocupan un bolsillo y hacen ruido de sobra para una sala.</P>
      <Lista color={C} filas={[
        { que: 'Un cesto en la entrada', como: 'Veinte pares de conchas limpias y dos panderetas. Mejor recuerdo que una bolsa de peladillas.' },
        { que: 'Un momento pactado', como: 'Después del postre y antes de abrir la pista. Diez minutos y a mano el micro.' },
        { que: 'Alguien que empiece', como: 'Una prima que sepa. Cuando una persona toca bien, las demás la siguen.' },
      ]} />
      <FotoGrande foto={foto('djvig-2', 'Una fiesta de boda de noche al aire libre, con bombillas, músicos y los invitados alrededor', '50% 60%')} pie="Con los músicos a la misma altura que la gente, la pista se hace sola alrededor." />
      <H2 id="sitio">Pazo, ría o salón</H2>
      <Lista color={C} filas={[
        { que: 'Un pazo', como: 'Hacia Nigrán, Mos o el Condado. Piedra, jardín y una sala donde no siempre caben todos: pregunta cuántos entran dentro si llueve.' },
        { que: 'Frente a la ría', como: 'De Cangas a Baiona. Humedad por la noche: el equipo, tapado, y una caja con mantas junto a la pista.' },
        { que: 'Un salón', como: 'Fácil para montar y con luz de sobra. Pide verlo de noche, que es como lo vais a usar.' },
      ]} />
      <H2 id="lluvia">La lluvia, con números</H2>
      <P>En el aeropuerto de Vigo llueve de media 5 días en julio y 4,7 en agosto. En mayo son 12,4 y en octubre 13,1, según <A href={CLIMA}>AEMET</A>. Dos de cada cinco días en primavera.</P>
      <P>Una carpa con suelo y laterales os deja decidir el mismo día. Una sin suelo, sobre césped mojado, acaba con los zapatos en la mano.</P>
    </GuiaRevista>
  );
}
