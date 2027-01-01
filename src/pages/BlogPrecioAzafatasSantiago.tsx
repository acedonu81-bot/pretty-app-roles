import { IdCard, Landmark } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import BuscaLaAcreditacion from '@/components/blog-guia/BuscaLaAcreditacion';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaOficio } from '@/data/preciosOficios';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=1428&k=gal';

const path = '/blog/precio-azafatas-santiago';
const C = '#1E3A5F';

export default function BlogPrecioAzafatasSantiago() {
  return (
    <GuiaRevista
      path={path} titulo="Azafatas para eventos en Santiago: precio 2027 y acreditaciones" h1="Azafatas para eventos en Santiago: cuánto cuestan y cómo evitar la cola"
      metaDesc="Cuánto cuesta una azafata de congresos en Santiago de Compostela en 2027, cuántas hacen falta en la mesa de acreditación y qué cambia si llueve."
      entradilla="La primera impresión de un congreso es una cola. Aquí la haces tú, y luego la arreglas."
      publicada="2026-05-28" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Azafatas"
      migas={[{ nombre: 'Azafatas', href: '/contratar-azafata' }, { nombre: 'Santiago' }]}
      foto={fotoCiudad('santiago')!} color={C}
      pieza={<BuscaLaAcreditacion articulo={path} />}
      indice={[{ id: 'pieza', label: 'Busca la acreditación' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'mesa', label: 'La mesa de entrada' }, { id: 'cuantas', label: 'Cuántas hacen falta' }, { id: 'lluvia', label: 'Si llueve' }, { id: 'casco', label: 'En el casco histórico' }]}
      pregunta="¿Organizas o trabajas de azafata?"
      caminos={[
        { id: 'busco', titulo: 'Organizo un acto', Icon: Landmark, color: C, indice: [{ id: 'pedir', label: 'Qué pedir' }], contenido: <>
          <H2 id="pedir">Qué pedir</H2>
      <Lista color={C} filas={[
        { que: 'Idiomas, con prueba', como: 'Dos minutos de llamada en inglés antes de contratar. «Nivel medio» quiere decir cualquier cosa.' },
        { que: 'Gallego', como: 'En un acto de la Xunta o de la universidad se agradece en la puerta. Pregúntalo.' },
        { que: 'La hora de verdad', como: 'Si el acto empieza a las nueve, la mesa abre a las ocho y ellas llegan a las siete y media.' },
        { que: 'Ropa y calzado', como: 'Dilo con una semana. Y que sea zapato cómodo: son ocho horas de pie sobre piedra.' },
      ]} />
          <Invitacion color={C} titulo="Cuenta qué día es y cuánta gente viene" texto="Ves a quien trabaja en la zona y les escribes." boton="Ver personal en Santiago" href="/contratar-staff/santiago" />
        </> },
        { id: 'soy', titulo: 'Soy azafata', Icon: IdCard, color: '#7C2D12', indice: [{ id: 'repitan', label: 'Para que te vuelvan a llamar' }], contenido: <>
          <H2 id="repitan">Para que te vuelvan a llamar</H2>
          <P>Apréndete tres cosas antes de abrir: dónde está el baño, a qué hora es el café y cómo se llama la wifi. Son ocho de cada diez preguntas.</P>
          <P>Y si alguien no está en la lista, no le digas que no está. Apunta su nombre, dale una tarjeta en blanco y avisa. Casi siempre es el ponente.</P>
          <Invitacion color={"#7C2D12"} titulo="Que te encuentren los congresos" texto="Tus idiomas, tu tarifa y los días que puedes." boton="Crear mi perfil" href="/auth?mode=register&role=azafata" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobran las azafatas de eventos en Santiago de Compostela?', a: respuestaOficio('azafatas', 'Santiago de Compostela') },
        { q: '¿Cuántas azafatas necesito para un congreso de doscientas personas?', a: 'Cuatro: dos o tres en la mesa de entrada la primera hora y una en la sala. Después, con dos te arreglas. Habla con ellas de ese cambio de turno antes.' },
        { q: '¿Cómo se ordenan las acreditaciones?', a: 'Por apellido, con letras grandes y en dos o tres bloques: de la A a la F, de la G a la M. Una persona por bloque. Por empresa parece buena idea, hasta que alguien ha cambiado de empresa.' },
        { q: '¿Hay que darlas de alta?', a: 'Si trabajan para ti, sí, antes de empezar. Si vienen con una agencia, las da de alta ella y tú pides la copia.' },
        { q: '¿Con cuánto tiempo se contratan?', a: 'Tres o cuatro semanas. En otoño y primavera, cuando se juntan los congresos, mejor dos meses si pides idiomas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-azafatas-eventos-espana">los precios de azafatas en toda España</A> o con <A href="/blog/personal-de-imagen-ferias-y-congresos">el personal para ferias y congresos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta una azafata en Santiago</H2>
      <div className="mb-8"><PreciosOficio oficio="azafatas" grande /></div>
      <P>Son tarifas de toda España, porque de Santiago todavía no hay bastantes. <S>Si pides inglés y otro idioma más, cuenta con pagar algo por encima.</S></P>
      <H2 id="mesa">La mesa de entrada</H2>
      <P>Se llena media hora antes y se vacía cinco minutos después de empezar. Todo lo que hagas por ella se decide la tarde anterior.</P>
      <Lista color={C} filas={[
        { que: 'Por apellido y de pie', como: 'En un soporte o apoyadas, que se lean sin tocarlas.' },
        { que: 'Apellidos repetidos', como: 'En Galicia vas a tener quince Rodríguez. Pon el nombre igual de grande.' },
        { que: 'Una mesa aparte para problemas', como: 'Quien no aparece, quien viene en lugar de otro, quien quiere factura. Fuera de la cola.' },
        { que: 'Lista impresa', como: 'La wifi falla a las nueve menos cinco. Siempre.' },
      ]} />
      <FotoGrande foto={foto('azsan-2', 'Una persona coloca acreditaciones con cordón sobre una mesa', '50% 50%')} pie="Veinte minutos de la tarde anterior. Al día siguiente no los tienes." />
      <H2 id="cuantas">Cuántas hacen falta</H2>
      <Lista color={C} filas={[
        { que: 'Hasta 80 personas', como: 'Dos. Una en la mesa y otra en la sala.' },
        { que: 'De 80 a 250', como: 'Tres o cuatro, con la mesa partida por letras.' },
        { que: 'Más de 250', como: 'Una por cada ochenta que lleguen a la vez, y una coordinadora.' },
        { que: 'Una boda', como: 'Una o dos en la entrada, para abrigos, flores y autobuses.' },
      ]} />
      <H2 id="lluvia">Si llueve</H2>
      <P>Aquí llueve 139 días al año, según <A href={CLIMA}>AEMET</A>. La mesa no puede estar en la puerta, porque la cola acaba en la calle y mojada. Métela diez metros dentro.</P>
      <P>Hacen falta un sitio para los paraguas, fundas y una persona que los reparta en la primera media hora. Un felpudo grande también. El mármol con agua es peligroso.</P>
      <H2 id="casco">En el casco histórico</H2>
      <P>Hostales, colegios mayores y pazos son preciosos y difíciles de encontrar. Pon a una persona en la plaza más cercana con un cartel: ahorra treinta llamadas.</P>
      <P>Los coches no entran casi nunca. Si hay cajas que llevar, pregunta al sitio por la hora de carga. Y si el acto es a finales de julio, con las fiestas del Apóstol, reserva alojamiento para el equipo.</P>
    </GuiaRevista>
  );
}
