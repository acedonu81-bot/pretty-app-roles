import { Heart, Scissors } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AbrochaLosBotones from '@/components/blog-guia/AbrochaLosBotones';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { ASESORIA, COMPRAS } from '@/data/estilistas';

const path = '/blog/estilista-de-boda-que-incluye';
const C = '#831843';

export default function BlogEstilistaBodaQueIncluye() {
  return (
    <GuiaRevista
      path={path} titulo="Estilista de boda: qué incluye, cuánto cuesta y cuándo llamar" h1="Estilista de boda: qué hace y cuándo llamarla"
      metaDesc="Qué hace una estilista de boda, cuánto cuesta en 2027, con cuántos meses se contrata y qué lleva en la maleta el día de la ceremonia."
      entradilla="Encontrar el vestido es la mitad. La otra mitad es cerrarlo en una habitación con doce personas dentro."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Estilismo"
      migas={[{ nombre: 'Estilistas', href: '/contratar-vestuario' }, { nombre: 'Estilista de boda' }]}
      foto={foto('estbod-1', 'Una mujer vestida de blanco coloca el velo a una novia delante de un espejo', '50% 40%')} color={C}
      pieza={<AbrochaLosBotones articulo={path} />}
      indice={[{ id: 'pieza', label: 'Abrocha el vestido' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'hace', label: 'Qué hace' }, { id: 'meses', label: 'Mes a mes' }, { id: 'dia', label: 'El día' }, { id: 'maleta', label: 'La maleta' }]}
      pregunta="¿Te casas o eres estilista?"
      caminos={[
        { id: 'caso', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntarle' }], contenido: <>
          <H2 id="preguntar">Qué preguntarle</H2>
      <Lista color={C} filas={[
        { que: '¿Cobras comisión de las tiendas?', como: 'Puede ser que sí, y no pasa nada si lo dice. Lo raro es que se calle.' },
        { que: '¿Cuántas salidas entran?', como: 'Dos tardes de tiendas y una prueba es lo normal. Pregunta qué cuesta la siguiente.' },
        { que: '¿Vienes el día?', como: 'Muchas acaban en la última prueba. Si la quieres abrochando botones, dilo.' },
        { que: '¿Vistes también a mi madre?', como: 'O a tu pareja. Sale mejor de precio hacerlo todo junto.' },
      ]} />
          <Invitacion color={C} titulo="Cuenta cuándo es y qué necesitas" texto="Ves a quien trabaja en tu zona y le escribes." boton="Ver estilistas" href="/contratar-vestuario" />
        </> },
        { id: 'soy', titulo: 'Soy estilista', Icon: Scissors, color: '#1E3A5F', indice: [{ id: 'parte', label: 'Pon el día de la boda aparte' }], contenido: <>
          <H2 id="parte">Pon el día de la boda aparte</H2>
          <P>Buscar el vestido son semanas sueltas. El día de la boda es un sábado entero, de ocho de la mañana a la ceremonia. Son dos trabajos: ponles dos precios.</P>
          <P>Y enseña fotos de manos. Un corchete, un bajo cosido de pie, un velo con el viento. El vestido bonito ya lo enseña la tienda.</P>
          <Invitacion color={"#1E3A5F"} titulo="Que te escriban las parejas" texto="Qué haces, dónde y desde cuánto." boton="Crear mi perfil" href="/auth?mode=register&role=vestuario" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una estilista para una boda?', a: `No hay una tarifa oficial de boda. Como referencia, ir de compras contigo unas dos horas cuesta ${COMPRAS}, y una asesoría completa en tu casa, ${ASESORIA.domicilio} €, en las webs que publican precio. El día de la boda se pide aparte.` },
        { q: '¿Con cuánto tiempo la contrato?', a: 'Con ocho o nueve meses si hay que buscar vestido, porque muchos se cosen por encargo y luego vienen los arreglos. Si solo la quieres para el día, con tres meses basta.' },
        { q: '¿Qué diferencia hay con una personal shopper?', a: 'La personal shopper te ayuda a comprar. La estilista de boda piensa también en la hora, el sitio, las fotos y lo que llevan los demás. Muchas hacen las dos cosas.' },
        { q: '¿Viste también a los invitados?', a: 'Lo normal es la pareja, los padrinos y las madres. Para los demás basta una frase en la invitación que diga cómo hay que ir y si el suelo es de hierba.' },
        { q: '¿Puedo llamarla solo para el día de la boda?', a: 'Sí. Plancha, abrocha, arregla lo que se rompa y coloca la cola antes de entrar. Que vaya antes a la última prueba: así aprende cómo se cierra.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-estilista-de-eventos">cuánto cobra un estilista</A> o con <A href="/blog/maquillaje-nupcial-precio-guia">el maquillaje de novia</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande fuentes={['estilista']} filas={[
        { que: 'Ir de compras contigo, unas dos horas', precio: COMPRAS },
        { que: 'Asesoría completa, en su estudio', precio: `${ASESORIA.estudio} €` },
        { que: 'Asesoría completa, en tu casa', precio: `${ASESORIA.domicilio} €` },
        { que: 'Por internet', precio: `${ASESORIA.online} €` },
      ]}>
        <P>Son asesorías normales, no de boda: casi nadie publica precio de boda. <S>La ropa va aparte, siempre, y los arreglos también.</S></P>
      </PreciosDj>
      <H2 id="hace">Qué hace</H2>
      <Lista color={C} filas={[
        { que: 'Te quita opciones', como: 'Llegas con ochenta fotos guardadas y sales con tres. Es lo más útil que hace.' },
        { que: 'Va contigo a las pruebas', como: 'Y pregunta lo que da vergüenza: cuánto cuesta el arreglo, si se puede sentar, si pica.' },
        { que: 'Junta lo de todos', como: 'Que la madre no vaya del color del mantel. Que los padrinos no parezcan camareros.' },
        { que: 'Piensa en el suelo', como: 'Hierba, arena o adoquín. El tacón se elige por ahí, no por la foto.' },
      ]} />
      <FotoGrande foto={foto('estbod-2', 'Una mujer retoca el pelo y el velo a una novia sentada', '50% 40%')} pie="Aquí ya no se decide nada. Solo se sujeta." />
      <H2 id="meses">Mes a mes</H2>
      <Lista color={C} filas={[
        { que: 'Nueve meses antes', como: 'Presupuesto y estilo. Si el vestido se hace por encargo, se elige ya.' },
        { que: 'Cinco', como: 'Traje de la pareja, zapatos y lo que llevan las madres.' },
        { que: 'Tres', como: 'Primera prueba con los zapatos y la ropa interior del día. Sin ellos no sirve.' },
        { que: 'Uno', como: 'Última prueba. Alguien graba en vídeo cómo se abrocha.' },
        { que: 'La víspera', como: 'El vestido, colgado alto y fuera de la funda. La plancha, lejos de los niños.' },
      ]} />
      <H2 id="dia">El día</H2>
      <P>Cuenta con media hora para vestirse, sin nadie más que quien ayuda y quien hace fotos. En la pieza de arriba has abrochado doce botones con el dedo. Con los veinticuatro de la foto, uñas recién hechas y una hermana metiendo prisa, es otra cosa.</P>
      <P>Después sigue cerca: coloca la cola en la puerta, la recoge para el baile y sabe dónde está el baño más grande.</P>
      <H2 id="maleta">La maleta</H2>
      <Lista color={C} filas={[
        { que: 'Ganchillo', como: 'Para los botones de presilla. Cuesta muy poco y ahorra diez minutos.' },
        { que: 'Aguja, hilo blanco y marfil', como: 'No son el mismo color, y a la luz del jardín se nota.' },
        { que: 'Cinta de doble cara', como: 'Para escotes, bajos y el forro del padrino.' },
        { que: 'Tiza blanca', como: 'Tapa una mancha pequeña hasta que acaben las fotos.' },
        { que: 'Zapatos planos', como: 'De tu número. A las dos de la mañana valen más que el vestido.' },
      ]} />
    </GuiaRevista>
  );
}
