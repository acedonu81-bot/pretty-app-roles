import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElDuelo from '@/components/blog-guia/ElDuelo';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=6325O&k=and';

const path = '/blog/dj-bodas-almeria';
const C = '#78350F';

export default function BlogDJBodaAlmeria() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Almería: precio 2027, cabo y desierto" h1="DJ para bodas en Almería: cuánto cuesta y cómo llevar las peticiones"
      metaDesc="Cuánto cuesta un DJ para una boda en Almería en 2027, qué pasa con el viento en el Cabo de Gata, cómo es casarse en Tabernas y qué hacer con las peticiones."
      entradilla="Solo llueve 25 días al año. El problema aquí es el viento, el sol y el cuñado que pide canciones."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Almería' }]}
      foto={fotoCiudad('almeria')!} color={C}
      pieza={<ElDuelo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Duelo en la cabina' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'pide', label: 'Las peticiones' }, { id: 'sitio', label: 'Cabo, ciudad o desierto' }, { id: 'viento', label: 'Viento y arena' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Qué hace con las peticiones', como: 'La respuesta buena es «las apunto y veo cuándo». Ni a todo que sí ni a todo que no.' },
            { que: 'Si tenéis lista de prohibidas', como: 'Dale cinco canciones que no queréis oír. Así el «no» lo habéis dicho vosotros y no él.' },
            { que: 'Cómo protege el equipo', como: 'Del sol, con una sombrilla. De la arena, con fundas. Del viento, con peso.' },
            { que: 'Hasta dónde llega', como: 'De la capital a Mojácar o a Los Vélez hay un buen rato. Pregunta por el viaje.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Almería" href="/contratar-dj/almeria" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#0E4F6E', indice: [{ id: 'pedir', label: 'Decir que no sin decirlo' }], contenido: <>
          <H2 id="pedir">Decir que no sin decirlo</H2>
          <P>Apunta la petición delante de quien la hace. Solo con eso, nueve de cada diez se van contentos. Si encaja, la pones en la media hora siguiente y le buscas con la mirada.</P>
          <P>Coloca la mesa contra una pared o con una planta a cada lado. Si pueden rodearte, a la una tienes tres personas tocando el volumen.</P>
          <Invitacion color="#0E4F6E" titulo="Que te escriban las parejas de Almería" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Almería?', a: respuestaPrecioBoda('almeria') },
        { q: '¿El DJ tiene que poner todo lo que le piden?', a: 'No. Manda la pareja. Lo mejor es darle una lista de imprescindibles, otra de prohibidas y permiso para decidir el resto.' },
        { q: '¿Se puede celebrar una boda en el desierto de Tabernas?', a: 'Sí, hay poblados del Oeste y fincas que hacen eventos. Pregunta por la sombra, la corriente y el camino de noche. Y cita a la gente por la tarde.' },
        { q: '¿Y en el Cabo de Gata?', a: 'Es parque natural, así que nada de montar por tu cuenta en una playa. Mirad hoteles y cortijos con permiso y dejad que ellos os digan hasta qué hora.' },
        { q: '¿Qué mes es mejor?', a: 'Mayo, junio y octubre. En octubre todavía hay 24,5 grados de máxima y llueve menos de 3 días.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-granada">cómo se hace en Granada</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Almería</H2>
      <PreciosBodaCiudad ciudad="almeria" grande>
        <P>Son tarifas de DJs de Andalucía. <S>Si la finca está en Tabernas o en el Cabo, pregunta por el viaje y por el generador.</S></P>
      </PreciosBodaCiudad>
      <H2 id="pide">Las peticiones</H2>
      <P>En toda boda alguien se acerca a la mesa. Unas veces trae una idea buenísima y otras, la canción que sonó hace diez minutos. Decidid antes quién manda.</P>
      <Lista color={C} filas={[
        { que: 'La lista del sí', como: 'Diez canciones que tienen que sonar. Más de diez y ya estáis haciendo su trabajo.' },
        { que: 'La lista del no', como: 'Cinco. Con nombre y apellidos, para que no haya discusión a las dos de la mañana.' },
        { que: 'Las de los invitados', como: 'Pedid una a cada uno en la invitación. Llegan pensadas y no gritadas al oído.' },
        { que: 'El micro', como: 'No se presta. Quien quiera decir algo, lo dice en la cena.' },
      ]} />
      <H2 id="sitio">Cabo, ciudad o desierto</H2>
      <Lista color={C} filas={[
        { que: 'Cabo de Gata', como: 'Cortijos blancos y mar. Poca cobertura, mucho viento y permisos serios.' },
        { que: 'Almería capital', como: 'Terrazas con la Alcazaba iluminada. Descarga fácil y taxis para volver.' },
        { que: 'Tabernas', como: 'Decorado de película. De día no hay sombra y de noche refresca: la fiesta, a partir de las ocho.' },
        { que: 'Mojácar y el Levante', como: 'Hoteles y chiringuitos que ya saben hacer bodas. Preguntad por la hora de corte.' },
      ]} />
      <FotoGrande foto={foto('djalm-2', 'Calle de un poblado del Oeste en Tabernas, con fachadas de madera y montañas al fondo', '50% 55%')} pie="Fort Bravo, en Tabernas. Las fachadas son decorado. El calor, no." />
      <H2 id="viento">Viento y arena</H2>
      <P>El equipo sufre más aquí que en otras provincias. La arena se mete en los conectores y el sol calienta una mesa negra hasta que no se puede tocar.</P>
      <P>Ponedle sombra al DJ, aunque él diga que da igual. Y elegid el sitio de la pista a la misma hora de la boda, unos días antes: el viento de la tarde no es el de por la mañana.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Julio y agosto apenas ven la lluvia, con 30,5 y 31 grados de máxima media y noches de 22, según <A href={CLIMA}>AEMET</A>. Mayo tiene 24 grados y 2 días de lluvia.</P>
      <P>Septiembre está en 28,4 y el mar sigue templado. Es el mes que más se pide, así que el buen DJ se acaba pronto.</P>
    </GuiaRevista>
  );
}
