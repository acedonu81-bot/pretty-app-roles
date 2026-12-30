import { GlassWater, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaCuenta from '@/components/blog-guia/LaCuenta';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO } from '@/data/convenioDiscoteca';
import { STAFF } from '@/data/preciosDjFuentes';
import { rangoPersonal, respuestaCamareros } from '@/data/preciosOficios';

const path = '/blog/cuanto-cobra-un-camarero-de-eventos';
const C = '#9A3412';

export default function BlogCamarerosPrecio() {
  return (
    <GuiaRevista
      path={path} titulo="Cuánto cobra un camarero de eventos 2027" h1="Cuánto cobra un camarero de eventos por horas en España (2027)"
      metaDesc="Guía completa de precios de camareros para eventos en España 2027: bodas, empresas y fiestas privadas. Cuánto cobran y cuántos necesitas contratar."
      entradilla="La hora de un camarero es fácil de encontrar. Lo que nadie te dice es cuántas horas estás comprando. Haz tu cuenta aquí abajo y lo ves en papel."
      publicada="2026-04-01" migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Cuánto cobran' }]}
      foto={foto('camarero-1', 'Una mano sirve champán en una copa que sujeta otra persona')} color={C}
      pieza={<LaCuenta articulo={path} />}
      indice={[{ id: 'pieza', label: 'Haz tu cuenta' }, { id: 'precio', label: 'Precio por hora' }, { id: 'cuantos', label: 'Cuántos hacen falta' }, { id: 'fuentes', label: 'Qué dicen otras fuentes' }]}
      pregunta="¿Los buscas o eres uno de ellos?"
      caminos={[
        { id: 'busco', titulo: 'Busco camareros', Icon: PartyPopper, color: C, indice: [{ id: 'pedir', label: 'Qué decirles al pedir precio' }], contenido: <>
          <H2 id="pedir">Qué decirles al pedir precio</H2>
          <P>Si mandas «¿cuánto cobráis por una boda?», te contestarán con otra pregunta. Con estos datos te contestan con un número:</P>
          <Lista color={C} filas={[
            { que: 'Horas de verdad', como: 'Desde que llegan a montar hasta que se van. Una cena de tres horas suelen ser seis de trabajo.' },
            { que: 'Qué sirven', como: 'Bandeja, mesas o barra. No es el mismo oficio, y no siempre es la misma persona.' },
            { que: 'Qué hay allí', como: 'Copas, hielo, cámaras y cocina. Lo que no haya lo tienen que llevar.' },
            { que: 'Cómo van vestidos', como: 'Lo normal es camisa blanca y pantalón negro. Si quieres otra cosa, dilo ahora y no el viernes.' },
            { que: 'La vuelta', como: 'Si acaba a las cuatro en una finca, alguien tiene que llevarlos. Pregunta si el viaje va dentro.' },
          ]} />
          <P>Para saber cuántos pedir en una boda, mira <A href="/blog/cuantos-camareros-necesito-para-mi-boda">cuántos camareros necesitas según los invitados</A>. Si solo quieres a alguien en la barra, te interesa <A href="/blog/contratar-barman-evento-privado">contratar un barman para una fiesta privada</A>.</P>
          <Invitacion color={C} titulo="Pide precio con la cuenta hecha" texto="Pon la fecha, la ciudad y cuántos sois." boton="Buscar camareros" href="/contratar-camareros" />
        </> },
        { id: 'soy', titulo: 'Soy camarero', Icon: GlassWater, color: '#14532D', indice: [{ id: 'cobrar', label: 'Cuánto pedir' }], contenido: <>
          <H2 id="cobrar">Cuánto pedir sin quedarte corto</H2>
          <P>No mires solo la hora. Mira la noche entera: el viaje, el rato de montar, la camisa que hay que lavar y el domingo que no vas a tener. Si te ofrecen tres horas a cuarenta kilómetros, casi nunca compensa. Pon un mínimo de horas y dilo en la primera frase.</P>
          <P>Si te contratan con nómina, hay un mínimo legal por jornada y sale en la tabla de arriba. Y si trabajas en una discoteca, el convenio marca {CONVENIO.bartender.dia} brutos por día suelto en barra y {CONVENIO.cocteleria.dia} en coctelería.</P>
          <P>Tienes el resto, papeles incluidos, en <A href="/blog/como-trabajar-de-camarero-eventos">cómo trabajar de camarero en eventos</A>.</P>
          <Invitacion color="#14532D" titulo="Pon tu tarifa y tu mínimo de horas" boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un camarero de eventos por horas en España?', a: respuestaCamareros },
        { q: '¿Cuánto cobra un barman para una boda?', a: `No hay una tarifa pública de barman para bodas. Como referencia oficial, el convenio estatal de discotecas marca un mínimo de ${CONVENIO.cocteleria.dia} brutos por día para un bartender de coctelería en 2026. Pregunta si la barra, el hielo y la cristalería van incluidos.` },
        { q: '¿Cuántos camareros necesito para mi boda?', a: 'La cuenta que se suele hacer es un camarero por cada 10 personas en cena sentada y uno por cada 15 o 20 en un cóctel. Para una boda de 100 personas sentadas, unos 10.' },
        { q: '¿El precio incluye el desplazamiento?', a: 'Depende de cada uno. Pregúntalo siempre que el sitio esté fuera de la ciudad, y pregunta también cómo vuelven si acaba de madrugada.' },
        { q: '¿Qué uniforme llevan los camareros?', a: 'Lo habitual es camisa blanca y pantalón negro. Si quieres traje, delantal de un color o guantes, dilo al pedir precio.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-azafatas-eventos-espana">cuánto cuestan las azafatas</A>, con <A href="/blog/staff-de-discoteca-funciones-y-salario">los sueldos de una discoteca</A> o con <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta una boda</A>.</>} tag="Camareros"
    >
      <Cifra n={STAFF.rango} color={C}>la hora de una persona de sala. Es lo que publican en XPEAK {STAFF.n} camareros y azafatas de toda España, la mitad central. Son pocos: tómalo como orientación.</Cifra>
      <P>Con eso, una cena sentada de cien personas pide unos diez camareros. Seis horas de los diez salen por {rangoPersonal(60)}. <S>El número que manda no es la tarifa, son las horas</S>: quitar una hora a diez personas ahorra más que regatear.</P>
      <H2 id="precio">Precio por hora y por noche</H2>
      <PreciosOficio oficio="camareros" />
      <div className="mt-6"><P>No damos una cifra por ciudad porque todavía no hay bastantes tarifas publicadas en cada una. Con dos o tres presupuestos del mismo encargo sabrás la de la tuya.</P></div>
      <FotoGrande foto={foto('camarero-2', 'Una mesa de boda con vajilla, servilletas azules y flores blancas', '50% 75%')} pie="Una mesa así tarda más en montarse que en llenarse. Ese rato también se paga." />
      <H2 id="cuantos">Cuántos hacen falta</H2>
      <Lista color={C} filas={[
        { que: 'Cóctel', como: 'Uno por cada 15 o 20 personas. Con menos, la bandeja no llega al fondo del jardín.' },
        { que: 'Cena sentada', como: 'Uno por cada 8 o 10. Si quieres que todas las mesas coman a la vez, vete al 8.' },
        { que: 'Bufé', como: 'Uno por cada 25 o 30. Reponen y recogen, no sirven.' },
        { que: 'Barra libre', como: 'Una persona por cada 30 o 40. La primera media hora siempre faltan manos.' },
        { que: 'Café de empresa', como: 'Uno por cada 50. La pausa dura veinte minutos: que esté servido antes de abrir la puerta.' },
      ]} />
      <P>Son cuentas de oficio, no una norma. Pregunta a quien contrates cómo lo haría en tu sitio: una escalera entre la cocina y el salón cambia todos los números.</P>
      <H2 id="fuentes">Qué dicen otras fuentes</H2>
      <P>Casi ninguna empresa de personal publica lo que cobra por hora. Esto es lo que se puede abrir y comprobar:</P>
      <Lista color={C} filas={[
        { que: '12 a 20 €', como: <>Por hora, según la <A href="https://qamarero.com/blog/contratar-camareros-por-horas-guia/">guía de contratación de Qamarero</A> (julio de 2025). No dice ciudad, ni si lleva IVA, ni el mínimo de horas.</> },
        { que: '1.250,91 €', como: <>Brutos al mes, en 14 pagas. Es el salario base de un camarero en el <A href="https://qamarero.com/blog/convenio-de-hosteleria-de-madrid/">convenio de hostelería de Madrid</A>, explicado por Qamarero. Calculan unos 10 a 11 € brutos por hora.</> },
      ]} />
      <P>Ojo: un sueldo es lo que cobra el camarero, no lo que pagas tú. A la empresa le falta sumar la Seguridad Social y su parte. Revisado el 27 de octubre de 2026.</P>
    </GuiaRevista>
  );
}
