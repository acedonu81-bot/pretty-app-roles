import { ChefHat, Heart } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import BarraOTickets from '@/components/blog-guia/BarraOTickets';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { HORA_EXTRA, MENU_BODA, textoMenuBoda } from '@/data/menusBoda';
import { BODA_TOTAL } from '@/data/preciosDjFuentes';

const path = '/blog/catering-boda-precio-por-persona';
const C = '#1E3A8A';

export default function BlogCateringBoda() {
  return (
    <GuiaRevista
      path={path} titulo="Precio del banquete de boda por persona en 2027, con ejemplos" h1="Catering de boda: precio por persona en 2027"
      metaDesc="Cuánto cuesta el banquete de una boda por persona, con el precio que publican tres hoteles, lo que incluye cada menú y cuándo compensa la barra libre."
      entradilla="Tres hoteles con el precio puesto en su folleto, y una cuenta que conviene hacer antes de firmar: la de la barra."
      publicada="2026-05-04" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Catering"
      migas={[{ nombre: 'Catering', href: '/contratar-catering' }, { nombre: 'Precio por persona' }]}
      foto={foto('catbod-1', 'Mesa redonda de boda vista desde arriba, con platos dorados y flores en el centro', '50% 50%')} color={C}
      pieza={<BarraOTickets articulo={path} />}
      indice={[{ id: 'pieza', label: 'La cuenta de la barra' }, { id: 'precio', label: 'Precio por persona' }, { id: 'incluye', label: 'Qué entra y qué no' }, { id: 'ahorrar', label: 'Dónde se ahorra' }, { id: 'contrato', label: 'Antes de firmar' }]}
      pregunta="¿Os casáis o cocináis?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'prueba', label: 'La prueba del menú' }], contenido: <>
          <H2 id="prueba">El día de la prueba</H2>
          <Lista color={C} filas={[
            { que: 'Id con hambre y con un bolígrafo', como: 'A la cuarta croqueta todo sabe igual. Apuntad nota según salen.' },
            { que: 'Pedid ver la ración', como: 'Que os la saquen como el día de la boda, no en versión degustación.' },
            { que: 'Probad el vino con el plato', como: 'Y preguntad qué pasa si se acaba: si abren más botellas o las cobran aparte.' },
            { que: 'Contad los minutos', como: 'Entre plato y plato. En la boda será el doble: habrá cien personas más.' },
          ]} />
          <Invitacion color={C} titulo="¿Os falta gente para servir?" texto="Di el día, el sitio y cuántos sois. Os contestan con su precio." boton="Pedir precio" href="/pedir" />
        </> },
        { id: 'catering', titulo: 'Tengo un catering', Icon: ChefHat, color: '#9A3412', indice: [{ id: 'precio-web', label: 'Pon el precio' }], contenido: <>
          <H2 id="precio-web">Pon el precio en tu web</H2>
          <P>Para escribir esta guía hemos buscado menús de boda con el precio a la vista y hay muy pocos. Los que salen aquí están porque lo publican. Un «desde» y lo que incluye bastan para que una pareja sepa si le encajas.</P>
          <P>Dilo con el IVA dentro. Quien compara tres folletos se fía del que no le cambia el número al final.</P>
          <Invitacion color="#9A3412" titulo="Que os encuentren las parejas" texto="Vuestros menús, vuestro precio y hasta dónde vais." boton="Crear perfil de catering" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta el catering de una boda por persona?', a: textoMenuBoda },
        { q: '¿Cuánto se gasta de media en el banquete?', a: `La media es de ${BODA_TOTAL.catering} para ${BODA_TOTAL.invitados} invitados, según una encuesta de Raisin de 2026. Sale más bajo que un hotel porque ahí caben también bodas de restaurante, de finca con catering y de casa del pueblo.` },
        { q: '¿Compensa la barra libre?', a: 'Con los precios de 2027 del hotel de Pinto, a partir de tres combinados por persona en dos horas. Si la mayoría bebe uno o conduce, salen mejor los tickets.' },
        { q: '¿Los niños pagan lo mismo?', a: 'No. El mismo hotel cobra 35 € por el menú infantil en su folleto de 2026. Pregunta hasta qué edad y si cuentan para el mínimo de invitados.' },
        { q: '¿Cuándo se dice el número final de invitados?', a: 'Entre una y dos semanas antes. A partir de ahí se paga lo confirmado, vengan o no. Deja margen para subir, que es más fácil que bajar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cuesta-una-boda-en-espana">lo que cuesta una boda entera</A> o mira <A href="/contratar-camareros">camareros para el día</A>.</>}
    >
      <H2 id="precio">Precio por persona, con nombre y apellidos</H2>
      <PreciosDj grande
        filas={[
          { que: 'Pinto, Madrid, 2027. Cóctel, menú y vino', precio: MENU_BODA.sinBarra },
          { que: 'El mismo hotel, 2026. Con 3 horas de barra libre', precio: MENU_BODA.conBarra },
          { que: 'Gran hotel en Madrid, 2026. Con 2 horas de barra', precio: MENU_BODA.granHotel },
          { que: 'Ibiza, junto al mar, 2025. Con vino, sin barra', precio: MENU_BODA.ibiza },
          { que: 'Una hora más de barra libre', precio: HORA_EXTRA },
        ]}
        fuentes={['menusBoda']}
      />
      <P>Son tres hoteles, no una media de España. Sirven para saber en qué escalón estás. <S>Un precio por persona sin decir qué lleva dentro no se puede comparar con nada.</S></P>
      <Cifra n={BODA_TOTAL.catering} color={C}>Es lo que se gasta de media en el banquete, para {BODA_TOTAL.invitados} invitados, según <A href={BODA_TOTAL.url}>una encuesta de Raisin</A> de 2026.</Cifra>
      <H2 id="incluye">Qué entra y qué no</H2>
      <Lista color={C} filas={[
        { que: 'El cóctel', como: 'Pregunta cuántos aperitivos salen y cuánto dura. Una hora y cuarto se hace corta si hay fotos de familia.' },
        { que: 'El corte de jamón', como: 'Suele ir aparte: el cortador, las piezas o las dos cosas.' },
        { que: 'La recena', como: 'Si la barra pasa de tres horas, hace falta. Mira si entra o si es un extra por persona.' },
        { que: 'El salón', como: 'En unos sitios va con el menú. En otros se alquila, y más si vais pocos.' },
        { que: 'La vajilla y las mesas', como: 'En una finca con catering de fuera, a veces no hay ni sillas. Pide la lista de lo que traen.' },
      ]} />
      <FotoGrande foto={foto('catbod-3', 'Mesa de bufé en un jardín, con calentadores de acero y platos apilados', '50% 60%')} pie="Un bufé ahorra camareros y gasta más comida. Pide las dos cuentas." />
      <H2 id="ahorrar">Dónde se ahorra de verdad</H2>
      <Lista color={C} filas={[
        { que: 'En la lista', como: 'Diez invitados menos bajan la cuenta más que cambiar de vino. Es lo único que se multiplica en todas las partidas.' },
        { que: 'En el día', como: 'Un viernes o un domingo, o de noviembre a marzo. Pide el mismo menú en dos fechas y compara.' },
        { que: 'En un plato', como: 'Con un cóctel largo, de los dos principales sobra uno. Nadie lo echa de menos.' },
        { que: 'En la barra, no', como: 'Quitar la barra libre a las dos de la mañana vacía la pista. Mejor tickets que cerrarla.' },
      ]} />
      <H2 id="contrato">Antes de firmar</H2>
      <P>Que ponga por escrito el precio con IVA, el mínimo de invitados que pagas aunque falten, qué día se cierra el número y qué pasa si cambias la fecha. Y cuántos camareros habrá: es la diferencia entre comer caliente y esperar.</P>
      <P>Pregunta también por el sonido. Muchos salones dejan un altavoz para el cóctel y nada para el baile. Si lleváis <A href="/contratar-dj">un DJ</A>, que os digan hasta qué hora puede tocar.</P>
    </GuiaRevista>
  );
}
