import { ChefHat, HandPlatter } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElPase from '@/components/blog-guia/ElPase';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { STAFF } from '@/data/preciosDjFuentes';
import { MINIMO_JORNADA, rangoPersonal, respuestaCamareros } from '@/data/preciosOficios';

const path = '/blog/personal-extra-hosteleria-temporada';
const C = '#C2410C';
/** Estatuto de los Trabajadores (arts. 15 y 16) y Ley General de la Seguridad Social (art. 151), leídos el 31 dic 2026. */
const ET = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a15';
const ET16 = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430#a16';
const LGSS = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724#a151';

export default function BlogPersonalExtraHosteleria() {
  return (
    <GuiaRevista
      path={path} titulo="Personal extra para hostelería: camareros por horas para picos de temporada 2027" h1="Personal extra para hostelería: cómo cubrir los picos de temporada"
      metaDesc="Cómo contratar camareros por horas y personal extra para hostelería en temporada alta: cuánta gente llamar, qué contrato toca y cuánto cuesta en 2027."
      entradilla="No falta gente todo el año. Falta cuarenta noches, y siempre a la misma hora. Prueba una de esas noches aquí abajo, con dos personas y luego con tres."
      publicada="2026-06-10" migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Personal extra' }]}
      foto={foto('hosteleria-1', 'Platos en fila en el pase de una cocina, esperando a que alguien los lleve', '50% 70%')} color={C}
      pieza={<ElPase articulo={path} />}
      indice={[{ id: 'pieza', label: 'Sobrevive al pase' }, { id: 'cuando', label: 'Cuándo llamar' }, { id: 'contrato', label: 'Qué contrato toca' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      pregunta="¿Llevas el local o haces los extras?"
      caminos={[
        { id: 'local', titulo: 'Llevo un local', Icon: ChefHat, color: C, indice: [{ id: 'primera', label: 'La primera noche' }], contenido: <>
          <H2 id="primera">Que la primera noche no la pase preguntando</H2>
          <P>Un extra bueno en un local que no conoce rinde la mitad. No por él: porque no sabe dónde están los vasos. Un cuarto de hora antes de abrir arregla casi todo.</P>
          <Lista color={C} filas={[
            { que: 'Un plano', como: 'Los números de mesa en un papel, en el bolsillo. Es lo primero que se pierde alguien nuevo.' },
            { que: 'Un solo trabajo', como: 'Solo sacar platos, o solo recoger. No le des una zona entera la primera noche.' },
            { que: 'Un nombre', como: 'Dile a quién preguntar. A una persona, no «a cualquiera».' },
            { que: 'La carta', como: 'Mándasela el día antes, con los alérgenos. No la va a leer con la sala llena.' },
            { que: 'La hora de irse', como: 'Dicha al llamar y cumplida. Es lo que decide si vuelve el sábado siguiente.' },
          ]} />
          <Invitacion color={C} titulo="Busca al extra antes del sábado" texto="Mira camareros de tu ciudad y escríbeles con el día y las horas." boton="Ver camareros" href="/contratar-camareros" />
        </> },
        { id: 'extra', titulo: 'Hago extras', Icon: HandPlatter, color: '#1E3A8A', indice: [{ id: 'llamen', label: 'Que te vuelvan a llamar' }], contenido: <>
          <H2 id="llamen">Que te vuelvan a llamar</H2>
          <P>Llega veinte minutos antes, con calzado que no resbale y un sacacorchos. Pregunta los números de mesa y dónde se deja lo sucio. Con eso ya vas por delante de la mayoría.</P>
          <P>Antes de decir que sí, deja escritas tres cosas: las horas, lo que cobras y si te dan de alta. <S>El alta va antes de empezar a trabajar, no al día siguiente</S>. Si te haces daño con una bandeja, es lo único que cuenta.</P>
          <P>Lo demás, desde el uniforme hasta los papeles, está en <A href="/blog/como-trabajar-de-camarero-eventos">cómo trabajar de camarero en eventos</A>.</P>
          <Invitacion color="#1E3A8A" titulo="Di qué noches puedes" boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un camarero extra por horas en hostelería?', a: respuestaCamareros },
        { q: '¿Cuáles son los picos de temporada en hostelería?', a: 'Los que se repiten cada año son el verano en la costa y las islas, las bodas y comuniones de primavera a otoño, las comidas y cenas de Navidad y los puentes. A eso súmale lo de tu calle: la feria, el partido, el concierto de al lado.' },
        { q: '¿Qué contrato se le hace a un camarero extra?', a: 'Si es para días sueltos que ya ves venir, el temporal por circunstancias de la producción: la empresa puede usarlo 90 días al año como máximo, y no seguidos. Si la temporada se repite cada año, la ley pide un contrato fijo discontinuo.' },
        { q: '¿Cómo contrato personal extra para mi negocio?', a: 'Decide qué noches y qué horas te faltan manos, busca camareros de tu ciudad y escríbeles con el día, las horas y el trabajo concreto. Dales de alta antes de que empiecen.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-camarero-de-eventos">cuánto cobra un camarero de eventos</A>, con <A href="/blog/staff-de-discoteca-funciones-y-salario">los sueldos de una discoteca</A> o busca por ciudad: <A href="/contratar-camareros/madrid">Madrid</A>, <A href="/contratar-camareros/barcelona">Barcelona</A>, <A href="/contratar-camareros/valencia">Valencia</A>, <A href="/contratar-camareros/sevilla">Sevilla</A>, <A href="/contratar-camareros/malaga">Málaga</A> e <A href="/contratar-camareros/ibiza">Ibiza</A>.</>} tag="Camareros"
    >
      <Cifra n="90 días" color={C}>al año. Es lo máximo que tu empresa puede usar el contrato temporal para días de mucho trabajo que ya ves venir. Cuentan los días, no las personas, y no pueden ser todos seguidos.</Cifra>
      <P>Por eso conviene saber qué noches son. <S>Gastar esos días en un martes flojo es quedarte sin ellos en diciembre</S>.</P>
      <H2 id="cuando">Cuándo llamar, y a quién</H2>
      <Lista color={C} filas={[
        { que: 'El verano', como: 'En costa e islas, de junio a septiembre. Falta gente en barra y en terraza, y falta para todos a la vez: se busca en abril.' },
        { que: 'Las bodas', como: 'De primavera a otoño, casi siempre en sábado. Hace falta quien sepa llevar bandeja y servir una mesa entera a la vez.' },
        { que: 'La Navidad', como: 'Comidas de empresa desde finales de noviembre. El pico no es la cena: son las cuatro de la tarde, con la sobremesa y la siguiente reserva en la puerta.' },
        { que: 'Los puentes', como: 'Se ven en el calendario con un año de antelación y aun así se llama el jueves.' },
      ]} />
      <P>Abre tus reservas del año pasado y apunta las noches en las que un plato salió tarde. Esa lista es más útil que cualquier temporada alta de manual.</P>
      <FotoGrande foto={foto('hosteleria-2', 'Mesas redondas de un restaurante puestas y vacías, vistas a través del cristal', '50% 45%')} pie="Montar la sala la víspera ahorra un par de manos a la hora de abrir." />
      <H2 id="contrato">Qué contrato toca</H2>
      <P>Aquí es donde más se falla, porque «extra» no es un contrato. Depende de por qué lo necesitas:</P>
      <Lista color={C} filas={[
        { que: 'Días sueltos', como: <>Un puente, la feria, las cenas de diciembre. Contrato por circunstancias de la producción, con el tope de 90 días al año. Lo dice el <A href={ET}>artículo 15 del Estatuto de los Trabajadores</A>.</> },
        { que: 'Un imprevisto', como: 'Te cae un grupo que no esperabas o la terraza se llena sin avisar. Es el mismo contrato, pero puede durar hasta seis meses, o un año si tu convenio lo permite.' },
        { que: 'Cada verano', como: <>Si el pico se repite todos los años, es trabajo de temporada y toca <A href={ET16}>fijo discontinuo</A>: la persona es de la casa y la llamas cuando empieza.</> },
        { que: 'Una baja', como: 'Contrato de sustitución, con el nombre de quien falta y el motivo escritos.' },
      ]} />
      <P>Y un detalle que sorprende en la primera nómina: los contratos de menos de 30 días llevan <A href={LGSS}>una cotización extra</A> que paga la empresa al terminar cada uno. Cuatro sábados con cuatro contratos la pagan cuatro veces. Pregunta a tu gestoría si te sale mejor juntarlos.</P>
      <H2 id="precio">Cuánto cuesta</H2>
      <P>Las {STAFF.n} personas de sala que publican su tarifa en XPEAK piden {STAFF.rango} la hora, la mitad central. Un refuerzo de cinco horas sale por {rangoPersonal(5)}. Si va con nómina, el mínimo legal es de {MINIMO_JORNADA.a2027} por jornada en 2027, y a eso le sumas la Seguridad Social.</P>
      <PreciosOficio oficio="camareros" />
    </GuiaRevista>
  );
}
