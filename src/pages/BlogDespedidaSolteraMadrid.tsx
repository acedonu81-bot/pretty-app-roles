import { PartyPopper, Wine } from 'lucide-react';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SeCaeGente from '@/components/blog-guia/SeCaeGente';
import { foto } from '@/components/blog-guia/fotos';
import { usePrecioReal } from '@/lib/precioReal';
import { ventanaActiva } from '@/config/ventanasPrueba';

const path = '/blog/despedida-de-soltera-madrid-cuanto-cuesta';
const C = '#9D174D';
const VENUU = 'https://venuu.com/es/despedidas-de-soltero-madrid';
const CONSUMOTECA = 'https://www.consumoteca.com/ocio/despedidas-en-2024/';

export default function BlogDespedidaSolteraMadrid() {
  const dj = usePrecioReal(['dj', 'disco-movil']);
  const destino = ventanaActiva('despedidas') ? '/despedidas-madrid' : '/contratar-dj/madrid';
  return (
    <GuiaRevista
      path={path} titulo="Despedida de soltera en Madrid: cuánto cuesta y cómo organizarla (2027)" h1="Despedida de soltera en Madrid: cuánto cuesta y cómo organizarla (2027)"
      metaDesc="Qué cuesta una despedida de soltera o de soltero en Madrid: local, actividades, DJ y cena, con precios publicados y su fuente, y cómo repartirlo cuando alguien se cae."
      entradilla="Te ha tocado organizarla. Hay un grupo de WhatsApp con doce personas, cuarenta mensajes y ninguna fecha."
      publicada="2026-10-31" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Despedidas', href: destino }, { nombre: 'Despedida en Madrid' }]}
      foto={foto('despedida-1', 'Dos mujeres se ríen a carcajadas entre confeti de colores', '50% 40%')} color={C}
      pieza={<SeCaeGente articulo={path} />}
      indice={[{ id: 'pieza', label: 'Se cae gente' }, { id: 'cuanto', label: 'Cuánto cuesta cada cosa' }, { id: 'orden', label: 'En qué orden se organiza' }]}
      pregunta="¿Fiesta en un local o plan de día?"
      caminos={[
        { id: 'fiesta', titulo: 'Fiesta en un local', Icon: PartyPopper, color: C, indice: [{ id: 'local', label: 'Qué mirar en el local' }], contenido: <>
          <H2 id="local">Qué mirar en el local</H2>
          <Lista color={C} filas={[
            { que: 'Hasta cuándo', como: 'La hora de cerrar y la de bajar la música. A veces no es la misma y nadie lo dice.' },
            { que: 'Qué podéis llevar', como: 'Tarta, decoración, bebida, un DJ. Hay sitios que obligan a usar lo suyo.' },
            { que: 'El mínimo', como: 'Muchos piden un consumo o un número de personas. Con dos bajas te quedas por debajo y lo pagáis igual.' },
            { que: 'La fianza', como: 'Cuánto es, cuándo la devuelven y por qué se la quedarían.' },
          ]} />
          <Invitacion color={C} titulo="Pon la música y olvídate del altavoz" texto="Di la fecha, la zona y cuántas sois. Te escriben DJs de Madrid que tienen esa noche libre." boton="Ver quién puede" href={destino} />
          <P>¿Aún no tienes sitio? <b>Komvo</b>, que colabora con nosotros, reserva locales para grupos en Madrid.</P>
          <KomvoBanner origen="blog" />
        </> },
        { id: 'dia', titulo: 'Plan de día', Icon: Wine, color: '#0E7490', indice: [{ id: 'plan', label: 'Que no sea una excursión' }], contenido: <>
          <H2 id="plan">Que no sea una excursión</H2>
          <P>Una actividad por la mañana, comida larga y una cosa por la noche. Con tres actividades en un día llegáis todas agotadas a la cena, y la novia la primera.</P>
          <P>Deja un hueco de dos horas en medio sin nada. Alguien perderá un tren, alguien querrá ducharse y las demás se quedarán hablando, que es a lo que habíais ido.</P>
          <P>Y pregunta a la novia lo que no quiere. No hace falta contarle el plan. Basta con saber que odia las diademas.</P>
          <Invitacion color="#0E7490" titulo="¿Coméis en una casa?" texto="También hay catering, camareros y food trucks que van donde les digas." boton="Ver caterings" href="/contratar-catering" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una despedida de soltera en Madrid?', a: 'Depende de cuántas cosas sumes. Con las cifras publicadas: cada actividad cuesta de 30 a 100 € por persona (Consumoteca, enero de 2024); un local para fiesta privada arranca en 15 a 35 € por persona o en unos 445 a 533 € por día de alquiler (Venuu, octubre de 2026), y el DJ se paga por horas. Suma lo que elijas y divide entre las que vayan de verdad.' },
        { q: '¿Quién paga la despedida?', a: 'Lo normal es repartirlo entre el grupo y que la novia o el novio no paguen, pero no hay una regla. Acordadlo antes de reservar y dejad escrito lo que cuesta cada cosa.' },
        { q: '¿Con cuánta antelación hay que reservar?', a: 'Si cae en fin de semana de primavera o verano, en cuanto tengáis fecha. Los locales y los profesionales cierran esos sábados pronto.' },
        { q: '¿Cuánto cobra un DJ para una despedida?', a: dj ? `La mitad de los ${dj.n} DJs y discos móviles que publican su tarifa en XPEAK cobra entre ${dj.p25} y ${dj.p75} € la hora. Si el local no tiene sonido, pregunta si lo lleva y si va incluido.` : 'Se cobra por horas y cambia según el DJ y si lleva equipo. Si el local no tiene sonido, pregunta si lo pone él y si va incluido.' },
        { q: '¿Qué hago si alguien se cae a última hora?', a: 'Decididlo antes: que la señal no se devuelva es lo más limpio, porque con ella se han pagado las cosas que no dependen de cuántas vayáis. Lo que va por persona, como la cena, confírmalo lo más tarde que te deje el sitio.' },
      ]}
      sigue={<>Sigue con <A href="/blog/locales-para-eventos-madrid">los locales para eventos en Madrid</A> o con <A href="/blog/dj-para-fiesta-privada-precio">lo que cuesta un DJ para una fiesta privada</A>.</>} tag="Eventos"
    >
      <P>Hay dos clases de gasto. <S>Lo que va por persona</S>, como la cena o el spa, y lo que cuesta igual seáis ocho o quince: el local, el DJ, el autobús. Lo segundo es lo que se dispara cuando alguien se cae.</P>
      <H2 id="cuanto">Cuánto cuesta cada cosa</H2>
      <Cifra n="30-100 €" color={C}>por persona cuesta cada actividad, según <A href={CONSUMOTECA}>Consumoteca</A> (enero de 2024). Es la cifra más repetida, así que cuéntala por actividad y no por despedida.</Cifra>
      <P>De locales hay precios de salida en las fichas de <A href={VENUU}>Venuu</A>, leídas el 31 de octubre de 2026:</P>
      <Lista color={C} filas={[
        { que: '15 €', como: 'por persona en TBC, un bar de copas para fiestas privadas.' },
        { que: '30 €', como: 'por persona en Pangea Restaurante, y 35 € en Para Você.' },
        { que: '445 €', como: 'al día en Espacio Elite, en Casarrubios del Monte. Barato, pero hay que llegar.' },
        { que: '500 €', como: "al día en SLEEP'N Rooftop, en Madrid, y 533 € en Espacio Torrejón, en Pinto." },
      ]} />
      <P>Son precios «desde». {dj ? `Para la música, la mitad de los ${dj.n} DJs y discos móviles que publican tarifa en XPEAK cobra entre ${dj.p25} y ${dj.p75} € la hora.` : 'La música se paga por horas, y cada DJ pone su tarifa.'}</P>
      <FotoGrande foto={foto('despedida-2', 'Un grupo de amigas vestidas de rosa posa de noche en una calle estrecha', '50% 45%')} pie="La foto de siempre. Para que salga, alguien tuvo que mandar cuarenta mensajes." />
      <H2 id="orden">En qué orden se organiza</H2>
      <Lista color={C} filas={[
        { que: 'La fecha', como: 'Dos opciones y una encuesta que cierra el domingo. Si preguntas «¿cuándo os viene bien?», no acaba nunca.' },
        { que: 'El dinero', como: 'Un tope por persona, antes de enseñar planes. Hay quien no va a decir en el grupo que no le llega.' },
        { que: 'La señal', como: 'Pídela ya. La que paga, va. Las demás están pensándoselo.' },
        { que: 'Y entonces, reservar', como: 'Primero el sitio, luego la música y la cena, y lo último las camisetas.' },
      ]} />
    </GuiaRevista>
  );
}
