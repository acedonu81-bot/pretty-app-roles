import { Briefcase, Headphones } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TeOyesHablar from '@/components/blog-guia/TeOyesHablar';
import FichasRealesTira from '@/components/FichasRealesTira';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { TARIFAS, rangoHoras } from '@/data/tarifasDj';

const path = '/blog/dj-empresa-precio';
const C = '#3730A3';

export default function BlogDJEmpresa() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para eventos de empresa: precio 2027" h1="DJ para eventos de empresa: precio y cómo contratar en 2027"
      metaDesc={`Un DJ para una fiesta de empresa sale por ${rangoHoras(4)} las cuatro horas, según lo que publican ${TARIFAS.djs} DJs. A qué volumen va cada momento y qué preguntar.`}
      entradilla="En una boda la gente viene a bailar. En una cena de empresa, primero hay que dejarles hablar. Coge el volumen y prueba."
      publicada="2026-06-07" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'DJs', href: '/contratar-dj' }, { nombre: 'DJ para empresas' }]}
      foto={foto('empresa-1', 'Un hombre con pajarita sirve champán a una invitada en una fiesta', '45% 40%')} color={C}
      pieza={<TeOyesHablar articulo={path} />}
      indice={[{ id: 'pieza', label: 'Ponte tú de DJ' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'equipo', label: '¿Quién pone los altavoces?' }, { id: 'noche', label: 'La noche, hora a hora' }]}
      pregunta="¿Organizas la fiesta o pinchas en ella?"
      caminos={[
        { id: 'organizo', titulo: 'Organizo la fiesta', Icon: Briefcase, color: C, indice: [{ id: 'elegir', label: 'Cinco preguntas al DJ' }], contenido: <>
          <H2 id="elegir">Cinco preguntas antes de decir que sí</H2>
          <Lista color={C} filas={[
            { que: '¿Has hecho cenas de empresa?', como: 'No es lo mismo que una sala. Aquí hay gente de veinte y de sesenta, y el lunes se ven las caras.' },
            { que: '¿Traes micro?', como: 'Siempre hay un discurso que nadie había avisado. Que sea sin cable y con pilas nuevas.' },
            { que: '¿Cuándo montas?', como: 'Si la cena es a las nueve, los altavoces tienen que estar puestos antes de que llegue el primero.' },
            { que: '¿Me haces factura?', como: 'Tu empresa la va a pedir. Y pregunta si el precio lleva ya el IVA.' },
            { que: '¿Qué no vas a poner?', como: 'Dile tú los temas que en tu empresa sobran. Hay canciones que en una boda hacen gracia y aquí acaban en una reunión.' },
          ]} />
          <FichasRealesTira roles={['dj', 'disco-movil']} titulo="DJs que ya están en XPEAK" articlePath={path} />
          <Invitacion color={C} titulo="Di el día, la ciudad y cuántos sois" texto="Ves la tarifa de cada DJ y hablas con él directamente." boton="Ver DJs" href="/contratar-dj" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'repetir', label: 'Que te llamen el año que viene' }], contenido: <>
          <H2 id="repetir">Que te llamen también el año que viene</H2>
          <P>Lo bueno de las empresas es que hacen fiesta todos los años. Quien te contrata no busca al mejor mezclando: busca a alguien que no le dé un susto delante de su jefe.</P>
          <Lista color="#9A3412" filas={[
            { que: 'Llega antes', como: 'Con el equipo puesto y vestido cuando entra el primero. Eso lo cuentan más que la sesión.' },
            { que: 'Baja la música', como: 'Durante la cena, casi nada. Si alguien se acerca a pedirte que bajes, ya vas tarde.' },
            { que: 'Pide el guion', como: 'A qué hora habla quién y cómo se llama. Y prueba el micro con la sala vacía.' },
            { que: 'Manda la factura al día siguiente', como: 'En una empresa pagan por orden de llegada. Pregunta también si te piden número de pedido.' },
          ]} />
          <P>Para facturar tienes que estar de alta. Está explicado paso a paso en <A href="/blog/darse-de-alta-como-dj-autonomo">cómo darse de alta como DJ</A>.</P>
          <Invitacion color="#9A3412" titulo="Enseña que sabes estar en una cena" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para un evento de empresa?', a: `${soloDjTexto(4)}. Si el sitio no tiene sonido, el equipo suma. Pide el precio con el equipo y el desplazamiento incluidos.` },
        { q: '¿Qué tipo de música pone un DJ en una fiesta de empresa?', a: 'Depende del rato. Algo suave en el cóctel, casi de fondo en la cena y canciones que conozca todo el mundo cuando se abre el baile. Con edades tan mezcladas funciona mejor saltar de década que quedarse en un estilo.' },
        { q: '¿Puede el DJ hacer el papel de animador o presentador?', a: 'Algunos sí: presentan a los ponentes, dan paso a los premios o hacen la cuenta atrás de Año Nuevo. No todos lo hacen, así que dilo al pedir presupuesto y pregunta si cambia el precio.' },
        { q: '¿Qué necesita el DJ para montar en un local o en la oficina?', a: 'Un hueco para la mesa, un enchufe que no comparta con la cafetera y poder entrar antes que los invitados. Si es una oficina, avisa a seguridad y pregunta hasta qué hora se puede hacer ruido.' },
        { q: '¿Cuántas horas de DJ hacen falta?', a: 'Si solo quieres baile, dos o tres. Si quieres música desde que entra la gente, cuenta desde el cóctel: salen cinco o seis. Pon la hora de fin por escrito y cuánto cuesta alargar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/ideas-eventos-empresa-originales">ideas para eventos de empresa</A> o con <A href="/blog/como-organizar-evento-corporativo">cómo organizar uno entero</A>.</>} tag="DJ"
    >
      <Cifra n={rangoHoras(4)} color={C}>por cuatro horas de DJ, sin equipo. Sale de la tarifa que publican {TARIFAS.djs} DJs en XPEAK, quitando los más baratos y los más caros.</Cifra>
      <P>Es el mismo precio que para otra fiesta. No hemos encontrado a nadie que publique tarifas solo para empresas, así que <S>si te cobran más «por ser empresa», pregunta qué lleva de más</S>. A veces hay motivo: montar a las tres de la tarde, esperar toda la cena o llevar micros para los premios.</P>
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj filas={[
        { que: 'Cóctel o cena: solo el DJ, 4 horas', precio: rangoHoras(4) },
        { que: 'La noche entera: solo el DJ, 6 horas', precio: rangoHoras(6) },
        { que: 'Disco móvil con su equipo, 4 horas', precio: rangoDiscoMovil(4) },
        { que: 'DJ para cualquier evento, lo habitual en España', precio: '350-500 €' },
      ]} fuentes={['xpeak', 'disco', 'cronoshare']} />
      <H2 id="equipo">¿Quién pone los altavoces?</H2>
      <P>Es la pregunta que más cambia el precio. En un hotel o en un salón de bodas suele haber sonido y el DJ va solo a pinchar. En la oficina, en una terraza o en una nave vacía lo tiene que llevar él, y descargarlo, y recogerlo a las tres de la mañana.</P>
      <P>Llama al sitio y pregunta tres cosas: si tienen altavoces, si dejan usarlos y hasta qué hora. Con esa respuesta, cualquier DJ te da el precio en el mismo mensaje.</P>
      <FotoGrande foto={foto('empresa-2', 'Cuatro personas vestidas de fiesta charlan con una copa junto a unos globos', '60% 50%')} pie="Primera hora. Todavía hablan de trabajo. Música bajita y paciencia." />
      <H2 id="noche">La noche, hora a hora</H2>
      <Lista color={C} filas={[
        { que: 'El cóctel', como: 'La gente llega a goteo y no sabe con quién ponerse. Un poco de música tapa ese silencio incómodo.' },
        { que: 'La cena', como: 'Lo más bajo de la noche. En las mesas se han sentado juntos los que nunca se hablan: deja que lo hagan.' },
        { que: 'El discurso', como: 'Silencio y micro abierto. Pactad una seña, porque el jefe siempre se levanta cinco minutos antes.' },
        { que: 'El baile', como: 'La primera canción la tiene que conocer todo el mundo, desde el becario hasta quien se jubila. Si se vacía la pista en ese momento, piden el abrigo.' },
        { que: 'El final', como: 'Acaba arriba. Mejor cortar con la pista llena que ver cómo se va quedando solo el de contabilidad.' },
      ]} />
    </GuiaRevista>
  );
}
