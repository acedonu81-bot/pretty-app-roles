import { Brush, Heart } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuatroLuces from '@/components/blog-guia/CuatroLuces';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { MAQUILLAJE, NOVIA, respuestaMaquillaje } from '@/data/preciosOficios';

const path = '/blog/maquillaje-nupcial-precio-guia';
const C = '#9D174D';

export default function BlogMaquillajeBoda() {
  return (
    <GuiaRevista
      path={path} titulo="Maquillaje de novia: precio en 27 salones (2027)" h1="Maquillaje nupcial: precios y cómo elegir tu maquilladora en España (2027)"
      metaDesc="El maquillaje de novia cuesta de 65 a 145 € en la mitad de los 27 salones consultados. La prueba va aparte: de 40 a 120 €. Qué incluye y cómo elegir."
      entradilla="Te maquillas a las once junto a una ventana. A las dos de la mañana estás debajo de un foco azul. Es la misma cara y el mismo maquillaje, y no se parecen en nada."
      publicada="2026-05-03" migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Novias' }]}
      foto={foto('maquillaje-1', 'Una maquilladora pinta los labios a una mujer con un pincel fino')} color={C}
      pieza={<CuatroLuces articulo={path} />}
      indice={[{ id: 'pieza', label: 'La misma cara, cuatro luces' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sube', label: 'Qué lo sube' }, { id: 'manana', label: 'La hora a la que madrugas' }]}
      pregunta="¿Te casas o maquillas?"
      caminos={[
        { id: 'novia', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'prueba', label: 'Para qué sirve la prueba' }, { id: 'preguntas-maq', label: 'Qué preguntar' }], contenido: <>
          <H2 id="prueba">Para qué sirve la prueba</H2>
          <P>No es para ver si estás guapa al salir. Eso lo consigue cualquiera. Hazla por la mañana y vive ese día con la cara puesta: come, llora con una película, ve a cenar. A las diez de la noche mírate en el espejo del restaurante. Esa es la prueba.</P>
          <P>Llega con el pelo recogido como lo vas a llevar, una camiseta del color del vestido y dos fotos: una que te encante y otra que no soportes. La segunda ayuda más.</P>
          <H2 id="preguntas-maq">Qué preguntar antes de dar la señal</H2>
          <Lista color={C} filas={[
            { que: 'Bodas de verdad', como: 'Pide fotos de una novia a las doce de la noche, no de un estudio.' },
            { que: 'Quién viene', como: 'Si va a ser ella o alguien de su equipo. Que lo ponga el papel.' },
            { que: 'Hasta cuándo', como: 'Si se queda para un retoque después de la ceremonia o se va al cerrar la maleta.' },
            { que: 'Qué te deja', como: 'El labial, o al menos el nombre exacto. Es lo único que vas a retocar tú.' },
            { que: 'La señal', como: 'De cuánto es y qué pasa si cambias la fecha.' },
          ]} />
          <Invitacion color={C} titulo="Dile el sitio y la hora" texto="Con la fecha, el lugar y cuántas sois te pueden dar un precio." boton="Buscar maquilladora" href="/contratar-maquillaje" />
        </> },
        { id: 'maquillo', titulo: 'Soy maquilladora', Icon: Brush, color: '#1E3A8A', indice: [{ id: 'vender', label: 'Qué enseñar a una novia' }], contenido: <>
          <H2 id="vender">Qué enseñar a una novia</H2>
          <P>Tu cuenta está llena de caras recién hechas, como la de todas. Sube la misma cara tres veces: al terminar, en la cena y en la pista. Casi nadie lo hace, y es justo lo que le preocupa a quien te escribe.</P>
          <P>Pon el precio de la prueba separado del precio del día. Y cuenta el viaje, la hora a la que te levantas y si necesitas a alguien que te ayude cuando sean más de cuatro. Una tía que se apunta a última hora son cuarenta minutos menos para la novia.</P>
          <P>Hay más en <A href="/blog/maquilladora-conseguir-clientes">cómo conseguir clientes siendo maquilladora</A>.</P>
          <Invitacion color="#1E3A8A" titulo="Enseña cómo aguanta" boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta el maquillaje de novia en España?', a: respuestaMaquillaje },
        { q: '¿Qué incluye el servicio de maquillaje nupcial?', a: 'Lo normal es el maquillaje del día de la boda. La prueba, las pestañas, el peinado, el desplazamiento y quedarse a retocar pueden ir dentro o aparte: pregunta uno por uno.' },
        { q: '¿Cuándo reservar la maquilladora de boda?', a: 'En cuanto tengas fecha y sitio, sobre todo si te casas un sábado de primavera o de septiembre. La prueba se deja para uno o dos meses antes, con el vestido ya elegido.' },
        { q: '¿Hay descuento si contratan maquillaje para damas de honor?', a: 'Muchas maquilladoras hacen precio de grupo. Pídelo con el número exacto de personas y pregunta si vendrá sola o con ayudante, porque eso cambia la hora a la que hay que empezar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquilladora-para-eventos-precio">precios de maquillaje para otros eventos</A>, con <A href="/blog/peluqueria-domicilio-eventos-precio">peluquería a domicilio</A> o con <A href="/blog/fotografo-boda">cómo elegir fotógrafo de boda</A>.</>} tag="Maquillaje"
    >
      <Cifra n={MAQUILLAJE.novia} color={C}>cuesta el maquillaje de novia en la mitad de los {NOVIA.length} salones que hemos mirado en Madrid, Barcelona y Valencia. Es en el salón y sin prueba.</Cifra>
      <P>La maquilladora buena no pregunta primero qué te gusta. Pregunta a qué hora es la ceremonia, si es dentro o fuera y si habrá flash. <S>Está maquillando la luz, no solo la cara.</S></P>
      <H2 id="precio">Cuánto cuesta el maquillaje de novia</H2>
      <PreciosOficio oficio="maquillaje" />
      <div className="mt-6"><P>Solo en Madrid hay bastantes salones con el precio a la vista para dar una cifra propia: está en <A href="/blog/maquillaje-eventos-madrid">la guía de Madrid</A>. En el resto, pide precio a dos o tres con la misma fecha y el mismo sitio.</P></div>
      <H2 id="sube">Qué lo sube</H2>
      <Lista color={C} filas={[
        { que: 'Que vaya ella', como: 'Ir a tu casa o a la finca suma el viaje y un madrugón. Es lo que más cambia respecto al precio del salón.' },
        { que: 'Cuántas sois', como: 'Por persona suele bajar. Pero a partir de cuatro o cinco hace falta una segunda maquilladora.' },
        { que: 'La fecha', como: 'Un sábado de mayo o de septiembre no tiene hueco. Un viernes de febrero, sí.' },
        { que: 'Aerógrafo', como: 'Se aplica a pistola, en capas muy finas. Suele cobrarse aparte.' },
      ]} />
      <FotoGrande foto={foto('maquillaje-3', 'Varias brochas de maquillaje sobre un estuche, con flores al lado')} pie="Pregunta cómo las limpia entre una cara y otra. Es una pregunta normal y se nota quién la esperaba." />
      <H2 id="manana">La hora a la que madrugas</H2>
      <P>Haz la cuenta hacia atrás. Cuenta alrededor de una hora para ti y media para cada una de las demás, y termina una hora antes de salir, porque alguien va a llorar. Si sois cinco y la ceremonia es a la una, la primera se sienta a las ocho y media.</P>
      <P>Y no te pongas la última para «estar recién hecha». Ponte la penúltima. La última es la que se queda sin tiempo cuando todo se retrasa.</P>
    </GuiaRevista>
  );
}
