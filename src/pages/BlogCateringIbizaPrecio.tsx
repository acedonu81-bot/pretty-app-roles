import { ChefHat, Palmtree } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QueLlegaALaMesa from '@/components/blog-guia/QueLlegaALaMesa';
import { EIVIPSSA, OD, WINGMAN } from '@/data/cateringIbiza';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/precio-catering-ibiza';
const C = '#0E7490';

export default function BlogCateringIbizaPrecio() {
  return (
    <GuiaRevista
      path={path} titulo="Catering en Ibiza: cuánto cuesta por persona (2027)" h1="Catering en Ibiza: cuánto cuesta por persona (2027)"
      metaDesc="Precios publicados de catering en Ibiza, de 85 € a 200 € por persona según formato, con su fuente. Qué incluye cada uno y qué preguntar antes de pedir presupuesto."
      entradilla="En Ibiza casi todo es «pide presupuesto». Estos tres precios sí están publicados. Pónselos a la mesa y mira qué desaparece."
      publicada="2026-10-27" migas={[{ nombre: 'Catering', href: '/contratar-catering' }, { nombre: 'Ibiza', href: '/contratar-catering/ibiza' }, { nombre: 'Precio' }]}
      foto={foto('ibiza-1', 'Puesta de sol en Ibiza frente al islote de Es Vedrà')} color={C}
      pieza={<QueLlegaALaMesa articulo={path} />}
      indice={[{ id: 'pieza', label: 'Qué entra en el precio' }, { id: 'precios', label: 'Precios con su fuente' }, { id: 'villa', label: 'En una villa' }, { id: 'preguntar', label: 'Qué preguntar' }]}
      pregunta="¿Comes o cocinas?"
      caminos={[
        { id: 'fiesta', titulo: 'Celebro algo en Ibiza', Icon: Palmtree, color: C, indice: [{ id: 'mensaje', label: 'El mensaje que ahorra una semana' }], contenido: <>
          <H2 id="mensaje">El mensaje que ahorra una semana</H2>
          <P>En julio, una empresa de catering de la isla recibe decenas de «¿cuánto cobráis?». Contesta antes a quien se lo pone fácil. Manda esto de una vez:</P>
          <Lista color={C} filas={[
            { que: 'Día y hora', como: 'De la comida, no de la fiesta. Y a qué hora pueden entrar a montar.' },
            { que: 'El sitio', como: 'La zona y una foto de la cocina. Un camino de tierra con curvas cambia el camión que mandan.' },
            { que: 'Cuántos sois', como: 'Un número de verdad y otro por si acaso. Los niños, aparte.' },
            { que: 'Qué no coméis', como: 'Alergias desde el primer mensaje. En la isla, un ingrediente que falta no se arregla en cinco minutos.' },
            { que: 'Lo que ya tienes', como: 'Mesas, vajilla, neveras. Todo lo que haya en la villa es algo que no alquilas.' },
          ]} />
          <Invitacion color={C} titulo="Pide precio en la isla" texto="Pon el día, la zona y cuántos sois." boton="Buscar catering en Ibiza" href="/contratar-catering/ibiza" />
        </> },
        { id: 'chef', titulo: 'Hago catering', Icon: ChefHat, color: '#9A3412', indice: [{ id: 'publica', label: 'Publica un precio' }], contenido: <>
          <H2 id="publica">Publica un precio, aunque sea «desde»</H2>
          <P>Hemos buscado precios de catering en Ibiza durante horas y caben en una mano. Eso es malo para el cliente y muy bueno para ti: quien pone un «desde», dice qué entra y con cuánta gente trabaja se queda con las llamadas que los demás se pierden.</P>
          <P>Di también lo que no entra. Nadie se enfada por pagar los camareros aparte. Se enfada por enterarse el jueves.</P>
          <Invitacion color="#9A3412" titulo="Enseña tu mesa y tu precio" boton="Crear mi perfil" href="/auth?mode=register&role=catering" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un catering de boda en Ibiza por persona?', a: 'En los menús de boda que publica OD Hotels, 120 € por persona con cóctel y dos estaciones de comida, o 150 € con cóctel y menú sentado. Los dos llevan el vino y el IVA. El documento es de mayo de 2025: pide el precio de este año.' },
        { q: '¿Cuánto cuesta el catering para una fiesta en una villa de Ibiza?', a: 'Un chef privado cuesta desde 85 € por persona con la compra incluida, para grupos de 6 a 20, según publica Wingman Ibiza. En Eivipssa, los menús de firma cuestan 200 € por persona y la compra va aparte. Las bebidas y los camareros extra no suelen entrar.' },
        { q: '¿Qué incluye el precio por persona de un catering?', a: 'Cambia en cada empresa. En el hotel que hemos mirado entran la comida, el vino, la cerveza y el cava. En el chef privado entran la compra, cocinar, servir y limpiar, pero no la bebida. Pide que te lo pongan por escrito, línea a línea.' },
        { q: '¿Cuánto cuesta la barra libre en una boda en Ibiza?', a: 'En OD Hotels, tres horas cuestan 80 € o 95 € por persona según las marcas, con IVA. Es el precio de un solo grupo hotelero, no de toda la isla.' },
        { q: '¿Es más caro el catering en Ibiza que en el resto de España?', a: 'No hay bastantes precios publicados para decirlo con seguridad. Lo que sí encarece es lo propio de una isla en verano: el barco, la gente que viene a trabajar por temporada y que todo el mundo celebra las mismas ocho semanas.' },
      ]}
      sigue={<>Sigue con <A href="/contratar-catering/ibiza">el catering que hay en Ibiza</A>, con <A href="/contratar-dj/ibiza">los DJs de la isla</A> o con <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta una boda</A>.</>} tag="Catering"
    >
      <Cifra n="85 a 200 €" color={C}>por persona. Son los precios que hemos podido abrir y comprobar, de tres empresas. No es la media de la isla: es lo que está publicado.</Cifra>
      <P>Y ojo, porque el más barato y el más caro no venden lo mismo. <S>En uno la compra va dentro y en el otro te llega aparte, con los tickets</S>. Por eso no sirve comparar solo el número.</P>
      <H2 id="precios">Precios publicados, con su fuente</H2>
      <Lista color={C} filas={[
        { que: '85 a 110 €', como: <>Chef privado en tu casa, para grupos de 6 a 20. Hace la compra, cocina, sirve y limpia. La bebida va aparte, y cada camarero de más cuesta 30 € la hora. <A href={WINGMAN}>Wingman Ibiza</A>.</> },
        { que: '120 €', como: <>Cóctel de boda en un hotel: diez aperitivos, dos estaciones de comida y bebida, con IVA. Hasta 150 personas. <A href={OD}>OD Hotels</A>, mayo de 2025.</> },
        { que: '150 €', como: <>Seis aperitivos y menú sentado con dos platos principales, bebida e IVA. Hasta 60 personas. <A href={OD}>OD Hotels</A>, mayo de 2025.</> },
        { que: '200 €', como: <>Menú de firma con chef y ayudante, desde 6 personas. La compra se paga aparte. <A href={EIVIPSSA}>Eivipssa</A>.</> },
        { que: '50 €', como: <>Menú infantil en el mismo hotel. <A href={OD}>OD Hotels</A>.</> },
      ]} />
      <P>Antes citábamos también un catering y una media nacional sacados de un portal de bodas. Los hemos quitado: preferimos pocos precios de quien de verdad cocina. Revisado el 31 de diciembre de 2026.</P>
      <FotoGrande foto={foto('ibiza-2', 'Una fuente de marisco y pescado a la plancha')} pie="Si quieres pescado de la isla, pregunta qué hay esa semana, no qué hay en la carta." />
      <H2 id="villa">En una villa, mira la cocina</H2>
      <P>La cocina de una casa de vacaciones está pensada para desayunos. Para ocho personas da de sobra. Para cuarenta, el catering tiene que traer fuegos, neveras y a veces hasta un generador, y todo eso sale en el presupuesto.</P>
      <P>Pregunta además al dueño si puedes meter un catering de fuera y hasta qué hora. Hay casas que no lo permiten, y es mejor saberlo antes de dar la señal.</P>
      <H2 id="preguntar">Qué preguntar antes de decir que sí</H2>
      <Lista color={C} filas={[
        { que: 'El IVA', como: '¿Va dentro del precio por persona o se suma al final?' },
        { que: 'Los camareros', como: '¿Cuántos vienen y hasta qué hora? ¿Qué cuesta la hora de más?' },
        { que: 'La bebida', como: '¿Vino, cerveza y cava entran? ¿Y la barra libre?' },
        { que: 'Los platos', como: '¿Traéis vajilla, mesas y cocina, o se alquilan aparte?' },
        { que: 'Los cambios', como: '¿Hasta qué día puedo subir o bajar el número de invitados?' },
        { que: 'El mínimo', como: '¿Hay un mínimo de personas o de gasto?' },
        { que: 'La señal', como: '¿Cuánto se paga para guardar la fecha y cuándo va el resto?' },
        { que: 'El viaje', como: '¿Llegar hasta la villa se cobra aparte?' },
      ]} />
    </GuiaRevista>
  );
}
