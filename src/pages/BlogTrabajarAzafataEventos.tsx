import { ClipboardList, IdCard } from 'lucide-react';
import GuiaRevista, { A, Cifra, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PreguntanEnElStand from '@/components/blog-guia/PreguntanEnElStand';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-azafata-de-eventos';
const C = '#00594F';
const JOOBLE = 'https://es.jooble.org/salary/azafata-eventos/Espa%C3%B1a';
const INDEED = 'https://es.indeed.com/career/azafata-de-eventos/salaries';

export default function BlogTrabajarAzafataEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de azafata de eventos en España (2027)" h1="Cómo trabajar de azafata de eventos: sueldo, requisitos y cómo empezar"
      metaDesc="Guía para trabajar de azafata o azafato de eventos en España: cuánto se cobra por hora según Jooble e Indeed, qué piden las agencias y cómo conseguir los primeros eventos."
      entradilla="Son las nueve menos diez, hay ochenta personas en la cola de acreditaciones y tres te preguntan a la vez, una en alemán. Eso es el trabajo. Se paga por horas, se aprende rápido y cualquiera con calma puede empezar."
      publicada="2026-10-26" migas={[{ nombre: 'Azafatas', href: '/directorio/azafata' }, { nombre: 'Cómo empezar' }]}
      foto={foto('azafata-1', 'Personal atendiendo a visitantes en el mostrador de una feria')} color={C}
      pieza={<PreguntanEnElStand articulo={path} />}
      indice={[{ id: 'pieza', label: 'Te preguntan en cinco idiomas' }, { id: 'sueldo', label: 'Cuánto se cobra' }, { id: 'jornada', label: 'Cómo es un día' }]}
      pregunta="¿Quieres trabajar o buscas personal?"
      caminos={[
        { id: 'trabajar', titulo: 'Quiero trabajar', Icon: IdCard, color: C, indice: [{ id: 'primeros', label: 'Tus tres primeros eventos' }, { id: 'papeles', label: 'Contrato o autónoma' }], contenido: <>
          <H2 id="primeros">Cómo llegar a tus tres primeros eventos</H2>
          <Lista color={C} filas={[
            { que: 'Dos fotos', como: 'Una de cara y otra de cuerpo entero, con luz de ventana, fondo liso y la ropa con la que irías a trabajar. Nada de fotos de boda recortadas.' },
            { que: 'Tus idiomas', como: 'Escribe lo que sabes hacer: «atiendo en inglés y entiendo francés» dice más que un B2. En un congreso lo comprueban en el primer minuto.' },
            { que: 'Lo que ya sabes', como: 'Una tienda, un bar, la recepción de un gimnasio. Todo lo que sea tratar con gente que tiene prisa cuenta como experiencia.' },
            { que: 'Tu ropa', como: 'Traje oscuro, camisa blanca y unos zapatos con los que aguantes ocho horas de pie. Si el evento da uniforme, el calzado sigue siendo tuyo.' },
            { que: 'Tu agenda', como: 'Di qué días puedes y cumple. En este trabajo se repite con quien llega quince minutos antes, no con quien tiene la foto más bonita.' },
          ]} />
          <H2 id="papeles">Contrato o autónoma</H2>
          <P>Lo habitual es que te contrate una agencia o la empresa que organiza. Te dan de alta esos días y tú solo llevas el DNI o NIE y el número de la Seguridad Social. Pide el contrato antes de empezar y guarda las nóminas.</P>
          <P>Ser autónoma tiene sentido cuando ya tienes clientes propios. Hasta entonces, las cuotas se comen lo que ganas en dos o tres días al mes.</P>
          <Invitacion color={C} titulo="Que vean tus idiomas y tus días" texto="Crea tu perfil y recibe las solicitudes de eventos de tu zona." boton="Crear mi perfil de azafata" href="/auth?mode=register&role=azafata" />
        </> },
        { id: 'busco', titulo: 'Busco azafatas', Icon: ClipboardList, color: '#9A3412', indice: [{ id: 'encargo', label: 'Qué contar al pedirlas' }], contenido: <>
          <H2 id="encargo">Qué contar para que vengan las personas adecuadas</H2>
          <Lista color="#9A3412" filas={[
            { que: 'El puesto', como: 'Acreditaciones, sala, guardarropa o stand. Son trabajos distintos y se piden perfiles distintos.' },
            { que: 'Los idiomas', como: 'Cuáles hacen falta de verdad y para qué: no es igual indicar un aseo que explicar un producto.' },
            { que: 'El horario', como: 'Hora de llegada, descansos y si coméis allí. Ocho horas de pie sin pausa se notan en la cara de quien recibe.' },
            { que: 'El uniforme', como: 'Si lo pones tú, pide las tallas una semana antes.' },
          ]} />
          <P>Para saber qué cuesta, mira el <A href="/blog/precio-azafatas-eventos-espana">precio de las azafatas para eventos</A>.</P>
          <Invitacion color="#9A3412" titulo="Busca por ciudad" texto="Guarda a quien te encaje con el botón «+» y escríbeles a todas a la vez, con un solo formulario." boton="Ver azafatas y azafatos" href="/directorio/azafata" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra una azafata de eventos por hora?', a: 'Según Jooble, el salario medio de una azafata de eventos en España es de 9,49 € por hora (1.328 € al mes), con datos de octubre de 2026. Indeed da 9,63 € por hora para azafato/a en general. Son sueldos de personas contratadas, no tarifas de autónomas.' },
        { q: '¿Necesito experiencia para trabajar de azafata de eventos?', a: 'No siempre. Se contrata a gente sin experiencia en eventos si tiene buen trato con el público. La experiencia y los idiomas dan acceso a ferias y congresos más grandes.' },
        { q: '¿Hay azafatos además de azafatas?', a: 'Sí. Es un trabajo para cualquier persona y se piden azafatos en ferias, eventos deportivos y control de accesos.' },
        { q: '¿Qué idiomas ayudan más?', a: 'El inglés, siempre. A partir de ahí depende de la feria: francés, alemán, italiano y portugués son los que más se oyen en un mostrador en España. Saber indicar el camino ya es un buen principio.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-azafatas-eventos-espana">cuánto cuesta contratar azafatas</A> o con <A href="/blog/como-trabajar-de-camarero-eventos">cómo trabajar de camarero en eventos</A>.</>} tag="Azafatas"
    >
      <P>Recibir, acreditar, acompañar a una ponente que llega tarde, repartir auriculares, cuidar una puerta. Cada evento pide una cosa, y casi siempre te la explican media hora antes. <S>Lo que no te explican es cómo no perder la sonrisa a la séptima hora</S>, y es justo lo que se paga.</P>
      <H2 id="sueldo">Cuánto se cobra</H2>
      <Cifra n="9,49 €/h" color={C}>Salario medio de una azafata de eventos en España según <A href={JOOBLE}>Jooble</A>, a partir de 1.024 sueldos (octubre de 2026). Son 1.328 € al mes a jornada completa.</Cifra>
      <P><A href={INDEED}>Indeed</A> da una cifra casi igual: 9,63 € por hora, con 469 sueldos publicados. Las dos son medias de personas contratadas. Un festivo, una noche o un idioma poco común se pagan aparte, así que pregúntalo antes de decir que sí.</P>
      <P>Pregunta también si te pagan el desplazamiento, la comida y las horas de formación. En una feria de tres días, esa parte puede cambiar bastante lo que te llevas a casa.</P>
      <H2 id="jornada">Cómo es un día de feria</H2>
      <Lista color={C} filas={[
        { que: '7:45', como: 'Llegas, te dan la acreditación y el plano. Recorre el sitio entero antes de que abran: aseos, comedor, salida y enchufes. Es lo que más te van a preguntar.' },
        { que: '9:00', como: 'La cola. Mira a los ojos, busca el nombre, entrega y siguiente. Si algo falla en una acreditación, aparta a esa persona y no pares la fila.' },
        { que: '12:30', como: 'La hora tonta. Se nota quién vale: hay quien mira el móvil y hay quien repone los folletos.' },
        { que: '14:00', como: 'Comes por turnos. Avisa a tu compañera antes de irte, siempre.' },
        { que: '18:30', como: 'Cierre. Recoge, cuenta lo que ha sobrado y pasa las tarjetas de visita a quien toque. Despídete de la persona que organiza por su nombre.' },
      ]} />
    </GuiaRevista>
  );
}
