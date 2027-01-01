import { Brush, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TonosDeLaVidriera from '@/components/blog-guia/TonosDeLaVidriera';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { MAQUILLAJE, respuestaNoviaInvitada, respuestaOficio } from '@/data/preciosOficios';

const FIRA = 'https://ca.wikipedia.org/wiki/Fira_Modernista_de_Terrassa';
const SAGRERA = 'https://es.wikipedia.org/wiki/Casa_Alegre_de_Sagrera';

const path = '/blog/maquillaje-eventos-terrassa';
const C = '#1D4ED8';

export default function BlogMaquillajeTerrassa() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora en Terrassa: precio 2027 y cómo elegir color" h1="Maquilladora en Terrassa: cuánto cuesta y qué color elegir"
      metaDesc="Cuánto cuesta una maquilladora para bodas y eventos en Terrassa en 2027, cómo elegir los colores con una idea clara y qué tener en cuenta si es en una masía."
      entradilla="Esta vidriera está en la calle Font Vella. Tócala y saca de ella tus ojos, tus mejillas y tus labios."
      publicada="2026-05-01" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Maquillaje"
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Terrassa' }]}
      foto={fotoCiudad('terrassa')!} color={C}
      pieza={<TonosDeLaVidriera articulo={path} />}
      indice={[{ id: 'pieza', label: 'Los tonos de la vidriera' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'color', label: 'Elegir el color' }, { id: 'epoca', label: 'Maquillaje de época' }, { id: 'sitio', label: 'Centro o masía' }, { id: 'reservar', label: 'Cuándo reservar' }]}
      pregunta="¿Buscas maquilladora o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco maquilladora', Icon: Sparkles, color: C, indice: [{ id: 'pedir', label: 'Qué contarle' }], contenido: <>
          <H2 id="pedir">Qué contarle el primer día</H2>
          <Lista color={C} filas={[
            { que: 'El color del vestido', como: 'Con foto hecha junto a una ventana. «Azul» son veinte azules.' },
            { que: 'Qué llevas a diario', como: 'Si no te pintas nunca, un labio rojo te va a parecer el de otra persona.' },
            { que: 'Una foto que te guste y otra que no', como: 'De maquillajes, no de caras. La que no te gusta ayuda más.' },
            { que: 'Cuántas sois y a qué hora salís', como: 'Con eso sabe si viene sola o necesita a otra persona.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántas sois" texto="Las maquilladoras que tengan hueco te contestan con su precio." boton="Ver maquilladoras" href="/contratar-maquillaje" />
        </> },
        { id: 'soy', titulo: 'Soy maquilladora', Icon: Brush, color: '#9F3A16', indice: [{ id: 'paleta', label: 'Presentar una paleta' }], contenido: <>
          <H2 id="paleta">Presentar una paleta</H2>
          <P>Manda tres colores y una foto de donde salen: el ramo, el vestido, una fachada. La clienta entiende la idea antes de la prueba y luego cambia menos cosas.</P>
          <P>Guarda cada paleta con el nombre y los productos. Si vuelve la hermana al año siguiente, le enseñas la de la boda y ya has ganado la confianza.</P>
          <Invitacion color="#9F3A16" titulo="Enseña tus colores" texto="Tus trabajos, tu tarifa y hasta dónde vas." boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una maquilladora en Terrassa?', a: respuestaOficio('maquillaje', 'Terrassa') },
        { q: '¿Es más caro el maquillaje de novia que el de invitada?', a: respuestaNoviaInvitada },
        { q: '¿Con cuánto tiempo reservo para una boda?', a: 'Dos o tres meses para un sábado de mayo a septiembre, y algo más si quieres prueba. Entre semana o en invierno, con un mes suele haber hueco.' },
        { q: '¿Cómo elijo el color de ojos y labios?', a: 'Uno fuerte y el resto suave. Si los ojos llevan color, el labio va cerca de tu tono. Y mira siempre el resultado a un metro, no pegada al espejo.' },
        { q: '¿Puede ir a una masía?', a: 'Sí, con el viaje en el precio. Dile si hay una habitación con ventana para ti, porque muchas solo tienen un baño pequeño y oscuro.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía del maquillaje de novia</A> o mira <A href="/blog/maquillaje-eventos-tarragona">cómo se hace en Tarragona</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Terrassa</H2>
      <div className="mb-8"><PreciosDj grande
        filas={[
          { que: 'Novia, en el salón', precio: MAQUILLAJE.novia },
          { que: 'Prueba de novia', precio: MAQUILLAJE.prueba },
          { que: 'Invitada o madrina', precio: MAQUILLAJE.invitada },
        ]}
        fuentes={['fresha']}
      /></div>
      <P>Son salones de Madrid, Barcelona y Valencia, porque en Terrassa casi nadie publica precio. <S>Tómalo como orientación y pregunta si el viaje va dentro.</S></P>
      <H2 id="color">Elegir el color</H2>
      <Lista color={C} filas={[
        { que: 'Uno manda', como: 'Ojos o labios. Si gritan los dos, en la foto no se te ve a ti.' },
        { que: 'El azul, abajo', como: 'Una línea fina bajo las pestañas. Por todo el párpado es otra década.' },
        { que: 'El cobre le va a casi todo el mundo', como: 'Sobre todo a los ojos verdes y marrones. Con luz de tarde brilla sin purpurina.' },
        { que: 'El colorete, del tono del labio', como: 'Más suave. Así parece que es tuyo y no que te lo han puesto.' },
      ]} />
      <P>Lo que ves en el frasco no es lo que sale en la cara. Pide probar el color en el párpado, no en la mano, y mírate en el móvil: es donde se van a ver las fotos.</P>
      <FotoGrande foto={foto('maqter-2', 'Masia Freixa, blanca y llena de arcos, con un árbol en flor delante', '50% 50%')} pie="Masia Freixa, en el parque de Sant Jordi. Blanco, sombra y un árbol en flor: otra paleta hecha." />
      <H2 id="epoca">Maquillaje de época</H2>
      <P>En mayo Terrassa se viste de 1900. <A href={FIRA}>La Fira Modernista</A> se hace desde 2003 y saca a miles de personas a la calle con sombrero y traje de la época.</P>
      <Lista color={C} filas={[
        { que: 'Piel clara y mate', como: 'Nada de moreno ni brillos. Hace cien años el sol era de quien trabajaba en el campo.' },
        { que: 'Ojos casi sin nada', como: 'Un poco de sombra marrón y cejas naturales. El rabillo es de los años cincuenta.' },
        { que: 'Labio pequeño y rosado', como: 'Se pinta por dentro del borde. El rojo fuerte era para el teatro.' },
        { que: 'El pelo hace el resto', como: 'Recogido alto y con volumen. Pregunta si peina también o si hace falta otra persona.' },
      ]} />
      <P>La vidriera de arriba es de <A href={SAGRERA}>la Casa Alegre de Sagrera</A>, que se visita. Ver los colores en persona ayuda más que mirar pantallas.</P>
      <H2 id="sitio">Centro o masía</H2>
      <Lista color={C} filas={[
        { que: 'En el centro', como: 'Calles peatonales. Dile dónde puede parar cinco minutos a descargar.' },
        { que: 'En una masía', como: 'Hacia Matadepera o Sant Llorenç refresca por la tarde. El maquillaje dura más, el pelo suelto menos.' },
        { que: 'En casa', como: 'La habitación con más ventana, aunque no sea la tuya. Una silla alta y un enchufe.' },
      ]} />
      <H2 id="reservar">Cuándo reservar</H2>
      <P>Mayo, junio y septiembre se llenan primero, con bodas y comuniones el mismo fin de semana. Si tu fecha cae ahí, empieza por la maquilladora y luego el peinado: hay menos.</P>
    </GuiaRevista>
  );
}
