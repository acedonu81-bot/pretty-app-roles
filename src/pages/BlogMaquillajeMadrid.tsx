import { Brush, Heart } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import VeintePintalabios from '@/components/blog-guia/VeintePintalabios';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { MAQUILLAJE, NOVIA_MADRID, respuestaNoviaInvitadaMadrid, respuestaOficio } from '@/data/preciosOficios';

const path = '/blog/maquillaje-eventos-madrid';
const C = '#9D174D';

export default function BlogMaquillajeMadrid() {
  return (
    <GuiaRevista
      path={path} titulo="Precio del maquillaje de novia en Madrid 2027: 20 salones comparados" h1="Maquillaje de novia y de eventos en Madrid: lo que cobran veinte salones"
      metaDesc="Lo que cobran veinte salones de Madrid por maquillar a una novia en 2027, cuánto cuesta la prueba, qué va aparte y qué preguntar antes de reservar."
      entradilla="Por el mismo encargo, maquillar a una novia, el salón que más cobra pide siete veces más que el que menos. Esto es lo que hay en medio."
      publicada="2026-03-11" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Maquillaje"
      migas={[{ nombre: 'Contratar maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Madrid' }]}
      foto={foto('maqmad-2', 'Una maquilladora le retoca los labios a una novia', '50% 25%')} color={C}
      pieza={<VeintePintalabios articulo={path} />}
      indice={[{ id: 'pieza', label: 'Veinte salones' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'prueba', label: 'La prueba' }, { id: 'casa', label: 'En el salón o en tu casa' }, { id: 'evento', label: 'No es una boda' }]}
      pregunta="¿Te maquillan o maquillas?"
      caminos={[
        { id: 'novia', titulo: 'Busco maquilladora', Icon: Heart, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntar' }], contenido: <>
          <H2 id="preguntar">Qué preguntar antes de reservar</H2>
          <Lista color={C} filas={[
            { que: 'Cuántas haces ese día', como: 'En mayo y junio hay quien maquilla a tres novias. Pregunta si la tuya es la primera, la última o la única.' },
            { que: 'Qué va dentro', como: 'Pestañas, retoque antes del baile y desplazamiento. Que te lo escriba en el mismo mensaje del precio.' },
            { que: 'Fotos con flash', como: 'Pide ver una foto de boda hecha por el fotógrafo, no una suya con el móvil y buena luz.' },
            { que: 'Y si te pones mala', como: 'Lo importante es que tenga a alguien que la cubra. Apunta también ese nombre.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántas sois" texto="Las maquilladoras que tienen libre esa fecha te contestan con su precio." boton="Ver maquilladoras en Madrid" href="/contratar-maquillaje/madrid" />
        </> },
        { id: 'pro', titulo: 'Soy maquilladora', Icon: Brush, color: '#0F766E', indice: [{ id: 'tarifa', label: 'Poner tu tarifa en Madrid' }], contenido: <>
          <H2 id="tarifa">Poner tu tarifa en Madrid</H2>
          <P>Con veinte precios delante, el tuyo se entiende solo. Si estás por debajo de la mitad, di por qué: estás empezando o maquillas en tu estudio. Si estás por encima, enseña el trabajo que lo explica.</P>
          <P>Separa siempre tres líneas: el maquillaje, la prueba y el viaje. Quien ve un solo número grande no sabe qué está comparando y se va al más bajo.</P>
          <Invitacion color="#0F766E" titulo="Enseña tu trabajo y tu precio" texto="Un perfil con tus fotos, tu tarifa y las zonas a las que vas." boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta el maquillaje de novia en Madrid?', a: respuestaOficio('maquillaje', 'Madrid') },
        { q: '¿Cuánto cuesta la prueba de maquillaje?', a: `Aparte, entre ${MAQUILLAJE.prueba.replace('-', ' y ')}, según los salones que la publican en Fresha. Algunos la descuentan si luego reservas la boda: pregúntalo antes de pagarla.` },
        { q: '¿Es distinto el precio de novia y el de invitada?', a: respuestaNoviaInvitadaMadrid },
        { q: '¿Con cuánta antelación hay que reservar?', a: 'Para un sábado de mayo, junio o septiembre, en cuanto tengas fecha y sitio. Para una cena de empresa o una sesión de fotos entre semana suele bastar con dos o tres semanas.' },
        { q: '¿Cuánto dura el maquillaje de una novia?', a: 'Una hora larga, sin contar el peinado. Deja un rato más por si algo no te convence y hay que cambiarlo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía de maquillaje de novia</A> o mira <A href="/blog/maquilladora-para-eventos-precio">los precios para otros eventos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Madrid</H2>
      <PreciosOficio oficio="maquillaje" ciudad="Madrid" grande />
      <Cifra n={`${NOVIA_MADRID[0]}-${NOVIA_MADRID[NOVIA_MADRID.length - 1]} €`} color={C}>Es la distancia entre el salón más barato y el más caro de los {NOVIA_MADRID.length}. Los dos publican lo mismo: «maquillaje de novia».</Cifra>
      <P>La diferencia no está en las brochas. Está en <S>el tiempo que te dedican y en las novias que han maquillado ya</S>. Un salón de barrio te hace un hueco entre dos clientas. Quien vive de las bodas se guarda la mañana entera para ti.</P>
      <H2 id="prueba">La prueba no es un capricho</H2>
      <P>Es el día en que puedes decir que no te gusta. En la boda, ya no.</P>
      <Lista color={C} filas={[
        { que: 'Cuándo', como: 'Entre uno y dos meses antes, con el vestido elegido. Si vas más morena o más pálida el día de la boda, el tono cambia.' },
        { que: 'Cómo', como: 'Con una camiseta blanca y el pelo recogido parecido. Y sin otra cosa que hacer después: tienes que llevarlo puesto toda la tarde.' },
        { que: 'Qué mirar', como: 'Hazte fotos en la calle, en casa y con flash. A las seis horas vuelve a mirarte: ahí está la verdad.' },
      ]} />
      <FotoGrande foto={foto('maqmad-3', 'Una novia con los ojos cerrados mientras le pintan los labios', '50% 35%')} pie="Los labios, lo último: te da tiempo a desayunar." />
      <H2 id="casa">En el salón o en tu casa</H2>
      <P>Los precios de arriba son en el salón. Si va a tu casa o al hotel, suma el viaje. En Madrid capital suele ser poco. En una finca de la sierra o de Aranjuez es una hora de ida y otra de vuelta, y eso es media mañana que no puede dar a nadie más.</P>
      <P>A cambio, no te mueves. Si sois más de tres para maquillar, que venga compensa casi siempre.</P>
      <H2 id="evento">Si no es una boda</H2>
      <Lista color={C} filas={[
        { que: 'Cena de empresa', como: 'Maquillaje de noche, sin prueba. Pide hora para media tarde: si te lo haces por la mañana llegas a la cena con media cara.' },
        { que: 'Fotos de trabajo', como: 'Que no brille y que no se note. Si vais varios de la oficina, pide precio por media jornada, no por cara.' },
        { que: 'Vídeo o plató', como: 'Aquí hace falta alguien que se quede a retocar. Se paga por horas y no por maquillaje.' },
      ]} />
    </GuiaRevista>
  );
}
