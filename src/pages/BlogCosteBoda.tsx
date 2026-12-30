import { CalendarHeart, Users } from 'lucide-react';
import PreciosDj from '@/components/PreciosDj';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AQuienNoInvitas from '@/components/blog-guia/AQuienNoInvitas';
import { foto } from '@/components/blog-guia/fotos';
import { BODA_TOTAL, discoMovilTexto, EN_VIVO, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/cuanto-cuesta-una-boda-en-espana';
const C = '#9D174D';

export default function BlogCosteBoda() {
  return (
    <GuiaRevista
      path={path} titulo="Cuánto cuesta una boda en España 2027" h1="¿Cuánto cuesta una boda en España en 2027?"
      metaDesc={`Una boda en España cuesta de media ${BODA_TOTAL.media} según Raisin. Cuánto vale la música, qué preguntar en cada partida y cinco formas de gastar menos.`}
      entradilla="La cuenta la decide una hoja de papel, la de los invitados. Aquí la tienes, con un lápiz. Tacha y mira lo que baja."
      publicada="2026-04-30" migas={[{ nombre: 'Bodas', href: '/blog/profesionales-bodas' }, { nombre: 'Cuánto cuesta una boda' }]}
      foto={foto('boda-1', 'Una mesa de madera al aire libre con tres tartas de boda y fruta', '50% 60%')} color={C}
      pieza={<AQuienNoInvitas articulo={path} />}
      indice={[{ id: 'pieza', label: '¿A quién no invitas?' }, { id: 'media', label: 'Lo que se gasta de media' }, { id: 'musica', label: 'Cuánto cuesta la música' }, { id: 'partidas', label: 'Qué preguntar en cada partida' }]}
      pregunta="¿Cómo la quieres?"
      caminos={[
        { id: 'menos', titulo: 'Gastar menos', Icon: CalendarHeart, color: C, indice: [{ id: 'cinco', label: 'Cinco formas de gastar menos' }], contenido: <>
          <H2 id="cinco">Cinco formas de gastar menos</H2>
          <Lista color={C} filas={[
            { que: 'Tacha', como: 'Menos invitados baja a la vez la comida, el sitio y los camareros. No hay otra cosa que haga las tres.' },
            { que: 'Cambia de día', como: 'Un viernes, un domingo o un mes frío. Hay más donde elegir y te atienden con otra calma.' },
            { que: 'Pide lo mismo', como: 'A dos o tres, con la misma fecha, las mismas horas y los mismos invitados. Si cambias algo, ya no comparas.' },
            { que: 'Habla con quien va', como: 'Con el DJ o el fotógrafo que estará ese día, y pregúntale qué entra y qué no.' },
            { que: 'No pagues dos veces', como: 'Pregunta a la finca si ya tiene altavoces, luces y camareros antes de contratarlos fuera.' },
          ]} />
          <P>Para ir sumando sin perderte tienes <A href="/presupuesto-boda">el planificador de presupuesto</A>. Pones cada cosa y ves el total según lo tocas.</P>
          <Invitacion color={C} titulo="Empieza por la música" texto="Mira DJs, escucha sus sesiones y ve lo que cobran por hora." boton="Ver DJs para bodas" href="/boda/contratar-dj" />
        </> },
        { id: 'justa', titulo: 'Que no falte nada', Icon: Users, color: '#1E40AF', indice: [{ id: 'orden', label: 'En qué orden gastarlo' }], contenido: <>
          <H2 id="orden">En qué orden gastarlo</H2>
          <P>Primero lo que solo puede estar en una boda al día: el sitio, el fotógrafo y el DJ. Después, la comida. Las flores, los detalles y el photocall van al final, cuando ya sabes lo que queda. Mucha gente lo hace al revés porque es lo bonito de mirar.</P>
          <P>Guarda un pellizco sin nombre. Va a hacer falta para la hora de más, el autobús que no contabas o los seis que confirman tarde. Si no se gasta, mejor para el viaje.</P>
          <P>Y cuenta bien las manos: <A href="/blog/cuantos-camareros-necesito-para-mi-boda">cuántos camareros necesitas</A> depende de si la cena va sentada, de pie o en bufé.</P>
          <Invitacion color="#1E40AF" titulo="Mira quién hay en tu zona" boton="Ver profesionales para bodas" href="/bodas" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta de media una boda en España en 2027?', a: `Según una encuesta de Raisin de 2026 a 1.500 personas, la media es de ${BODA_TOTAL.media}, con ${BODA_TOTAL.invitados} invitados. Es una media: lo que más la mueve es el número de invitados, porque el catering se paga por persona.` },
        { q: '¿Cuál es la partida más cara de una boda?', a: `El catering. En la encuesta de Raisin, el gasto medio es de ${BODA_TOTAL.catering}.` },
        { q: '¿Cómo ahorrar en una boda sin perder calidad?', a: 'Lo que más ahorra es recortar invitados. Después, casarte un viernes, un domingo o fuera de verano, pedir presupuesto a dos o tres por servicio con el mismo encargo y contratar directamente al profesional.' },
        { q: '¿Cuánto cobra un DJ para una boda en España?', a: `${soloDjTexto(6)}. Con su equipo, ${discoMovilTexto(6)}. La ceremonia, el cóctel y el desplazamiento pueden ir aparte.` },
        { q: '¿Cuántos camareros necesito para mi boda?', a: 'Depende de si sirves en mesa, pones bufé o haces cóctel. Pregunta primero si van incluidos en el catering. Tenemos una guía aparte con la cuenta según tus invitados.' },
      ]}
      sigue={<>Sigue con <A href="/blog/catering-boda-precio-por-persona">cuánto cuesta el catering por persona</A>, con <A href="/blog/wedding-planner-precio-espana">qué hace y cuánto cobra un wedding planner</A> o con <A href="/blog/dj-para-bodas-vs-discoteca">por qué un DJ de boda no es un DJ de discoteca</A>.</>} tag="Bodas"
    >
      <Cifra n={BODA_TOTAL.media} color={C}>es el gasto medio de una boda en España, según una encuesta de Raisin a 1.500 personas <A href={BODA_TOTAL.url}>que publicó Euronews</A> en junio de 2026.</Cifra>
      <H2 id="media">Lo que se gasta de media</H2>
      <P>Una media es una boda que no existe. Sale de juntar la de cuarenta en el pueblo con la de doscientos en una finca. <S>Lo que decide la tuya es cuánta gente va.</S> La de la encuesta tenía {BODA_TOTAL.invitados} invitados.</P>
      <P>La comida es lo más caro: {BODA_TOTAL.catering} de media. Por eso en la lista de arriba cada nombre pesa tanto. Y ahí solo restamos el cubierto: si son muchos menos, también encoge el sitio, y eso ya no lo hemos contado.</P>
      <P>Otro dato de la misma noticia: siete de cada diez parejas se pasaron de lo que habían pensado. Así que si te está ocurriendo, eres la mayoría.</P>
      <FotoGrande foto={foto('boda-2', 'La novia tira en broma de la corbata del novio junto al mar', '50% 30%')} pie="Hablar de dinero antes de la boda también es esto." />
      <H2 id="musica">Cuánto cuesta la música</H2>
      <P>Cuesta bastante menos de lo que la gente cree, y dura toda la noche. Si la finca ya tiene altavoces y luces, te basta con el DJ. Si no hay nada, pide una disco móvil, que lo trae todo.</P>
      <PreciosDj
        filas={[
          { que: 'Boda completa, gasto medio', precio: BODA_TOTAL.media },
          { que: 'Catering, gasto medio', precio: BODA_TOTAL.catering },
          { que: 'Solo el DJ, 6 horas de fiesta', precio: rangoHoras(6) },
          { que: 'Disco móvil, el DJ con su equipo, 6 horas', precio: rangoDiscoMovil(6) },
          { que: 'Dúo acústico para la ceremonia o el cóctel', precio: EN_VIVO.duo },
          { que: 'Banda de versiones, cinco o más músicos', precio: EN_VIVO.banda },
        ]}
        fuentes={['bodaTotal', 'xpeak', 'disco', 'vivo']}
      />
      <div className="h-6" />
      <P>Antes de decir que sí, escúchale una sesión entera, pregunta cuántas horas entran y deja escrito qué pasa si se cancela. Un dúo queda muy bien en la ceremonia, y luego el DJ se encarga del baile.</P>
      <H2 id="partidas">Qué preguntar en cada partida</H2>
      <P>Aquí solo damos un precio si podemos enseñarte de dónde sale. En lo demás, esto es lo que cambia la factura.</P>
      <Lista color={C} filas={[
        { que: 'Comida', como: 'Si el precio lleva camareros, bebida y barra libre, y cuánto cuesta cada hora de más.' },
        { que: 'Finca o salón', como: 'Hasta qué hora puede sonar la música, si te obligan a usar sus proveedores y qué pasa si llueve.' },
        { que: 'Foto y vídeo', como: 'Horas de trabajo y cuántas fotos te dan. El álbum suele ir aparte.' },
        { que: 'Música', como: 'Si trae el equipo o cuenta con el del sitio, y a qué hora llega a montar.' },
        { que: 'Camareros', como: 'Si ya van dentro de la comida. Así no los pagas dos veces.' },
        { que: 'Autobús', como: 'Hace falta si el sitio está lejos o no hay dónde aparcar. Si no, tacha.' },
      ]} />
    </GuiaRevista>
  );
}
