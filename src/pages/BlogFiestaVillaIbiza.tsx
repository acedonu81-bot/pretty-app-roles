import { Headphones, House } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import HastaDondeLlega from '@/components/blog-guia/HastaDondeLlega';
import { foto } from '@/components/blog-guia/fotos';
import { STAFF, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/fiesta-privada-villa-ibiza';
const C = '#155E75';
const DIPEF = 'https://lavozdeibiza.com/sociedad/cuanto-cobra-un-dj-por-pinchar-en-ibiza-las-cifras-reales-que-sorprenden-a-muchos/';

export default function BlogFiestaVillaIbiza() {
  return (
    <GuiaRevista
      path={path} titulo="Fiesta privada en una villa de Ibiza: ruido, permisos y proveedores 2027" h1="Cómo organizar una fiesta privada en una villa de Ibiza: permisos, ruido y proveedores"
      metaDesc="Cómo organizar una fiesta en una villa de Ibiza: qué preguntar al dueño y al ayuntamiento por el ruido, a quién contratar y cuánto cuesta la música."
      entradilla="La villa está en mitad del campo y no se ve a nadie. Eso no quiere decir que nadie te oiga."
      publicada="2026-06-10" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'DJ en Ibiza', href: '/contratar-dj/ibiza' }, { nombre: 'Fiesta en una villa' }]}
      foto={foto('villa-1', 'Atardecer sobre la bahía de Cala Vedella, en Ibiza', '50% 55%')} color={C}
      pieza={<HastaDondeLlega articulo={path} />}
      indice={[{ id: 'pieza', label: 'Hasta dónde llega tu música' }, { id: 'ruido', label: 'El ruido y los permisos' }, { id: 'quien', label: 'A quién contratar' }, { id: 'cuesta', label: 'Cuánto cuesta' }]}
      pregunta="¿La fiesta es tuya o pinchas tú?"
      caminos={[
        { id: 'mia', titulo: 'La fiesta es mía', Icon: House, color: C, indice: [{ id: 'dia', label: 'Hazla de día' }], contenido: <>
          <H2 id="dia">Hazla de día</H2>
          <P>De cinco a once. Tienes luz, piscina y el atardecer, que en Ibiza es medio espectáculo. A las once bajas la música, cenáis y el que quiera más se va a una discoteca, que para eso estáis donde estáis.</P>
          <P>Contrata un coche para bajar. Los caminos del norte no tienen luz, y los taxis en agosto no vienen.</P>
          <Invitacion color={C} titulo="Pregunta a DJs de la isla" texto="Di el día, la zona y si la villa tiene altavoces." boton="Ver DJs en Ibiza" href="/contratar-dj/ibiza" />
        </> },
        { id: 'pincho', titulo: 'Pincho yo', Icon: Headphones, color: '#5B21B6', indice: [{ id: 'villa', label: 'Antes de decir que sí' }], contenido: <>
          <H2 id="villa">Antes de decir que sí</H2>
          <Lista color="#5B21B6" filas={[
            { que: '¿Lo sabe el dueño?', como: 'Pide verlo escrito. Si viene la policía, tú eres el que está al lado del altavoz.' },
            { que: '¿Cómo se llega?', como: 'Pide la ubicación, no la dirección. Y pregunta si sube una furgoneta.' },
            { que: '¿Hasta qué hora?', como: 'Con hora de bajar y hora de parar. Que no te toque a ti ser el malo.' },
          ]} />
          <Invitacion color="#5B21B6" titulo="Que te encuentren para fiestas privadas" boton="Crear mi perfil" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuál es la normativa de ruido para una fiesta privada en villa en Ibiza?', a: 'La pone cada ayuntamiento, y en la isla hay cinco. Por la noche es mucho más estricta que por el día. Pregunta en el de tu villa qué límite hay y hasta qué hora, y al dueño si permite fiestas. Si va a durar, mete la música dentro.' },
        { q: '¿Cuánto cuesta organizar una fiesta en una villa de Ibiza?', a: `Depende de la villa, la comida y la fecha. ${soloDjTexto(4)}. El personal de sala cobra ${STAFF.rango} la hora, según los ${STAFF.n} que publican tarifa en XPEAK. Son tarifas de toda España: en julio y agosto pide precio cerrado, con el viaje incluido.` },
        { q: '¿Qué proveedores necesito para una fiesta en villa?', a: 'Un DJ, alguien que sirva y comida o una barra. Si quieres recuerdo, un fotógrafo. Pregunta a todos si moverse por la isla va incluido.' },
        { q: '¿Puedo hacer una fiesta en una villa de alquiler?', a: 'Solo si el dueño te lo deja, y que te lo ponga por escrito. Muchos contratos de vacaciones lo prohíben y se quedan la fianza. Pregunta por el número de personas: a veces puedes invitar a diez y no a cuarenta.' },
      ]}
      sigue={<>Sigue con <A href="/blog/dj-bodas-ibiza">DJ para bodas en Ibiza</A> o con <A href="/blog/precio-catering-ibiza">cuánto cuesta un catering en la isla</A>.</>} tag="DJ"
    >
      <P>En una villa todo es fácil menos una cosa. <S>El ruido decide a qué hora se acaba tu fiesta</S>, y lo decide alguien que no está invitado.</P>
      <H2 id="ruido">El ruido y los permisos</H2>
      <Lista color={C} filas={[
        { que: 'Al dueño', como: '¿Se pueden hacer fiestas? ¿Cuántos podemos ser? ¿Ha habido quejas? Todo por escrito, antes de pagar la señal.' },
        { que: 'Al ayuntamiento', como: 'Qué límite de ruido hay en esa zona y hasta qué hora. Ibiza, Sant Antoni, Sant Josep, Santa Eulària y Sant Joan: cada uno tiene el suyo.' },
        { que: 'Al vecino', como: 'Ve la víspera con una botella y tu teléfono. Si algo le molesta, te llamará a ti primero.' },
        { que: 'Al DJ', como: 'Que ponga los altavoces mirando a la casa y no al valle. No cuesta nada y se nota muchísimo.' },
      ]} />
      <FotoGrande foto={foto('villa-2', 'El sol se pone en el mar visto desde un barco frente a la costa de Ibiza', '50% 55%')} pie="En junio se pone pasadas las nueve. Baja la música un rato, que esto no lo ha elegido el DJ." />
      <H2 id="quien">A quién contratar</H2>
      <Lista color={C} filas={[
        { que: 'DJ', como: <>Que haya pinchado en casas, no solo en discotecas. Con treinta personas se nota enseguida si no conecta. <A href="/contratar-dj/ibiza">DJs en Ibiza</A>.</> },
        { que: 'Camareros', como: <>Si sois más de una mesa. Si no, te pasas la fiesta en la cocina. <A href="/contratar-camareros/ibiza">Camareros en Ibiza</A>.</> },
        { que: 'Comida', como: <>Pregunta si traen cocina, vajilla y hielo. Sobre todo hielo. <A href="/contratar-catering/ibiza">Catering en Ibiza</A>.</> },
        { que: 'Fotos', como: <>Dile antes quién no quiere salir. <A href="/contratar-fotografo/ibiza">Fotógrafos en Ibiza</A>.</> },
      ]} />
      <H2 id="cuesta">Cuánto cuesta</H2>
      <Cifra n={rangoHoras(4)} color={C}>cuesta solo el DJ durante 4 horas, con las tarifas que publican los DJs de XPEAK en toda España.</Cifra>
      <div className="mb-8"><PreciosDj filas={[
        { que: 'Solo el DJ, 4 horas', precio: rangoHoras(4) },
        { que: 'El DJ con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
        { que: 'Camarero o personal de sala, por hora', precio: STAFF.rango },
      ]} fuentes={['xpeak', 'disco', 'staff']} /></div>
      <P>¿Y en Ibiza es más caro? No siempre. Un DJ local cobra rara vez más de 300 € por sesión en una sala, según la asociación DIPEF, <A href={DIPEF}>en La Voz de Ibiza</A>. Una fiesta privada en agosto es otra cosa: pide el precio cerrado y con el viaje dentro.</P>
    </GuiaRevista>
  );
}
