import { Building2, Smartphone } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TuListaDeEstaNoche from '@/components/blog-guia/TuListaDeEstaNoche';
import SueldosConvenio from '@/components/SueldosConvenio';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO, URL_CONVENIO, rrppConvenio } from '@/data/convenioDiscoteca';

const path = '/blog/como-trabajar-de-rrpp-discoteca';
const C = '#7E22CE';

export default function BlogRRPPDiscoteca() {
  return (
    <GuiaRevista
      path={path} titulo="Qué es un RRPP de discoteca y cómo trabajar de ello (2027)" h1="Qué es un RRPP de discoteca, cuánto cobra y cómo empezar en 2027"
      metaDesc="Un RRPP de discoteca es quien lleva gente a la sala y la cuida para que vuelva. Qué hace en una noche, cuánto cobra según el convenio de 2026 y cómo conseguir la primera sala."
      entradilla="Desde fuera parece salir de fiesta gratis. Por dentro son cuarenta mensajes sin contestar y un amigo en chándal en la puerta."
      publicada="2026-06-02" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Staff"
      migas={[{ nombre: 'Trabajar en la noche', href: '/blog/staff-de-discoteca-funciones-y-salario' }, { nombre: 'RRPP' }]}
      foto={foto('rrpp-1', 'Un chico escribe en el móvil de noche, junto a un letrero rojo', '50% 45%')} color={C}
      pieza={<TuListaDeEstaNoche articulo={path} />}
      indice={[{ id: 'pieza', label: 'Tu lista de esta noche' }, { id: 'que-es', label: 'Qué es un RRPP' }, { id: 'cobra', label: 'Cuánto cobra' }, { id: 'semana', label: 'La semana de un RRPP' }]}
      pregunta="¿Llevas gente o tienes la sala?"
      caminos={[
        { id: 'rrpp', titulo: 'Quiero ser RRPP', Icon: Smartphone, color: C, indice: [{ id: 'empezar', label: 'Cómo empezar' }], contenido: <>
          <H2 id="empezar">Cómo empezar sin experiencia</H2>
          <Lista color={C} filas={[
            { que: 'Empieza donde vas', como: 'La sala en la que ya te saludan en la puerta. Pide hablar con el encargado un jueves por la tarde, nunca un sábado a la una.' },
            { que: 'Pide una prueba', como: 'Dos sábados con tu nombre en la lista. Sin sueldo de estrella, pero con la cuenta clara de quién entró por ti.' },
            { que: 'Apunta', como: 'Fecha, cuántos dijeron que sí y cuántos entraron. A las cuatro semanas tienes algo mejor que un currículum.' },
            { que: 'Escribe de uno en uno', como: 'Un mensaje a un grupo de doscientos no lo lee nadie. «Laura, el sábado vienen los de tu clase» sí.' },
            { que: 'No te cases', como: 'Puedes llevar una sala los viernes y otra los sábados. Dilo en las dos: se acaban enterando.' },
          ]} />
          <P>Sobre los papeles: si la sala te contrata, te da de alta ella. Si vas por tu cuenta y de forma habitual, lo normal es ser autónomo y hacer factura. Consúltalo con un gestor antes de cobrar la primera.</P>
          <Invitacion color={C} titulo="Pon tu ciudad y la gente que mueves" texto="Las salas buscan por zona. Con tres fechas y tres números ya destacas." boton="Crear mi perfil de RRPP" href="/auth?mode=register&role=promotor" />
        </> },
        { id: 'sala', titulo: 'Busco RRPP', Icon: Building2, color: '#9A3412', indice: [{ id: 'fichar', label: 'Cómo fichar a uno bueno' }], contenido: <>
          <H2 id="fichar">Cómo fichar a uno bueno</H2>
          <P>Escríbele un sábado a las diez de la noche preguntando por la lista, como si fueras un cliente. Si contesta en cinco minutos, con una hora y una condición, ya lo tienes.</P>
          <Lista color="#9A3412" filas={[
            { que: 'Dale información', como: 'Aforo, reservados y normas de ropa, antes de las seis. Un RRPP que no lo sabe promete cosas que luego niegas tú en la puerta.' },
            { que: 'Cuenta con él', como: 'Un código o un nombre por persona. Y al cerrar, el número delante de los dos.' },
            { que: 'Que las mesas cuenten', como: 'Si solo le pagas entradas, las mesas se las lleva a otra sala.' },
          ]} />
          <Invitacion color="#9A3412" titulo="Busca RRPP en tu ciudad" boton="Ver promotores y RRPP" href="/directorio/promotores" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué es un RRPP de discoteca?', a: 'Es la persona de relaciones públicas de la sala. Lleva gente, la apunta en su lista, organiza sus reservas y la cuida para que vuelva. RRPP es la abreviatura de relaciones públicas.' },
        { q: '¿Cuánto cobra un RRPP de discoteca?', a: `${rrppConvenio}. Si va a comisión, cobra por cada persona que entra por su lista o una parte de lo que consumen. Eso se pacta con cada sala y no hay cifras oficiales.` },
        { q: '¿Qué diferencia hay entre RRPP y promotor?', a: 'En la práctica se mezclan. El promotor sale a buscar gente nueva. El RRPP cuida a la que ya viene: reservas, mesas y clientes de siempre. En una sala pequeña es la misma persona.' },
        { q: '¿Hace falta estudiar para ser RRPP de discoteca?', a: 'No. Existe la carrera de Publicidad y Relaciones Públicas, pero es otro oficio: gabinetes, marcas y prensa. En una discoteca miran cuánta gente entra por tu lista.' },
        { q: '¿Un RRPP puede dejar entrar a un menor?', a: 'No. La edad la controla la puerta y la multa es para la sala. Meter a un menor «por esta vez» es la forma más rápida de quedarte sin trabajo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-ser-promotor-eventos">cómo ser promotor de eventos</A> o con <A href="/blog/staff-de-discoteca-funciones-y-salario">quién es quién en una discoteca y cuánto cobra</A>.</>}
    >
      <H2 id="que-es">Qué es un RRPP de discoteca</H2>
      <P>Un RRPP de discoteca es la persona de relaciones públicas de la sala: <S>lleva gente, la apunta en su lista y la cuida para que vuelva</S>. Las siglas son de «relaciones públicas», y van dobladas porque es plural, como en EE. UU.</P>
      <P>No es el portero ni el DJ, y tampoco manda en la sala. Es el nombre que dices en la puerta para que te dejen pasar.</P>
      <H2 id="cobra">Cuánto cobra un RRPP</H2>
      <Cifra n={CONVENIO.rrpp.dia} color={C}>brutos por noche suelta. Es el mínimo si la sala te contrata, según el <A href={URL_CONVENIO}>convenio estatal de discotecas, tablas de 2026</A>.</Cifra>
      <SueldosConvenio puestos={['rrpp', 'calle', 'jefeSala']} color={C} />
      <div className="h-6" />
      <P>Lo habitual, sin embargo, es ir a comisión: tanto por cabeza o una parte de lo que gasta tu gente. No hay tabla oficial, así que no te creas las cifras redondas de internet. Deja claras cuatro cosas:</P>
      <Lista color={C} filas={[
        { que: 'Qué es tuyo', como: 'Solo las entradas o también las mesas. Una mesa vale por muchas entradas.' },
        { que: 'Quién cuenta', como: 'Nombre en la lista, código o QR. Y que tú puedas ver el total.' },
        { que: 'Hasta qué hora', como: 'A la una y un minuto tu lista ya no vale. Que lo sepan ellos antes que tú.' },
        { que: 'Qué día cobras', como: 'Esa noche o el lunes. Con fecha.' },
      ]} />
      <P>Para echar la cuenta de fijo o comisión tienes una noche de prueba en <A href="/blog/como-ser-promotor-eventos">cómo ser promotor</A>.</P>
      <FotoGrande foto={foto('rrpp-3', 'Una persona escribe en el móvil en la calle, con las luces de la ciudad detrás', '60% 55%')} pie="La oficina." />
      <H2 id="semana">La semana de un RRPP</H2>
      <Lista color={C} filas={[
        { que: 'Lunes', como: 'Dar las gracias a los que vinieron. Es el mensaje que casi nadie manda y el que más gente te trae.' },
        { que: 'Miércoles', como: 'Saber qué hay el fin de semana: quién pincha, qué se celebra, qué está reservado.' },
        { que: 'Jueves', como: 'Escribir. Cumpleaños primero, que vienen en grupo.' },
        { que: 'Sábado, 20 h', como: 'Cerrar la lista y mandarla a la puerta con los apellidos bien puestos.' },
        { que: 'Sábado, 1 h', como: 'Estar en la entrada, no en la pista. Es la hora en la que te necesitan.' },
      ]} />
    </GuiaRevista>
  );
}
