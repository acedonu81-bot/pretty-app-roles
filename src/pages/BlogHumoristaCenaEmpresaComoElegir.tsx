import { Mic, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TachaLosTemas from '@/components/blog-guia/TachaLosTemas';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { HUMOR } from '@/data/cachesHumor';

const path = '/blog/humorista-cena-empresa-como-elegir';
const C = '#7F1D1D';

export default function BlogHumoristaCenaEmpresaComoElegir() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo elegir humorista para la cena de empresa: precio 2027" h1="Cómo elegir humorista para la cena de empresa"
      metaDesc="Cuánto cuesta un humorista para una cena de empresa en 2027, qué temas vetar, qué contarle antes, cuánto debe durar y en qué momento de la cena sale."
      entradilla="El mejor cómico del mundo no sabe que la de contabilidad se acaba de divorciar. Tú sí."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Humor"
      migas={[{ nombre: 'Humoristas', href: '/contratar-humorista' }, { nombre: 'Cena de empresa' }]}
      foto={foto('humcena-1', 'Un hombre con americana habla por un micrófono sobre un escenario, a contraluz', '50% 35%')} color={C}
      pieza={<TachaLosTemas articulo={path} />}
      indice={[{ id: 'pieza', label: 'Tacha temas' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'contar', label: 'Qué contarle' }, { id: 'momento', label: 'Cuándo sale' }, { id: 'sala', label: 'La sala' }, { id: 'video', label: 'Elegir por el vídeo' }]}
      pregunta="¿Organizas la cena o haces reír?"
      caminos={[
        { id: 'busco', titulo: 'Organizo la cena', Icon: PartyPopper, color: C, indice: [{ id: 'decirle', label: 'Qué escribirle' }], contenido: <>
          <H2 id="decirle">Qué escribirle</H2>
      <Lista color={C} filas={[
        { que: 'Quién va a estar', como: 'Solo el equipo, o también clientes y jefes. Cambia medio guion.' },
        { que: 'Tres cosas de la casa', como: 'La máquina rota, la frase del director, el viaje que salió mal. Con permiso de quien salga.' },
        { que: 'Dos que no se tocan', como: 'Por escrito. No hace falta explicar por qué.' },
        { que: 'A qué hora sale', como: 'Y a qué hora sale de verdad, que las cenas van tarde.' },
      ]} />
          <Invitacion color={C} titulo="Cuenta qué día es la cena" texto="Ves a los humoristas que hay y les escribes tú." boton="Ver humoristas" href="/contratar-humorista" />
        </> },
        { id: 'soy', titulo: 'Soy humorista', Icon: Mic, color: '#1E3A5F', indice: [{ id: 'prepara', label: 'Antes de una cena de empresa' }], contenido: <>
          <H2 id="prepara">Antes de una cena de empresa</H2>
          <P>Pide una llamada de diez minutos con alguien que no sea quien paga. Esa persona te dirá de qué se ríen de verdad. Quien paga te dirá de qué le gustaría que se rieran.</P>
          <P>Lleva diez minutos de sobra y diez que puedas quitar. El segundo plato se retrasa siempre, y el director siempre quiere decir unas palabras antes.</P>
          <Invitacion color={"#1E3A5F"} titulo="Que te encuentren las empresas" texto="Tu vídeo, tu tono y los días que tienes libres." boton="Crear mi perfil" href="/auth?mode=register&role=humorista" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un humorista para una cena de empresa?', a: `Como referencia, las actuaciones de humor que contratan ayuntamientos y universidades de Cataluña cuestan ${HUMOR.rango}, con IVA. Quien empieza o actúa en una sala pequeña, ${HUMOR.pequeno}. Un nombre conocido de la tele es otra liga.` },
        { q: '¿Cuánto debe durar?', a: 'Entre veinte y treinta minutos. Mejor que pidan otra a que miren el reloj. Una hora solo funciona en un teatro, con la gente sentada de frente.' },
        { q: '¿Puedo prohibirle temas?', a: 'Sí, y lo agradecerá. Mándale la lista con una semana. Veta a personas y situaciones concretas, y déjale libre lo que es de todos.' },
        { q: '¿Es buena idea que se meta con el jefe?', a: 'Solo si el jefe lo sabe antes y le hace gracia. Preguntadle en privado. Si duda un segundo, es que no.' },
        { q: '¿Con cuánto tiempo se contrata?', a: 'Para un jueves o viernes de diciembre, en septiembre. El resto del año suele bastar un mes.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-humorista-eventos">cuánto cobra un humorista, caso a caso</A> o con <A href="/blog/como-organizar-fiesta-de-empresa">cómo organizar la fiesta de empresa</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un humorista</H2>
      <PreciosDj grande filas={[
        { que: 'Lo habitual, por una actuación', precio: HUMOR.rango },
        { que: 'La del medio', precio: HUMOR.mitad },
        { que: 'Quien empieza, o sala pequeña', precio: HUMOR.pequeno },
        { que: 'Un monólogo en un acto en Madrid, 2025', precio: HUMOR.madridActo },
      ]} fuentes={['humor', 'humorMadrid']}>
        <P>Son actos públicos, no cenas privadas, pero es lo único que está firmado y a la vista. <S>En diciembre pide precio pronto: las noches buenas se acaban antes que los cómicos.</S></P>
      </PreciosDj>
      <H2 id="contar">Qué contarle</H2>
      <P>Un cómico que llega sin saber nada hace su repertorio. Está bien. Uno que sabe que la impresora del segundo lleva rota desde marzo tiene a la sala ganada en la primera frase.</P>
      <Lista color={C} filas={[
        { que: 'A qué os dedicáis', como: 'En una línea que entienda su madre.' },
        { que: 'Quién se ríe de sí mismo', como: 'Un nombre, avisado. Siempre hay alguien encantado.' },
        { que: 'Qué ha pasado este año', como: 'Lo bueno y lo malo. Si ha habido despidos, tiene que saberlo.' },
        { que: 'Quién no habla español', como: 'Una mesa de alemanes en silencio pesa mucho. Que los salude, al menos.' },
      ]} />
      <FotoGrande foto={foto('humcena-2', 'Un grupo de amigas brinda con vino alrededor de una mesa puesta', '50% 45%')} pie="La cena ideal para un cómico: poca gente, cerca y con la segunda copa." />
      <H2 id="momento">Cuándo sale</H2>
      <P>Después del segundo plato y antes del postre. Con hambre no se ríe nadie, y con el café la gente ya se ha levantado a fumar.</P>
      <P>Habla con la cocina: durante esos veinte minutos no entra ni sale un plato. Es la frase que más agradece cualquiera que haya cogido un micrófono en un restaurante.</P>
      <H2 id="sala">La sala</H2>
      <Lista color={C} filas={[
        { que: 'Un micro de verdad', como: 'El del restaurante suele ser el de los brindis, con pilas de otra boda. Que traiga el suyo o que lo pruebe.' },
        { que: 'Un sitio fijo', como: 'Con luz en la cara y pared detrás. Si se mueve entre las mesas, media sala le ve la nuca.' },
        { que: 'La gente, junta', como: 'Ochenta personas repartidas en tres comedores no son un público. Son tres.' },
        { que: 'La tele, apagada', como: 'Y el hilo musical también. Alguien tiene que saber dónde está el botón.' },
      ]} />
      <H2 id="video">Elegir por el vídeo</H2>
      <P>Pide uno grabado en una cena, no en un teatro. En el teatro la gente ha pagado por reírse. En tu cena ha venido por el solomillo.</P>
      <P>Míralo con dos compañeros de departamentos distintos. Si os reís los tres, adelante. Si solo te ríes tú, te va a gustar mucho la noche, pero solo a ti.</P>
    </GuiaRevista>
  );
}
