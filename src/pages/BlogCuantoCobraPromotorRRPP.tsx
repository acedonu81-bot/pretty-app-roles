import { DoorOpen, Megaphone } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuantoSaleLaHora from '@/components/blog-guia/CuantoSaleLaHora';
import { foto } from '@/components/blog-guia/fotos';
import SueldosConvenio from '@/components/SueldosConvenio';
import { CONVENIO, URL_CONVENIO, calleConvenio, rrppConvenio } from '@/data/convenioDiscoteca';

const path = '/blog/cuanto-cobra-un-promotor-rrpp';
const C = '#831843';

export default function BlogCuantoCobraPromotorRRPP() {
  return (
    <GuiaRevista
      path={path} titulo="Cuánto cobra un promotor o RRPP de discoteca en 2027" h1="Cuánto cobra un promotor o RRPP de discoteca"
      metaDesc="Cuánto cobra un promotor o RRPP de discoteca en 2027: el mínimo por día y por mes que marca el convenio, cómo va la comisión y a cuánto sale la hora."
      entradilla="La noche se paga. Las historias, los mensajes y el grupo de WhatsApp, casi nunca. Súmalo todo."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Promotores"
      migas={[{ nombre: 'Promotores', href: '/contratar-promotores' }, { nombre: 'Cuánto cobra un promotor' }]}
      foto={foto('rrppco-1', 'Una mano graba con el móvil un concierto con luces de colores', '50% 45%')} color={C}
      pieza={<CuantoSaleLaHora articulo={path} />}
      indice={[{ id: 'pieza', label: 'A cuánto sale la hora' }, { id: 'precio', label: 'Cuánto cobra' }, { id: 'comision', label: 'Fijo o comisión' }, { id: 'pactar', label: 'Qué dejar escrito' }, { id: 'sube', label: 'Qué sube el precio' }]}
      pregunta="¿Eres promotor o buscas uno?"
      caminos={[
        { id: 'soy', titulo: 'Soy promotor', Icon: Megaphone, color: C, indice: [{ id: 'subir', label: 'Ganar más por noche' }], contenido: <>
          <H2 id="subir">Ganar más por noche</H2>
          <P>Apunta cada sábado cuántos vinieron de los tuyos y guárdalo. Con ocho noches seguidas en una hoja pides más con números. Sin ella, pides por favor.</P>
          <P>Trabaja para dos salas que no compitan entre sí: una de jueves y otra de sábado. Si una falla en enero, la otra te paga el alquiler.</P>
          <P>Y cuenta tus horas de lunes a viernes. Si salen más de las que pasas en la puerta, sube el fijo o quita tareas.</P>
          <Invitacion color={C} titulo="Que te encuentren las salas" texto="Tu ciudad, el público que mueves y tu tarifa." boton="Crear mi perfil de promotor" href="/auth?mode=register&role=promotor" />
        </> },
        { id: 'busco', titulo: 'Busco promotor', Icon: DoorOpen, color: '#1E3A8A', indice: [{ id: 'ofrecer', label: 'Qué ofrecerle' }], contenido: <>
          <H2 id="ofrecer">Qué ofrecerle</H2>
          <Lista color={C} filas={[
            { que: 'Un fijo, aunque sea corto', como: 'Solo a comisión se va en cuanto otra sala le ofrezca algo seguro.' },
            { que: 'La cuenta la misma noche', como: 'Que vea cuántos ha traído antes de irse. Es lo que más confianza da.' },
            { que: 'Material hecho', como: 'Fotos, vídeo y el cartel el lunes. Si lo tiene que hacer, se le paga.' },
            { que: 'Un día fijo de cobro', como: 'El martes, por ejemplo. Y que sea siempre el martes.' },
          ]} />
          <Invitacion color="#1E3A8A" titulo="Mira quién trabaja en tu ciudad" texto="Su público, su experiencia y lo que cobra, si lo publica." boton="Ver promotores" href="/contratar-promotores" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un promotor o RRPP de discoteca?', a: `${rrppConvenio}. ${calleConvenio}. Si va a comisión, el precio lo pacta con la sala: no hay cifras oficiales.` },
        { q: '¿Un promotor cobra fijo o a comisión?', a: 'De las dos formas, y muchas veces mezcladas: un fijo pequeño por venir y algo más por cada persona a partir de cierto número. El fijo paga tu tiempo y la comisión, tu agenda.' },
        { q: '¿Se cobra más en verano?', a: 'El mínimo del convenio es el mismo todo el año. En la costa, en verano, hay más noches y más salas buscando gente, así que se negocia mejor.' },
        { q: '¿Las redes sociales van incluidas?', a: 'Solo si lo has dicho tú. Hacer vídeos, contestar mensajes y llevar la cuenta de la sala es otro trabajo. Ponle precio aparte.' },
        { q: '¿Hay que hacer factura?', a: 'Si te contratan, la sala te da de alta y cobras en nómina. Si vas por tu cuenta, haces factura y te das de alta tú. Cobrar en mano y sin papeles te deja sin nada si no te pagan.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-contratar-promotores-discoteca">cómo elige una sala a sus promotores</A> o con <A href="/blog/camareros-eventos-madrid">lo que cobra un camarero de eventos</A>.</>}
    >
      <H2 id="precio">Cuánto cobra un promotor o RRPP</H2>
      <div className="mb-6"><SueldosConvenio puestos={['rrpp', 'calle', 'control', 'jefeAdmision']} color={C} /></div>
      <P>Es el mínimo cuando la sala te contrata. <S>Nadie publica de forma seria cuánto se paga por persona a comisión, así que desconfía de quien te dé una cifra cerrada.</S></P>
      <H2 id="comision">Fijo o comisión</H2>
      <Lista color={C} filas={[
        { que: 'Solo fijo', como: 'Cobras lo mismo con la sala llena o vacía. Duermes tranquilo y el sábado bueno no se nota.' },
        { que: 'Solo comisión', como: 'En puente, muy bien. El segundo fin de semana de enero, mal. Y el trabajo es el mismo.' },
        { que: 'Un fijo y comisión desde cierto número', como: 'Lo más justo para los dos. El número se pone mirando noches normales, no la de Nochevieja.' },
        { que: 'Por mesa reservada', como: 'Menos gente y más dinero por cada una. Sirve si tu agenda es de cumpleaños y empresas.' },
      ]} />
      <P>Para saber si una comisión compensa, multiplícala por los que entran de verdad, no por los que te dicen que sí. Compáralo con los <strong>{CONVENIO.rrpp.dia}</strong> brutos del <A href={URL_CONVENIO}>convenio de discotecas</A>.</P>
      <FotoGrande foto={foto('rrppco-2', 'Alguien graba con el móvil un concierto con focos azules', '50% 60%')} pie="Grabar la noche también es trabajo. Si la sala usa tus vídeos, que entren en el precio." />
      <H2 id="pactar">Qué dejar escrito</H2>
      <Lista color={C} filas={[
        { que: 'Qué cuenta como tuyo', como: 'Quien dice tu nombre, quien enseña tu código o quien compra con tu enlace. Solo una de las tres.' },
        { que: 'Hasta qué hora', como: 'Si tu lista vale hasta la una y media, el que llega a las dos no suma.' },
        { que: 'Quién cuenta', como: 'La puerta apunta y tú lo ves esa noche. El lunes ya nadie se acuerda.' },
        { que: 'Qué día se cobra', como: 'Con fecha. «La semana que viene» no es una fecha.' },
        { que: 'Qué pasa si se cancela', como: 'Has trabajado toda la semana igual. Un mínimo por noche anulada.' },
      ]} />
      <P>No hace falta un contrato de diez hojas. Un mensaje con esas cinco líneas y un «de acuerdo» debajo ya te sirve.</P>
      <H2 id="sube">Qué sube el precio</H2>
      <Lista color={C} filas={[
        { que: 'Que tu gente venga siempre', como: 'Treinta que repiten valen más que cien de una noche.' },
        { que: 'Un público que la sala no tiene', como: 'Universitarios, gente de un deporte, un grupo de una ciudad vecina.' },
        { que: 'Llevar equipo', como: 'Si coordinas a otros cuatro, ya no eres un promotor más. Cobra como jefe.' },
        { que: 'Las fechas difíciles', como: 'Llenar un jueves de febrero tiene más mérito que un sábado de agosto. Dilo.' },
      ]} />
    </GuiaRevista>
  );
}
