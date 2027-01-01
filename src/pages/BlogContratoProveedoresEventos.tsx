import { ClipboardList, PenLine } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuienSeQuedaLaSenal from '@/components/blog-guia/QuienSeQuedaLaSenal';
import { foto } from '@/components/blog-guia/fotos';

const CODIGO = 'https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763';
const CONSUMO = 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555#a103';

const path = '/blog/contrato-proveedores-eventos';
const C = '#1E3A8A';

export default function BlogContratoProveedoresEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Contrato con proveedores de eventos: qué poner y la señal" h1="Contrato con un proveedor de eventos: qué tiene que poner"
      metaDesc="Qué debe decir un contrato con el catering, el DJ o el fotógrafo de tu evento en 2027, quién se queda la señal si alguien cancela y cómo escribirlo."
      entradilla="Un contrato se lee cuando algo va mal. Haz que vaya mal aquí, que no cuesta dinero."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Organizar"
      migas={[{ nombre: 'Organizar eventos', href: '/organizar-eventos' }, { nombre: 'Contratos' }]}
      foto={foto('contra-1', 'Una persona con chaqueta azul firma un documento con un bolígrafo', '45% 65%')} color={C}
      pieza={<QuienSeQuedaLaSenal articulo={path} />}
      indice={[{ id: 'pieza', label: 'La señal' }, { id: 'poner', label: 'Lo que tiene que poner' }, { id: 'senal', label: 'Cómo escribir la señal' }, { id: 'oficio', label: 'Según el oficio' }, { id: 'catorce', label: 'Los 14 días' }]}
      pregunta="¿Contratas o te contratan?"
      caminos={[
        { id: 'contrato', titulo: 'Contrato a alguien', Icon: ClipboardList, color: C, indice: [{ id: 'antes', label: 'Antes de firmar' }], contenido: <>
          <H2 id="antes">Antes de firmar</H2>
          <Lista color={C} filas={[
            { que: 'Lee lo de cancelar primero', como: 'Suele ir al final y en letra pequeña. Si no está, pide que lo añadan: es una línea.' },
            { que: 'Nombre y DNI o CIF', como: 'De quien cobra y de quien viene, que a veces no son la misma persona.' },
            { que: 'Lo hablado por WhatsApp', como: 'Cópialo en el contrato. «Lo que dijimos» se recuerda distinto en cada casa.' },
            { que: 'Paga por transferencia', como: 'Con el nombre del evento en el concepto. Es la prueba más barata que existe.' },
          ]} />
          <Invitacion color={C} titulo="Primero la persona, luego el papel" texto="Di qué celebras y el día. Te contestan con su precio." boton="Pedir presupuesto" href="/pedir" />
        </> },
        { id: 'mecontratan', titulo: 'Me contratan a mí', Icon: PenLine, color: '#9A3412', indice: [{ id: 'tuyo', label: 'Tu propio contrato' }], contenido: <>
          <H2 id="tuyo">Ten tu propio contrato</H2>
          <P>Una hoja por las dos caras. Quien lo manda antes de que se lo pidan parece lo que es: alguien que ha hecho esto muchas veces.</P>
          <P>Explica la señal con un ejemplo en euros, no con una frase de abogado. Y guarda el mensaje donde te dicen que sí. Un acuerdo por escrito vale aunque no lleve firma a boli, pero cuesta más discutir un papel firmado.</P>
          <Invitacion color="#9A3412" titulo="Que lleguen sabiendo lo que cobras" texto="Tu tarifa, tus condiciones y tu trabajo, en una página." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Me devuelven la señal si cancelo?', a: 'Depende de lo que ponga el contrato. Si son arras del artículo 1454, la pierdes entera. Si hay plazos, lo que toque por fecha. Si solo pone «señal», hay que negociarlo o discutirlo.' },
        { q: '¿Y si cancela el proveedor?', a: 'Puedes pedir que cumpla o que te devuelva lo pagado, con los daños, según el artículo 1124 del Código Civil. Con arras del 1454, te devuelve el doble.' },
        { q: '¿Vale un acuerdo por WhatsApp?', a: 'Sí. Un contrato existe desde que los dos decís que sí, aunque sea por mensaje. El problema es demostrar los detalles. Resume todo en un solo mensaje y que conteste «de acuerdo».' },
        { q: '¿Tengo 14 días para arrepentirme si contrato por internet?', a: 'No para comida u ocio con fecha concreta. La ley de consumidores deja fuera esos servicios, en su artículo 103. Mira bien antes de pagar.' },
        { q: '¿Cuánto se paga por adelantado?', a: 'Entre un 20 y un 30 % es razonable, con el resto el día del evento o la semana antes. Desconfía de quien pide el total con meses de antelación.' },
      ]}
      sigue={<>Sigue con <A href="/blog/contrato-dj-que-debe-incluir">el contrato de un DJ, punto por punto</A> o descarga <A href="/plantilla-contrato-dj">la plantilla en Word</A>.</>}
    >
      <H2 id="poner">Lo que tiene que poner</H2>
      <Lista color={C} filas={[
        { que: 'Quién, dónde y cuándo', como: 'Con la hora de llegar, la de empezar y la de irse. Las tres.' },
        { que: 'Qué trae y qué pones tú', como: 'Mesas, enchufes, agua, permiso del sitio. Lo que no está escrito lo acabas poniendo tú.' },
        { que: 'Cuánto, con IVA o sin él', como: 'Y el precio de la hora de más. Mejor cerrarlo ahora que a las dos de la mañana.' },
        { que: 'Cómo y cuándo se paga', como: 'Señal, resto y fecha de cada pago.' },
        { que: 'Qué pasa si alguien cancela', como: 'Tú, el proveedor o una tormenta. Son tres casos distintos y cada uno necesita su línea.' },
        { que: 'Quién viene si enferma', como: 'Nombre de un suplente o devolución. Que puedas decir que no al suplente.' },
      ]} />
      <H2 id="senal">Cómo escribir la señal</H2>
      <P>La palabra «señal» sola no dice casi nada. El <A href={`${CODIGO}#art1454`}>artículo 1454</A> deja arrepentirse perdiendo la señal o devolviéndola doblada, pero está pensado para compraventas. Si queréis que funcione así, escribidlo con todas las letras.</P>
      <P>Para un evento suele ser más justo ir por fechas. Puedes copiar esto y cambiar los números:</P>
      <blockquote className="my-8 pl-6 text-xl leading-relaxed" style={{ borderLeft: '6px solid #FFD84D' }}>«Si el cliente cancela más de 90 días antes, recupera la señal entera. Entre 90 y 30 días, la mitad. Con menos de 30, no la recupera. Si cancela el proveedor, la devuelve entera y paga la diferencia de contratar a otro del mismo nivel. Si no se puede celebrar por causa ajena a los dos, se cambia la fecha sin coste o se devuelve.»</blockquote>
      <P><S>Es un punto de partida, no un consejo legal.</S> Si hay mucho dinero en juego, que lo mire un abogado: media hora suya cuesta menos que la señal.</P>
      <FotoGrande foto={foto('contra-3', 'Dos personas revisan un contrato sobre una mesa blanca con un bolígrafo en la mano', '50% 50%')} pie="Leedlo juntos y en voz alta. Lo que dé vergüenza preguntar es lo que hay que preguntar." />
      <H2 id="oficio">Según el oficio</H2>
      <Lista color={C} filas={[
        { que: 'Catering', como: 'Hasta qué día puedes cambiar el número de comensales y cuántos pagas aunque no vengan.' },
        { que: 'Fotógrafo', como: 'Cuántas fotos, en qué fecha las entrega y si puede publicarlas.' },
        { que: 'DJ o grupo', como: 'Horas, equipo de sonido incluido y quién paga los derechos de autor si los piden.' },
        { que: 'Animación infantil', como: 'Seguro de responsabilidad civil y certificado de delitos sexuales de quien va a estar con los niños.' },
      ]} />
      <H2 id="catorce">Los 14 días no valen aquí</H2>
      <P>Al comprar por internet puedes devolver casi todo en 14 días. Un catering o una actuación con fecha cerrada, no: el <A href={CONSUMO}>artículo 103 de la ley de consumidores</A> deja fuera la comida y el ocio cuando hay un día concreto.</P>
      <P>Así que el momento de dudar es antes de pagar la señal. Después ya manda lo que firmaste.</P>
    </GuiaRevista>
  );
}
