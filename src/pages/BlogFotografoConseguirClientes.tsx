import { Camera, Search } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EncuadraLaFoto from '@/components/blog-guia/EncuadraLaFoto';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { FOTO } from '@/data/contratosGuias';
import { COMUNION_FOTO, MEDIA_ESPANA } from '@/data/preciosFotografo';

const path = '/blog/fotografo-como-conseguir-clientes';
const C = '#1E3A5F';

export default function BlogFotografoConseguirClientes() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo conseguir clientes como fotógrafo de eventos en 2027" h1="Cómo conseguir clientes como fotógrafo de eventos"
      metaDesc="Cómo conseguir bodas, comuniones y actos de empresa siendo fotógrafo: qué fotos enseñar, a quién escribir, cuánto se paga y cómo contestar al primer mensaje."
      entradilla="Todos tienen la foto de los novios. A ti te llaman por la otra."
      publicada="2026-06-02" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Fotografía"
      migas={[{ nombre: 'Fotógrafos', href: '/contratar-fotografo' }, { nombre: 'Conseguir clientes' }]}
      foto={foto('fotcli-1', 'Un fotógrafo de espaldas mira en la pantalla de su cámara la foto que acaba de hacer', '50% 45%')} color={C}
      pieza={<EncuadraLaFoto articulo={path} />}
      indice={[{ id: 'pieza', label: 'Elige tres fotos' }, { id: 'pagan', label: 'Cuánto se paga' }, { id: 'porfolio', label: 'Qué enseñar' }, { id: 'vienen', label: 'De dónde vienen' }, { id: 'mensaje', label: 'El primer mensaje' }, { id: 'invierno', label: 'Enero y febrero' }]}
      pregunta="¿Haces fotos o las necesitas?"
      caminos={[
        { id: 'soy', titulo: 'Soy fotógrafo', Icon: Camera, color: C, indice: [{ id: 'perfil', label: 'Un perfil que se contesta solo' }], contenido: <>
          <H2 id="perfil">Un perfil que se contesta solo</H2>
      <Lista color={C} filas={[
        { que: 'Doce fotos', como: 'De tres eventos distintos. Con cuarenta, la gente mira las seis primeras y cierra.' },
        { que: 'Una boda con lluvia', como: 'O un restaurante oscuro. Es lo que les da miedo, y casi nadie lo enseña.' },
        { que: 'Un precio de partida', como: '«Desde» y qué incluye. Sin precio escriben los curiosos. Con precio, los que pueden.' },
        { que: 'Tu zona', como: 'Y cuánto cobras por salir de ella. Ahorra tres mensajes.' },
      ]} />
          <Invitacion color={C} titulo="Que te vean cuando buscan" texto="Tus fotos, tu zona y desde cuánto." boton="Crear mi perfil" href="/auth?mode=register&role=fotografo" />
        </> },
        { id: 'busco', titulo: 'Busco fotógrafo', Icon: Search, color: '#7C2D12', indice: [{ id: 'elegir', label: 'Cómo reconocer a uno bueno' }], contenido: <>
          <H2 id="elegir">Cómo reconocer a uno bueno</H2>
          <P>Pídele un reportaje entero, no las mejores. Cualquiera tiene diez fotos buenas en cinco años. Lo que quieres ver es cómo resuelve el baile, el salón feo y el discurso del tío.</P>
          <P>Y pregúntale cuándo te entrega. Si contesta con un número de semanas, bien. Si contesta «depende», que lo ponga en el contrato.</P>
          <Invitacion color={"#7C2D12"} titulo="Mira sus fotos antes de escribir" texto="Ves el trabajo de cada uno y su zona." boton="Ver fotógrafos" href="/contratar-fotografo" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto se paga a un fotógrafo de eventos?', a: `Una boda sale de media por ${MEDIA_ESPANA}, según boda.es. Un reportaje de comunión, ${COMUNION_FOTO.cronoshare.espana}, según Cronoshare. Y una noche o un acto público, ${FOTO.rango}, según los contratos que hemos mirado. De ahí salen la edición, el equipo, el coche y los impuestos.` },
        { q: '¿Cómo consigo la primera boda si no tengo ninguna?', a: 'Ve de segundo con alguien que ya las haga. Cobras menos, aprendes lo que no sale en los vídeos y, si lo acordáis antes, te llevas algunas fotos para tu porfolio.' },
        { q: '¿Cuántas fotos pongo en el porfolio?', a: 'Doce o quince, y que se parezcan entre ellas. Quien las vea tiene que poder decir cómo es tu estilo sin leer nada.' },
        { q: '¿Hace falta haber estudiado fotografía?', a: 'No lo pide nadie. Sí te van a pedir factura, copia de seguridad y que sepas trabajar con poca luz sin molestar.' },
        { q: '¿Puedo publicar las fotos de una boda?', a: 'Con permiso por escrito de los novios, y mejor si va en el contrato. Con niños, el permiso es de los padres. Si alguien te pide que quites una, se quita.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué esperan de un fotógrafo de boda</A> o con <A href="/blog/videografo-bodas-precio">cuánto cobra un videógrafo</A>.</>}
    >
      <H2 id="pagan">Cuánto se paga</H2>
      <PreciosDj grande filas={[
        { que: 'Una comunión', precio: COMUNION_FOTO.cronoshare.espana },
        { que: 'Un concierto', precio: FOTO.concierto },
        { que: 'Una cena de gala o una entrega de premios', precio: FOTO.gala },
        { que: 'Una fiesta larga, de noche', precio: FOTO.fiesta },
      ]} fuentes={['fotoComunion', 'fotoNoche']}>
        <P>Antes de decir que sí, cuenta las horas de ordenador. <S>Un acto de tres horas es un día entero de trabajo, entre ir, volver, elegir y editar.</S></P>
      </PreciosDj>
      <H2 id="porfolio">Qué enseñar</H2>
      <P>En la pieza de arriba hay seis historias en la misma foto. Un cliente decide igual que tú has decidido: mira dos segundos y se queda con una cara.</P>
      <Lista color={C} filas={[
        { que: 'Una que cuente el sitio', como: 'Para que sepan que te orientas: la finca, la luz, la gente pequeña.' },
        { que: 'Una cara', como: 'Alguien que no sabe que le miran. La más difícil y la que más se guarda.' },
        { que: 'Una de noche', como: 'Con la pista llena y sin convertir a todos en fantasmas blancos.' },
        { que: 'Ninguna de relleno', como: 'Zapatos, anillos y menú: una de cada, si son buenas. Si no, fuera.' },
      ]} />
      <FotoGrande foto={foto('fotcli-2', 'Una mano sostiene una cámara en cuya pantalla se ve a una pareja de novios', '50% 50%')} pie="La foto que has hecho ya está. La pregunta es qué había a tu izquierda." />
      <H2 id="vienen">De dónde vienen los clientes</H2>
      <Lista color={C} filas={[
        { que: 'De otra boda', como: 'En cada mesa hay alguien que se casa el año que viene. Ten una tarjeta en el bolsillo y no la repartas: dala cuando te la pidan.' },
        { que: 'De los otros proveedores', como: 'Manda a la finca, a la florista y al DJ cinco fotos de lo suyo, el lunes. Es lo que mejor funciona y lo hace muy poca gente.' },
        { que: 'De quien busca en tu ciudad', como: 'Un perfil en Google con dirección, reseñas y fotos nuevas cada mes.' },
        { que: 'De las empresas', como: 'Congresos, cenas, inauguraciones. Pagan a treinta o sesenta días, pero repiten.' },
      ]} />
      <H2 id="mensaje">El primer mensaje</H2>
      <P>Te escriben a cuatro a la vez. Gana el que contesta primero y pregunta algo. «¿Dónde es la ceremonia?» vale más que un dossier de veinte páginas.</P>
      <P>Da un precio o una horquilla en la primera respuesta. Y cierra con un día: «¿Hablamos el jueves a las siete?». Sin día, la conversación se muere sola.</P>
      <H2 id="invierno">Enero y febrero</H2>
      <P>Son los meses flojos y los que deciden el verano, porque es cuando las parejas comparan. Ten el porfolio cambiado antes de Reyes.</P>
      <P>El resto del tiempo, retratos, producto, actos de empresa entre semana. Una cámara parada tres meses cuesta lo mismo que una que trabaja.</P>
    </GuiaRevista>
  );
}
