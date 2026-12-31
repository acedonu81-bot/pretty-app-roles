import { ClipboardList, Users } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DondeEstaba from '@/components/blog-guia/DondeEstaba';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/software-para-organizar-eventos';
const C = '#9A3412';
/** Precios de Trello leídos el 31 dic 2026. */
const TRELLO = 'https://trello.com/es/pricing';

export default function BlogSoftwareGestionEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Software para organizar eventos: qué debe tener y cómo elegirlo (2027)" h1="Software para organizar eventos: qué debe tener y cómo elegirlo"
      metaDesc="Qué funciones debe tener una herramienta de gestión de eventos: directorio de proveedores, contratos, presupuesto y comunicación centralizada."
      entradilla="Un evento no se te va de las manos por falta de ganas. Se te va porque cada cosa está en un sitio. Compruébalo con una pregunta de lo más normal."
      publicada="2026-07-16" migas={[{ nombre: 'Organizar eventos', href: '/organizar-eventos' }, { nombre: 'Software' }]}
      foto={foto('software-1', 'Una persona toma notas a mano en una mesa de trabajo')} color={C}
      pieza={<DondeEstaba articulo={path} />}
      indice={[{ id: 'pieza', label: 'Busca la respuesta' }, { id: 'tener', label: 'Qué debe tener' }, { id: 'hoja', label: 'Cuándo basta una hoja' }, { id: 'cuesta', label: 'Cuánto cuesta' }, { id: 'evitar', label: 'Qué evitar' }]}
      pregunta="¿Organizas uno o vives de esto?"
      caminos={[
        { id: 'uno', titulo: 'Organizo un evento', Icon: ClipboardList, color: C, indice: [{ id: 'papel', label: 'Lo mínimo que funciona' }], contenido: <>
          <H2 id="papel">Lo mínimo que funciona</H2>
          <P>Para una boda o un cumpleaños no te hace falta aprender un programa. Te hace falta una regla: <S>lo que no está en la lista, no existe</S>. Si tu cuñado te dice algo en el portal, lo apuntas en la lista antes de subir.</P>
          <Lista color={C} filas={[
            { que: 'Una lista', como: 'De invitados, con una columna para lo que no pueden comer. Solo una, y que la toque una sola persona.' },
            { que: 'Un presupuesto', como: 'Tres columnas: lo que te dijeron, lo que has pagado y lo que falta. La tercera es la que quita el sueño.' },
            { que: 'Un contacto por proveedor', como: 'Nombre, móvil y a qué hora llega. Impreso, para el día, porque te vas a quedar sin batería.' },
          ]} />
          <P>Si es una boda, la cuenta entera la puedes hacer en <A href="/presupuesto-boda">el presupuesto de boda</A>.</P>
          <Invitacion color={C} titulo="Profesionales, mensajes y presupuesto juntos" texto="Busca a cada uno, háblale desde ahí y ve sumando." boton="Organizar mi evento" href="/organizar-eventos" />
        </> },
        { id: 'oficio', titulo: 'Me dedico a organizar', Icon: Users, color: '#1E3A8A', indice: [{ id: 'cuatro', label: 'Con cuatro a la vez' }], contenido: <>
          <H2 id="cuatro">Con cuatro a la vez, cambia todo</H2>
          <P>Con un evento, la memoria aguanta. Con cuatro en el mismo mes ya no sabes si el DJ que confirmó la hora era el del 14 o el del 21. Antes de pagar por nada, haz la prueba del lunes: apunta cada vez que buscas un dato y dónde lo encuentras. El sitio que más sale es el que tienes que arreglar.</P>
          <P>Y piensa en quien te cubre si te pones malo. Si para seguir necesita tu móvil, no tienes un sistema: tienes buena memoria.</P>
          <Invitacion color="#1E3A8A" titulo="Que te encuentren para el siguiente" boton="Crear mi perfil" href="/auth?mode=register&role=event_manager" />
        </> },
      ]}
      faqs={[
        { q: '¿Necesito un software para organizar un solo evento pequeño?', a: 'Para uno solo y de menos de 30 personas basta una hoja de cálculo. A partir de cuatro o cinco proveedores, o si organizas varios al año, una herramienta te ahorra tiempo de verdad.' },
        { q: '¿Qué diferencia hay entre un directorio de proveedores y un software de gestión?', a: 'El directorio te ayuda a encontrar a la gente. El software de gestión empieza después: mensajes, contratos, presupuesto e historial de cada evento.' },
        { q: '¿Cuánto cuesta un software de gestión de eventos?', a: 'Una herramienta general como Trello tiene un plan de 0 dólares para hasta 10 personas, y el siguiente cuesta 5 dólares por usuario al mes si pagas el año entero. Los programas para agencias suelen dar el precio solo si lo pides.' },
        { q: '¿Sirve lo mismo para bodas que para eventos de empresa?', a: 'La base es la misma: gente, dinero, horas y contratos. Cambian los oficios. En una boda pesan el catering y la música; en una empresa, el sonido, las acreditaciones y las facturas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-elegir-presentador-evento-empresa">cómo elegir presentador para tu evento</A> o con <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta una boda</A>.</>} tag="Organizadores"
    >
      <Cifra n="5 sitios" color={C}>para saber cuántos celíacos hay. La hoja, el correo, las notas, el grupo y un PDF de febrero. Los cinco los apuntaste tú, con toda la buena intención.</Cifra>
      <P>Por eso, antes de mirar colores y botones, mira una cosa: <S>que la pregunta tenga una sola respuesta y esté en un solo sitio</S>. Lo demás ayuda, pero va detrás.</P>
      <H2 id="tener">Qué debe tener</H2>
      <Lista color={C} filas={[
        { que: 'Gente con precio', como: 'Poder comparar profesionales sin escribir a doce para saber cuánto cobran.' },
        { que: 'Los mensajes', como: 'Cada conversación pegada a su evento. Fuera del grupo de la familia.' },
        { que: 'Los contratos', como: 'Que se hagan y se firmen ahí, y que dentro de seis meses los encuentres.' },
        { que: 'El presupuesto', como: 'Lo gastado y lo que falta, partida a partida. Verlo solo al final no sirve de nada.' },
        { que: 'La salida', como: 'Un botón para descargar tus datos. Si no lo tiene, el día que te vayas empiezas de cero.' },
      ]} />
      <FotoGrande foto={foto('software-2', 'Varias personas sentadas toman notas en cuadernos de papel')} pie="Una reunión, cuatro libretas y cuatro versiones de lo que se dijo." />
      <H2 id="hoja">Cuándo basta una hoja de cálculo</H2>
      <P>Muchas más veces de las que te dirá quien vende un programa. Un evento, menos de treinta personas y dos o tres proveedores caben en una hoja compartida. Funciona mientras la toque una sola persona. El día que aparece un archivo llamado «BUENO_v4», ya no basta.</P>
      <H2 id="cuesta">Cuánto cuesta</H2>
      <P>Hay dos familias. Las herramientas generales publican su precio. <A href={TRELLO}>Trello</A>, por ejemplo, tiene un plan de 0 dólares con hasta diez personas y otro de 5 dólares por usuario al mes si pagas el año, o 6 si pagas mes a mes. Sirven para tareas y fechas, y no saben nada de catering ni de contratos.</P>
      <P>Los programas hechos para agencias casi siempre ponen «pide una demostración». No es malo, pero ve con la pregunta preparada: cuánto cuesta al año con tu número de usuarios y qué pasa si solo lo usas de abril a octubre.</P>
      <H2 id="evitar">Qué evitar</H2>
      <P>Mira quién paga. Si la plataforma se queda una parte de cada contratación, esa parte sale del precio que te dan a ti. Y desconfía del programa que necesita un curso: el día del evento lo abrirá alguien de pie, con una mano y con prisa.</P>
    </GuiaRevista>
  );
}
