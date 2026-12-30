import { PartyPopper, Truck } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaCola from '@/components/blog-guia/LaCola';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-conseguir-eventos-food-truck';
const C = '#9A3412';
const HIGIENE = 'https://www.caib.es/sites/seguretatalimentaria/es/manipulador_daliments_-43796/';

export default function BlogConseguirEventosFoodTruck() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo conseguir eventos con tu food truck" h1="Cómo conseguir más eventos con tu food truck"
      metaDesc="Guía para food trucks en España: formación obligatoria en higiene alimentaria, qué preguntar sobre permisos y cómo conseguir bodas, festivales y eventos de empresa."
      entradilla="En un festival la gente espera media hora por una hamburguesa y no pasa nada. En una boda, con tacones y sin haber cenado, a los veinte minutos hay una tía mirándote mal. Vender para eventos es, sobre todo, controlar la cola."
      publicada="2026-10-26" migas={[{ nombre: 'Food trucks', href: '/directorio/food-truck' }, { nombre: 'Conseguir eventos' }]}
      foto={foto('foodtruck-2', 'Manos con guantes preparando comida en una cocina')} color={C}
      pieza={<LaCola articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuándo come el último?' }, { id: 'formas', label: 'Tres formas de cobrar un evento' }, { id: 'medidas', label: 'La hoja que evita sustos' }, { id: 'papeles', label: 'Papeles' }]}
      pregunta="¿Tienes food truck o quieres uno en tu fiesta?"
      caminos={[
        { id: 'tengo', titulo: 'Tengo food truck', Icon: Truck, color: C, indice: [{ id: 'clientes', label: 'A quién llamar' }], contenido: <>
          <H2 id="clientes">A quién llamar, y qué decirle</H2>
          <Lista color={C} filas={[
            { que: 'Fincas', como: 'Ofréceles la recena: las dos de la mañana, la cocina cerrada y la gente con hambre. Es el momento en que un camión gana a cualquier catering.' },
            { que: 'Empresas', como: 'Un mediodía en el aparcamiento, menú cerrado y factura a treinta días. Quien repite lo hace cada verano.' },
            { que: 'Wedding planners', como: 'Quieren saber dos cosas: que el camión sea bonito en las fotos y que nadie vaya a esperar.' },
            { que: 'Ayuntamientos', como: 'Ferias, mercados y fiestas. Pide las bases con meses de antelación, porque suelen salir en invierno.' },
          ]} />
          <P>Mándales un vídeo de treinta segundos con el camión abierto, de noche, con gente comiendo. El logotipo puede esperar.</P>
          <Invitacion color={C} titulo="Di qué sacas y para cuántos" texto="Menú, medidas del camión, raciones por hora y zona." boton="Crear mi perfil de food truck" href="/auth?mode=register&role=food-truck" />
        </> },
        { id: 'quiero', titulo: 'Quiero uno', Icon: PartyPopper, color: '#065F46', indice: [{ id: 'preguntale', label: 'Qué preguntarle' }], contenido: <>
          <H2 id="preguntale">Qué preguntarle antes de reservar</H2>
          <Lista color="#065F46" filas={[
            { que: 'Raciones', como: 'Cuántas saca en diez minutos. Con ese número y la calculadora de arriba sabes a qué hora cena el último.' },
            { que: 'Acceso', como: 'Mándale una foto de la puerta con alguien al lado y otra del suelo donde va a aparcar.' },
            { que: 'Corriente', como: 'Si trae generador, pregunta cuánto ruido hace y ponlo lejos de la ceremonia.' },
            { que: 'Alergias', como: 'Quién no puede comer qué. Mejor una lista que una sorpresa en la ventanilla.' },
          ]} />
          <P>Cuánto cuesta está en <A href="/blog/cuanto-cuesta-un-food-truck-para-evento">precio de un food truck para un evento</A>.</P>
          <Invitacion color="#065F46" titulo="Elige con hambre" boton="Ver food trucks" href="/directorio/food-truck" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué necesito para llevar mi food truck a un evento privado?', a: 'Personal formado en higiene alimentaria, tu registro sanitario y confirmar con quien organiza el acceso del vehículo, la corriente y si el espacio necesita algún permiso.' },
        { q: '¿Hace falta carné de manipulador?', a: 'El carné como tal ya no existe. Lo obligatorio es la formación en higiene alimentaria del personal, según el Reglamento (CE) 852/2004.' },
        { q: '¿Cuántos invitados puede atender un food truck?', a: 'Depende de las raciones que saques. Con 15 cada diez minutos, 70 personas comen en unos tres cuartos de hora. Para 200 conviene una carta más corta, más manos o un segundo camión.' },
        { q: '¿Cómo consigo más eventos con mi food truck?', a: 'Enseña tu camión en eventos reales, deja clara la logística y crea tu perfil donde los organizadores buscan food trucks por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/donde-publicar-food-truck-eventos">dónde publicar tu food truck</A> o con <A href="/blog/cuanto-cuesta-un-food-truck-para-evento">cuánto cuesta uno para un evento</A>.</>} tag="Eventos"
    >
      <P>El plato que mejor vendes en la calle puede ser el peor para una boda. Si tarda cuatro minutos por persona, da igual lo rico que esté. <S>Para eventos, dos platos que salgan volando valen más que ocho que salgan de uno en uno.</S></P>
      <H2 id="formas">Tres formas de cobrar un evento</H2>
      <Lista color={C} filas={[
        { que: 'Por invitado', como: 'Paga quien organiza y todo el mundo come. Sabes lo que vas a ganar antes de encender la plancha. Es lo normal en bodas y empresas.' },
        { que: 'Con mínimo', como: 'La gente paga en la ventanilla, pero te garantizan una cantidad. Si llueve, no pierdes el día.' },
        { que: 'A tu riesgo', como: 'Pagas por el puesto y vendes lo que vendas. Pregunta cuánta gente fue el año pasado y cuántos camiones había, no cuánta esperan.' },
      ]} />
      <FotoGrande foto={foto('foodtruck-1', 'Food truck abierto atendiendo en un recinto ferial')} pie="La ventanilla marca el ritmo: una para pedir y otra para recoger casi doblan lo que sacas." />
      <H2 id="medidas">La hoja que evita sustos</H2>
      <P>Media página, y la mandas siempre antes de cerrar. Largo, ancho y alto con el toldo abierto. Peso, por si el suelo es césped recién regado. Qué enchufe necesitas o si llevas generador. Agua limpia y dónde tirar la sucia. Cuánto tardas en montar y a qué hora ya no se puede mover el camión porque hay gente delante.</P>
      <H2 id="papeles">Papeles</H2>
      <P>Quien toca comida tiene que estar formado en higiene alimentaria. Lo exige el Reglamento europeo 852/2004 y responde la empresa. El antiguo carné de manipulador <A href={HIGIENE}>ya no existe</A>, así que desconfía de quien te lo venda como obligatorio.</P>
      <P>Vender en la calle depende de cada ayuntamiento. En una finca privada, pregunta a quien la lleva si deja entrar vehículos y si tiene catering en exclusiva: es la causa más tonta de perder un evento ya cerrado.</P>
    </GuiaRevista>
  );
}
