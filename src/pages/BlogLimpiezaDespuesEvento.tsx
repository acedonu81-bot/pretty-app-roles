import { Building2, SprayCan } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import RecogeElSalon from '@/components/blog-guia/RecogeElSalon';
import { foto } from '@/components/blog-guia/fotos';

/* Ninguna fuente publica precios de limpieza para bodas o eventos: miden limpieza
   general por horas. Se dice tal cual y no se calcula ningún total (30 oct 2026). */
const path = '/blog/limpieza-despues-de-un-evento';
const C = '#0F766E';
const TRUST = 'https://trustlocal.es/coste/empresa-de-limpieza-coste/';
const LIMPIEZA = 'https://limpieza.ai/blog/precio-hora-limpieza/';
const HABITISSIMO = 'https://www.habitissimo.es/pro/master-clean-667c26d2127ae';

export default function BlogLimpiezaDespuesEvento() {
  return (
    <GuiaRevista
      path={path} titulo="Limpieza después de un evento: qué incluye y cómo pedir presupuesto (2027)" h1="Limpieza después de un evento: qué incluye y cómo pedir presupuesto (2027)"
      metaDesc="Cuánto cuesta la hora de limpieza según las tarifas publicadas, qué se recoge antes, durante y después de un evento y qué datos dar para que te den precio."
      entradilla="A las seis de la mañana se ha ido todo el mundo menos el confeti."
      publicada="2026-10-30" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Limpieza', href: '/directorio/limpieza' }, { nombre: 'Después de un evento' }]}
      foto={foto('limpieza-1', 'Suelo oscuro y mojado cubierto de confeti de papel, corazones y pétalos después de una boda', '50% 60%')} color={C}
      pieza={<RecogeElSalon articulo={path} />}
      indice={[{ id: 'pieza', label: 'Recoge tú el salón' }, { id: 'precio', label: 'Cuánto cuesta la hora' }, { id: 'cuando', label: 'Antes, durante y después' }, { id: 'datos', label: 'Qué decir para que te den precio' }]}
      pregunta="¿Buscas quien limpie o limpias?"
      caminos={[
        { id: 'busco', titulo: 'Busco quien limpie', Icon: Building2, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntar antes' }], contenido: <>
          <H2 id="preguntar">Qué preguntar antes</H2>
          <Lista color={C} filas={[
            { que: '¿Traéis los productos?', como: 'Muchas empresas los incluyen. Muchas no son todas.' },
            { que: '¿Tenéis seguro?', como: 'Que te lo manden por escrito. Un suelo de madera mal fregado cuesta más que la fiesta.' },
            { que: '¿Hay un mínimo de horas?', como: 'En algunas son dos. Para recoger un salón pequeño te puede sobrar una.' },
            { que: '¿Cobráis más el domingo?', como: 'Y de noche. Es justo cuando los vas a necesitar.' },
            { que: '¿Os lleváis la basura?', como: 'O la dejáis en bolsas en la puerta, y el lunes me llama el dueño del local.' },
          ]} />
          <Invitacion color={C} titulo="Busca a alguien de tu ciudad" texto="Dile metros, cuántos erais y a qué hora puede entrar." boton="Ver limpieza para eventos" href="/directorio/limpieza" />
        </> },
        { id: 'limpio', titulo: 'Me dedico a limpiar', Icon: SprayCan, color: '#1E40AF', indice: [{ id: 'eventos', label: 'Un evento no es una oficina' }], contenido: <>
          <H2 id="eventos">Un evento no es una oficina</H2>
          <P>Pide fotos del sitio antes de dar precio, y pregunta por el confeti. Si hay césped, pregunta dos veces. Lo que en una oficina es una pasada, aquí es vino seco, cera y papelitos metidos en las juntas.</P>
          <P>Haz fotos al entrar y al salir. Si el local dice que falta una silla, tú ya sabes a qué hora faltaba.</P>
          <P>Y habla con las fincas. Quien organiza una boda contrata una vez en la vida; la finca, todos los sábados.</P>
          <Invitacion color="#1E40AF" titulo="Que te encuentren cuando acaba la fiesta" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta limpiar un local después de una boda?', a: 'No hay un precio publicado para bodas ni eventos. Lo que sí publican las empresas es la hora de limpieza general, de 15 a 25 € por persona según la fuente y la ciudad. El total depende de cuántas personas y horas hagan falta, y eso lo calcula cada empresa con tus metros y tus invitados.' },
        { q: '¿Se cobra por horas o por metros?', a: 'Por horas y por persona. Los metros te los piden para calcular cuánta gente mandar y cuánto van a tardar.' },
        { q: '¿Cuándo hay que contratarla?', a: 'Una o dos semanas antes. Si es para un domingo por la mañana, antes todavía. Llamar el sábado a medianoche no suele salir bien.' },
        { q: '¿Me pueden quitar la fianza del local si no limpio?', a: 'Depende de tu contrato. Mira si pone «barrido» o «limpio», y a qué hora tienes que devolver las llaves. Haz fotos antes de irte.' },
      ]}
      sigue={<>Sigue con <A href="/blog/checklist-organizar-evento-sala">la lista para organizar un evento en una sala</A> o con <A href="/blog/locales-para-eventos-madrid">los locales para eventos en Madrid</A>.</>} tag="Eventos"
    >
      <P>Lo primero que hay que mirar es el contrato del local. <S>«Entregar barrido» y «entregar limpio» son dos domingos muy distintos</S>, y la fianza va detrás de esa palabra.</P>
      <H2 id="precio">Cuánto cuesta la hora</H2>
      <Cifra n="18-25 €" color={C}>por hora cobra de media una empresa de limpieza en 2026, según <A href={TRUST}>Trustlocal</A>. En Madrid y Barcelona, de 18 a 30 €.</Cifra>
      <div className="mb-8"><PreciosDj filas={[
        { que: 'Empresa con seguro y productos, por hora', precio: '17-22 €' },
        { que: 'Más, si es fin de semana o fuera de horario', precio: '15-20 %' },
        { que: 'Una empresa de Madrid que limpia tras eventos, por hora', precio: '15 €' },
        { que: 'La misma, de siete de la tarde a ocho de la mañana', precio: '20 €' },
      ]} fuentes={[]} /></div>
      <P>Las dos primeras son de <A href={LIMPIEZA}>Limpieza.ai</A> y las dos últimas, de <A href={HABITISSIMO}>una empresa en Habitissimo</A>. Leídas el 30 de octubre de 2026.</P>
      <P>Ojo: son precios de limpieza normal. Nadie publica lo que cuesta dejar una finca después de una boda, y no vamos a inventarlo. Es más trabajo que una oficina, eso seguro.</P>
      <FotoGrande foto={foto('limpieza-3', 'Un fregadero de acero con una sartén quemada, cazos y botes sucios', '50% 55%')} pie="La cocina se olvida siempre. Pregunta si el catering se lleva lo suyo sucio o te lo deja aquí." />
      <H2 id="cuando">Antes, durante y después</H2>
      <Lista color={C} filas={[
        { que: 'Antes', como: 'Si el sitio lleva semanas cerrado. Los baños y los cristales, sobre todo.' },
        { que: 'Durante', como: 'Una persona que mire los baños y recoja vasos. En una cena de dos horas sobra. En una boda larga se nota a las dos de la mañana.' },
        { que: 'Después', como: 'Lo que casi todo el mundo pide. Basura, suelos, baños y cocina.' },
      ]} />
      <H2 id="datos">Qué decir para que te den precio</H2>
      <P>Con esto te contestan con un número a la primera:</P>
      <Lista color={C} filas={[
        { que: 'Dónde', como: 'Y si hay ascensor. Bajar treinta bolsas por la escalera también se cobra.' },
        { que: 'Cuánto', como: 'Metros a ojo y cuántos vais a ser.' },
        { que: 'Cuándo', como: 'A qué hora acaba y desde qué hora se puede entrar. Y hasta cuándo.' },
        { que: 'Qué', como: 'Salón, cocina, baños, terraza. Y si vais a tirar confeti, dilo.' },
      ]} />
    </GuiaRevista>
  );
}
