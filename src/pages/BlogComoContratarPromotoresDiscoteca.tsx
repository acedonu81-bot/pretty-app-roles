import { DoorOpen, Megaphone } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaListaYLaPuerta from '@/components/blog-guia/LaListaYLaPuerta';
import { foto } from '@/components/blog-guia/fotos';
import SueldosConvenio from '@/components/SueldosConvenio';
import { calleConvenio, rrppConvenio } from '@/data/convenioDiscoteca';

const path = '/blog/como-contratar-promotores-discoteca';
const C = '#134E4A';

export default function BlogComoContratarPromotoresDiscoteca() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo contratar promotores para tu discoteca o sala (2027)" h1="Cómo contratar promotores para tu discoteca"
      metaDesc="Cómo elegir promotores o RRPP para tu sala en 2027: qué preguntarles, cómo probarlos una noche, qué cobran como mínimo y cómo contar a quién traen."
      entradilla="Una lista larga queda muy bien el viernes. El sábado solo cuenta quién cruza la puerta."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Promotores"
      migas={[{ nombre: 'Promotores', href: '/contratar-promotores' }, { nombre: 'Cómo contratar promotores' }]}
      foto={foto('prodis-1', 'Gente bailando en una discoteca con luces de colores', '50% 55%')} color={C}
      pieza={<LaListaYLaPuerta articulo={path} />}
      indice={[{ id: 'pieza', label: 'La lista y la puerta' }, { id: 'elegir', label: 'A quién elegir' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'prueba', label: 'Probarlo una noche' }, { id: 'contar', label: 'Contar bien' }, { id: 'cortar', label: 'Cuándo dejarlo' }]}
      pregunta="¿Llevas una sala o eres promotor?"
      caminos={[
        { id: 'sala', titulo: 'Llevo una sala', Icon: DoorOpen, color: C, indice: [{ id: 'oferta', label: 'El primer mensaje' }], contenido: <>
          <H2 id="oferta">El primer mensaje</H2>
          <Lista color={C} filas={[
            { que: 'Qué noche y qué música', como: '«Jueves de reguetón, de doce a cuatro». Con eso ya sabe si su gente va.' },
            { que: 'Qué público te falta', como: 'Edad y de dónde. Si ya llenas de universitarios, busca otra cosa.' },
            { que: 'Cuánto y cuándo pagas', como: 'En el primer mensaje. Los buenos no contestan a «ya lo hablamos».' },
            { que: 'Qué le das para trabajar', como: 'Cartel, vídeo, lista abierta hasta una hora y alguien que le coja el teléfono.' },
          ]} />
          <Invitacion color={C} titulo="Mira quién mueve gente en tu ciudad" texto="Su público, su experiencia y su tarifa, si la publica." boton="Ver promotores" href="/contratar-promotores" />
        </> },
        { id: 'soy', titulo: 'Soy promotor', Icon: Megaphone, color: '#831843', indice: [{ id: 'ensenar', label: 'Qué enseñar a una sala' }], contenido: <>
          <H2 id="ensenar">Qué enseñar a una sala</H2>
          <P>Noches, no seguidores. «En octubre llevé a 38, 41 y 29 a tal sitio» se entiende a la primera. Y da el teléfono de quien estaba en la puerta, que es a quien van a llamar.</P>
          <P>Di también qué no haces. Si no mueves los jueves, dilo. Una noche floja por no avisar se recuerda más que cinco buenas.</P>
          <Invitacion color="#831843" titulo="Que te llamen las salas" texto="Tu ciudad, tu público y las noches que has llevado." boton="Crear mi perfil de promotor" href="/auth?mode=register&role=promotor" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un promotor de discoteca?', a: `${rrppConvenio}. ${calleConvenio}. A eso se suma la Seguridad Social. A comisión, lo que pactéis: no hay una cifra oficial.` },
        { q: '¿Cuántos promotores necesita una sala?', a: 'Empieza con dos o tres de públicos distintos. Con más de cinco se pisan: llaman a la misma gente y discuten en la puerta de quién es cada uno.' },
        { q: '¿Es mejor pagar fijo o a comisión?', a: 'Un fijo pequeño más algo por persona a partir de un número suele ir bien a los dos. Solo fijo no empuja, y solo comisión hace que se vayan en enero.' },
        { q: '¿Cómo sé cuánta gente ha traído cada uno?', a: 'Con un código o un enlace por promotor y la puerta apuntando quién entra. La lista que manda el viernes no sirve para pagar.' },
        { q: '¿Qué hago si no trae a nadie?', a: 'Habla a la segunda noche floja, no a la sexta. A veces falla la música o la hora y no la persona. Si a la cuarta sigue igual, despedíos bien.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-promotor-rrpp">cuánto cobra un promotor</A> o con <A href="/blog/como-trabajar-de-rrpp-discoteca">cómo se trabaja de RRPP</A>.</>}
    >
      <H2 id="elegir">A quién elegir</H2>
      <Lista color={C} filas={[
        { que: 'Al que conoce a su gente', como: 'Pregúntale por cinco personas de su lista. Si sabe cómo se llaman y dónde cenan, es buena señal.' },
        { que: 'Al que trae lo que no tienes', como: 'Dos promotores de la misma facultad son uno y medio.' },
        { que: 'Al que te pregunta', como: 'A qué hora se llena, qué suena, cuánto vale la copa. Lo necesita para venderlo.' },
        { que: 'Al que ya ha venido', como: 'Si no ha estado nunca en tu sala, invítalo antes de hablar de dinero.' },
      ]} />
      <P><S>Los seguidores dicen cuánta gente lo mira.</S> Lo que pagas es otra cosa: a cuántos saca de casa un jueves.</P>
      <H2 id="precio">Cuánto cuesta</H2>
      <div className="mb-6"><SueldosConvenio puestos={['rrpp', 'calle', 'control']} color={C} /></div>
      <P>Son mínimos si lo contratas tú. La comisión por persona o por mesa la decidís entre los dos. Antes de ofrecerla, calcula cuánto deja de media cada cliente y parte de ahí.</P>
      <H2 id="prueba">Probarlo una noche</H2>
      <P>Una noche normal, ni un puente ni la fiesta de la universidad. En una fecha grande llena cualquiera y no aprendes nada.</P>
      <Lista color={C} filas={[
        { que: 'La víspera', como: 'Que te mande la lista a las ocho de la tarde. Apunta cuántos hay y no digas nada.' },
        { que: 'Esa noche', como: 'La puerta marca quién entra con su nombre y a qué hora.' },
        { que: 'El lunes', como: 'Compara los dos números con esa persona delante. Si entró la mitad, está muy bien.' },
        { que: 'A los quince días', como: 'Repetid. La segunda vez ya no viene la familia por hacerle un favor.' },
      ]} />
      <FotoGrande foto={foto('prodis-2', 'Una pista de baile llena de gente en una discoteca', '50% 50%')} pie="Una sala a medias en enero dice más de un promotor que esta foto en un puente." />
      <H2 id="contar">Contar bien</H2>
      <P>Casi todas las peleas empiezan en la puerta. Se evitan con tres cosas: un código por persona, una hora límite y que la cuenta se vea esa misma noche.</P>
      <P>Si alguien da dos nombres, cuenta para el primero. Decididlo antes y que lo sepan todos, también quien está en la puerta.</P>
      <P>Ojo con los datos de la gente. Una lista con nombres y teléfonos no es para reenviarla por WhatsApp ni para guardarla años. Pide solo lo que haga falta para entrar y bórrala después.</P>
      <H2 id="cortar">Cuándo dejarlo</H2>
      <Lista color={C} filas={[
        { que: 'La lista crece y la sala no', como: 'Está apuntando nombres para quedar bien. Pregunta antes de enfadarte.' },
        { que: 'Discute cada cuenta', como: 'Una vez, puede tener razón. Todas las semanas, no.' },
        { que: 'Promete lo que no es suyo', como: 'Copas, mesas, entrar sin cola. Si lo promete, lo pagas tú en la puerta.' },
        { que: 'Trae problemas', como: 'Treinta personas que acaban en pelea cuestan más que una noche vacía.' },
      ]} />
    </GuiaRevista>
  );
}
