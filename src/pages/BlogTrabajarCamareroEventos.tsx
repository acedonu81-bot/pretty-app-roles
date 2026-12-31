import { Briefcase, Users } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaBandeja from '@/components/blog-guia/LaBandeja';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { STAFF } from '@/data/preciosDjFuentes';
import { MINIMO_JORNADA, rangoPersonal } from '@/data/preciosOficios';

const ESTATUTO = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430';
const ALIMENTOS = 'https://www.boe.es/buscar/doc.php?id=BOE-A-2010-2696';

const path = '/blog/como-trabajar-de-camarero-eventos';
const C = '#9F1239';

export default function BlogTrabajarCamareroEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Trabajar de camarero de eventos: requisitos y sueldo 2027" h1="Cómo trabajar de camarero en bodas y eventos"
      metaDesc="Qué te piden para trabajar de camarero en bodas y eventos, cuánto se cobra en 2027, qué llevar el primer día y cómo conseguir más fines de semana."
      entradilla="Qué te piden, qué se cobra y qué pasa el primer día. Empieza por lo que más asusta: la bandeja."
      publicada="2026-06-02" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Camareros"
      migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Trabajar en eventos' }]}
      foto={foto('camtra-1', 'Una camarera ofrece una bandeja llena de copas de cava', '45% 40%')} color={C}
      pieza={<LaBandeja articulo={path} />}
      indice={[{ id: 'pieza', label: 'La prueba de la bandeja' }, { id: 'requisitos', label: 'Qué te piden' }, { id: 'sueldo', label: 'Cuánto se cobra' }, { id: 'primer', label: 'Tu primer día' }, { id: 'papeles', label: 'Los papeles' }]}
      pregunta="¿Buscas trabajo o buscas camareros?"
      caminos={[
        { id: 'busco', titulo: 'Busco trabajo', Icon: Briefcase, color: C, indice: [{ id: 'mas', label: 'Que te vuelvan a llamar' }], contenido: <>
          <H2 id="mas">Que te vuelvan a llamar</H2>
          <P>El jefe de sala se queda con tres nombres cada noche: el que llegó antes, el que no se escondió al recoger y el que avisó con tiempo cuando no podía ir. Con eso trabajas todos los fines de semana de mayo a octubre.</P>
          <P>Apunta los sitios donde has estado y cuánta gente había. «Boda de 180 en una finca, servicio en mesa» dice más que «tengo experiencia».</P>
          <Invitacion color={C} titulo="Pon tu tarifa y tus días libres" texto="Te ven quienes montan bodas y fiestas en tu zona." boton="Crear mi perfil de camarero" href="/auth?mode=register&role=staff" />
        </> },
        { id: 'contrato', titulo: 'Busco camareros', Icon: Users, color: '#1E40AF', indice: [{ id: 'cuantos', label: 'Cuántos necesitas' }], contenido: <>
          <H2 id="cuantos">Cuántos necesitas</H2>
          <P>Depende de cómo se sirva. En un cóctel de pie hacen falta menos que en una cena sentada con tres platos. Di cuántos invitados son, si hay barra y quién recoge al final, y te saldrá un número razonable.</P>
          <P>Tienes la cuenta hecha en <A href="/blog/cuanto-cobra-un-camarero-de-eventos">cuánto cobra un camarero de eventos</A>.</P>
          <Invitacion color="#1E40AF" titulo="Di el día y los invitados" texto="Te contestan los que están libres." boton="Ver camareros" href="/contratar-camareros" />
        </> },
      ]}
      faqs={[
        { q: '¿Hace falta experiencia para ser camarero de eventos?', a: 'Para el primer día, no. Muchos caterings cogen gente nueva en primavera para pasar bandejas, montar mesas y recoger. Para servir en mesa sí suelen pedirla.' },
        { q: '¿Cuánto se cobra por una boda?', a: `Quienes publican su tarifa en XPEAK cobran ${STAFF.rango.replace('-', ' a ')} la hora. Una boda de 8 horas sale por ${rangoPersonal(8)}. Contratado, nunca por debajo de ${MINIMO_JORNADA.a2027} la jornada completa en 2027.` },
        { q: '¿Hace falta el carné de manipulador de alimentos?', a: 'El carné oficial ya no existe. La formación sí hace falta, y es la empresa quien tiene que asegurarse de que la tienes. Un curso corto con su certificado te ahorra explicaciones.' },
        { q: '¿Se puede trabajar con 16 o 17 años?', a: 'Con permiso de los padres y sin horario de noche. El Estatuto de los Trabajadores prohíbe a los menores de 18 trabajar entre las diez de la noche y las seis, así que casi todas las bodas quedan fuera.' },
        { q: '¿Qué ropa hay que llevar?', a: 'Pregunta siempre. Lo habitual es pantalón negro, camisa blanca o negra sin logos y zapato negro cerrado con suela que no resbale. El delantal suele ponerlo el catering.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-camarero-de-eventos">cuánto cobra un camarero de eventos</A> o mira <A href="/blog/como-trabajar-de-azafata-de-eventos">cómo trabajar de azafata</A>.</>}
    >
      <H2 id="requisitos">Qué te piden</H2>
      <P>Menos de lo que parece. Tener 18 años si se acaba de noche, aguantar ocho horas de pie y poder llegar a una finca donde no para ningún autobús. <S>El coche te abre más puertas que el currículum.</S></P>
      <Lista color={C} filas={[
        { que: 'Bandeja', como: 'Se aprende en casa con vasos de agua. Va sobre la palma abierta y pegada al hombro, y se descarga siempre de lados opuestos.' },
        { que: 'Alimentos', como: <>El carné oficial se eliminó <A href={ALIMENTOS}>en 2010</A>. Lo que se pide es formación, y te la tiene que garantizar la empresa.</> },
        { que: 'Idiomas', como: 'En la costa y en Madrid, el inglés se paga. Con decir los platos y las alergias tienes mucho ganado.' },
      ]} />
      <H2 id="sueldo">Cuánto se cobra</H2>
      <PreciosDj grande
        filas={[
          { que: 'Por hora', precio: STAFF.rango },
          { que: 'Una boda, 8 horas', precio: rangoPersonal(8) },
          { que: 'Un cóctel, 4 horas', precio: rangoPersonal(4) },
          { que: 'Mínimo legal en 2027, jornada completa', precio: MINIMO_JORNADA.a2027 },
        ]}
        fuentes={['staff', 'minimo']}
      />
      <P>Pregunta desde qué hora cuentan. Hay sitios que pagan desde que llegas a montar y otros desde que entra el primer invitado, y en medio van dos horas.</P>
      <FotoGrande foto={foto('camtra-3', 'Un camarero sirve cava con guante blanco sobre una bandeja', '50% 45%')} pie="El cava se sirve despacio y en dos veces. Con prisas, la mitad se queda en el mantel." />
      <H2 id="primer">Tu primer día</H2>
      <Lista color={C} filas={[
        { que: 'Al llegar', como: 'Pregunta quién manda en sala y quédate con su cara. Es la única persona a la que tienes que hacer caso.' },
        { que: 'Montaje', como: 'Mesas, sillas, copas repasadas con un paño. Aquí se ve quién sabe y quién mira.' },
        { que: 'Cóctel', como: 'Empieza por el fondo, que es donde nunca llega nada. Y aprende qué lleva cada bocado: te lo van a preguntar por las alergias.' },
        { que: 'Cena', como: 'Todos los platos de una mesa salen a la vez. Si vas solo a una mesa de diez, algo ha fallado: pide ayuda.' },
        { que: 'Recogida', como: 'Son las tres y quedan doscientas copas. El que se queda sin que se lo pidan es el que repite.' },
      ]} />
      <Cifra n="2 h" color={C}>Lo que suele pasar entre que llegas y que entra el primer invitado. Come algo antes de salir de casa: hasta que no acabe la cena no vas a parar.</Cifra>
      <H2 id="papeles">Los papeles</H2>
      <P>Si el catering te dice cuándo, dónde y cómo, eres su empleado, aunque sea una noche. El contrato y el alta en la Seguridad Social van antes de empezar, no el lunes siguiente. Si te haces daño con una bandeja, esa es la diferencia entre estar de baja y estar en casa sin cobrar.</P>
      <P>Los menores de 18 años no pueden hacer horas extra ni trabajar de noche: está en <A href={ESTATUTO}>el artículo 6 del Estatuto de los Trabajadores</A>.</P>
    </GuiaRevista>
  );
}
