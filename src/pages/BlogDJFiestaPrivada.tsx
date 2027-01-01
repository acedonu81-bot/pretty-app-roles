import { Headphones, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElVecinoDeAbajo from '@/components/blog-guia/ElVecinoDeAbajo';
import { foto } from '@/components/blog-guia/fotos';
import { presupuestosDjTexto } from '@/data/presupuestosDj';
import { discoMovilTexto, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { TARIFAS, rangoHoras } from '@/data/tarifasDj';

const path = '/blog/dj-para-fiesta-privada-precio';
const C = '#1D3A8A';
const LEY_RUIDO = 'https://www.boe.es/buscar/act.php?id=BOE-A-2005-20792';

export default function BlogDJFiestaPrivada() {
  return (
    <GuiaRevista
      path={path} titulo="DJ fiesta privada: precio y qué incluye 2027" h1="DJ para una fiesta privada: cuánto cuesta en 2027 y hasta qué hora puede sonar"
      metaDesc={`Un DJ para una fiesta privada cuesta ${rangoHoras(4)} las 4 horas, y ${rangoDiscoMovil(4)} si trae el equipo. Qué incluye, qué preguntar y cómo no acabar con el vecino en la puerta.`}
      entradilla="Al DJ le pagas tú. Que la fiesta llegue a las dos depende del vecino de abajo."
      publicada="2026-05-23" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }}
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Fiesta privada' }]}
      foto={foto('fiestapriv-1', 'Una pareja vestida de fiesta se hace una foto con el móvil delante de una cortina de tiras brillantes', '45% 30%')} color={C}
      pieza={<ElVecinoDeAbajo articulo={path} />}
      indice={[{ id: 'pieza', label: 'El vecino de abajo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'equipo', label: 'Con altavoces o sin ellos' }, { id: 'ruido', label: 'Hasta qué hora' }]}
      pregunta="¿Das la fiesta o la pinchas?"
      caminos={[
        { id: 'fiesta', titulo: 'Doy la fiesta', Icon: PartyPopper, color: C, indice: [{ id: 'cerrar', label: 'Lo que hay que dejar hablado' }], contenido: <>
          <H2 id="cerrar">Lo que hay que dejar hablado</H2>
          <Lista color={C} filas={[
            { que: 'Las horas', como: 'De qué hora a qué hora, y cuánto cuesta una más. A la una y media nadie negocia bien.' },
            { que: 'El equipo', como: 'Si trae altavoces, luces y micro. Mándale una foto del sitio y del enchufe.' },
            { que: 'El viaje', como: 'Si vienes de otra ciudad, pide el precio con la gasolina dentro.' },
            { que: 'El montaje', como: 'Pregunta cuánto tarda. Que no esté tirando cables cuando llegue la gente.' },
            { que: 'La música', como: 'Tres canciones que sí y tres que ni hablar. Con eso trabaja mejor que con una lista de cien.' },
          ]} />
          <P>Escríbelo en un mensaje y que te conteste que sí. No hace falta más papel que ese para una fiesta en casa.</P>
          <Invitacion color={C} titulo="Encuentra DJ para tu fiesta" texto="Con su precio por hora, su ciudad y sus sesiones." boton="Ver DJs" href="/contratar-dj" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'casa', label: 'Pinchar en una casa' }], contenido: <>
          <H2 id="casa">Pinchar en una casa</H2>
          <P>Lleva el equipo pequeño. En un salón de treinta metros dos altavoces de diez pulgadas sobran, y el grave gordo es justo lo que baja por el techo del vecino.</P>
          <P>Pregunta antes tres cosas: qué piso es, si hay ascensor y quién vive debajo. Y lleva una alfombrilla para poner el altavoz encima. Parece una tontería hasta que lo pruebas.</P>
          <P>Cuando sean las once, baja los graves tú, sin que te lo pidan. El dueño de la casa se da cuenta de quién le ha salvado la noche.</P>
          <Invitacion color="#9A3412" titulo="Que te encuentren para la próxima" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una fiesta privada?', a: `${soloDjTexto(4)}. Si no hay sonido en el sitio, ${discoMovilTexto(4)}. ${presupuestosDjTexto}.` },
        { q: '¿El DJ tiene que llevar su propio equipo?', a: 'Depende de lo que acordéis. Muchos llevan solo su mesa y cuentan con que haya altavoces. Si en el sitio no hay nada, pide una disco móvil o un DJ con equipo, y pregunta qué trae exactamente.' },
        { q: '¿Con cuánta antelación hay que contratar el DJ?', a: 'Para un sábado de mayo a octubre, un mes o mes y medio. El resto del año suele bastar con dos semanas. Si es para este fin de semana, manda la solicitud igual: siempre hay alguien a quien se le ha caído una fecha.' },
        { q: '¿El DJ acepta peticiones de canciones?', a: 'En una fiesta privada, casi todos. Dale antes las que no pueden faltar y las que no quieres oír, y deja que él elija el momento.' },
        { q: '¿Hasta qué hora se puede poner música en casa?', a: 'Lo decide cada ayuntamiento. La norma estatal del ruido cuenta la noche de 23:00 a 7:00, y a partir de esa hora los límites son más estrictos. Mira la ordenanza de tu ciudad antes de prometer una fiesta hasta las tres.' },
      ]}
      sigue={<>Si es un cumpleaños, mira <A href="/blog/dj-para-cumpleanos-precio">lo que cuesta el DJ para un cumple</A>. Y si no sabes dónde buscarlo, <A href="/blog/mejores-plataformas-contratar-dj-espana">aquí están las cinco maneras</A>.</>} tag="DJ"
    >
      <Cifra n={rangoHoras(4)} color={C}>cobra un DJ por cuatro horas. Es la mitad central de lo que publican {TARIFAS.djs} DJs en XPEAK ({TARIFAS.fecha}).</Cifra>
      <H2 id="precio">Cuánto cuesta</H2>
      <Lista color={C} filas={[
        { que: 'Tres horas', como: <>{rangoHoras(3)}. Una cena que acaba en baile.</> },
        { que: 'Cuatro horas', como: <>{rangoHoras(4)}. Lo que dura casi cualquier fiesta en casa.</> },
        { que: 'Cinco horas', como: <>{rangoHoras(5)}. Para un local o una casa de campo, sin nadie debajo.</> },
        { que: 'Con altavoces', como: <>{rangoDiscoMovil(4)} las cuatro horas. Es el precio de una disco móvil, que trae todo.</> },
      ]} />
      <P><S>Lo que han pedido de verdad.</S> {presupuestosDjTexto}.</P>
      <P>Las tres primeras son solo el DJ. En <A href="https://www.cronoshare.com/servicios/djs-profesionales">Cronoshare</A> la horquilla habitual en España, para cualquier evento, es de 350-500 €.</P>
      <H2 id="equipo">Con altavoces o sin ellos</H2>
      <P>Hay un truco para saberlo. Si sois menos de veinte y estáis en un salón, el altavoz bueno que ya tienes vale, y el DJ se conecta. Si sois cuarenta en un local vacío, no vale.</P>
      <P>Pide luces aunque te parezcan de más. <S>Con la lámpara del techo encendida no baila nadie</S>. Dos focos de color apuntando a la pared hacen más por la pista que cien euros de sonido.</P>
      <FotoGrande foto={foto('fiestapriv-2', 'Dos vecinos asomados de noche a una ventana, mirando a la calle', '45% 25%')} pie="Avísales antes y estarán de tu parte. O por lo menos en la cama." />
      <H2 id="ruido">Hasta qué hora</H2>
      <P>La <A href={LEY_RUIDO}>norma estatal del ruido</A> parte el día en tres: de siete a siete es de día, hasta las once es la tarde y de once a siete es de noche. De noche el límite baja. Luego cada ayuntamiento pone su ordenanza y sus multas, así que mira la del tuyo.</P>
      <P>Lo que funciona en un piso es más sencillo. Una nota en el ascensor tres días antes, con tu teléfono. A las once, ventanas cerradas y graves abajo. A la una, música de estar sentados.</P>
      <P>Y si quieres baile hasta las cuatro, no lo hagas en casa. Alquila un local y duerme tranquilo tú también.</P>
    </GuiaRevista>
  );
}
