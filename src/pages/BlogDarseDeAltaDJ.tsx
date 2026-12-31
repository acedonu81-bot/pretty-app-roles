import { CalendarPlus, Receipt } from 'lucide-react';
import CalculadoraBoloNeto from '@/components/CalculadoraBoloNeto';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EligeElDia from '@/components/blog-guia/EligeElDia';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/darse-de-alta-como-dj-autonomo';
const C = '#B91C1C';
const BOE_2027 = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-26373';

// Ejemplo con base 500 €. Se calcula, no se teclea, para que no se descuadre.
const BASE = 500, IVA = BASE * 0.21;
const FACTURAS = [
  { quien: 'Una boda o un cumpleaños', ret: 0, nota: 'Un particular no retiene.' },
  { quien: 'Una empresa, tus tres primeros años', ret: BASE * 0.07, nota: 'Te retienen el 7 %.' },
  { quien: 'Una empresa, después', ret: BASE * 0.15, nota: 'Te retienen el 15 %.' },
];

export default function BlogDarseDeAltaDJ() {
  return (
    <GuiaRevista
      path={path} titulo="Darse de alta como DJ autónomo 2027: paso a paso" h1="Cómo darse de alta como DJ en España: autónomo, IAE, IVA y facturas"
      metaDesc="Cómo darte de alta como DJ: Hacienda, Seguridad Social, tarifa plana de 80 €, IVA, retención de IRPF, qué lleva una factura y cuánto te queda por trabajo."
      entradilla="Son dos trámites y se hacen en una mañana. Lo que cuesta dinero es elegir mal el día. Prueba con el calendario antes de tocar nada."
      publicada="2026-11-05" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Para DJs', href: '/para-djs' }, { nombre: 'Darse de alta' }]}
      foto={foto('alta-1', 'Una persona apunta una fecha en su agenda, con el portátil y el café al lado')} color={C}
      pieza={<EligeElDia articulo={path} />}
      indice={[{ id: 'pieza', label: 'Elige el mes del alta' }, { id: 'obligatorio', label: '¿Tengo que ser autónomo?' }, { id: 'pasos', label: 'El alta, en cinco pasos' }, { id: 'plana', label: 'La tarifa plana' }, { id: 'factura', label: 'Tu primera factura' }]}
      pregunta="¿Empiezas o ya estás cobrando?"
      caminos={[
        { id: 'empiezo', titulo: 'Aún no tengo bolos', Icon: CalendarPlus, color: C, indice: [{ id: 'esperar', label: 'Qué hacer antes del alta' }], contenido: <>
          <H2 id="esperar">Qué hacer antes del alta</H2>
          <P>Todo lo que no es cobrar lo puedes ir haciendo sin ser autónomo. Así, cuando salga el primero, solo te falta el papel.</P>
          <Lista color={C} filas={[
            { que: 'El certificado', como: 'Pide el certificado digital o Cl@ve esta semana. Es lo único que puede tardar, y sin él no entras en ninguna de las dos webs.' },
            { que: 'Una sesión grabada', como: 'Media hora buena vale más que tres horas regulares. Es lo primero que te van a pedir.' },
            { que: 'Tu precio', como: <>Mira <A href="/blog/cuanto-cobra-un-dj-en-espana">lo que cobran otros DJs</A> y no te pongas el más barato: luego cuesta subir.</> },
            { que: 'El contrato', como: <>Ten uno preparado con la señal y las horas. En <A href="/blog/contrato-dj-que-debe-incluir">qué debe llevar un contrato de DJ</A> tienes las cláusulas.</> },
          ]} />
          <Invitacion color={C} titulo="Que te vean mientras preparas los papeles" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
        { id: 'cobro', titulo: 'Ya estoy cobrando', Icon: Receipt, color: '#1E3A8A', indice: [{ id: 'errores', label: 'Cuatro errores caros' }], contenido: <>
          <H2 id="errores">Cuatro errores que salen caros</H2>
          <Lista color="#1E3A8A" filas={[
            { que: 'Gastarte el IVA', como: 'El 21 % que te pagan no es tuyo. Pásalo a otra cuenta la misma noche que cobras y no la mires.' },
            { que: 'Cobrar siempre en mano', como: 'Funciona hasta que te llama una empresa o una finca. Todas piden factura, y son las que mejor pagan.' },
            { que: 'Olvidar el mes trece', como: 'La tarifa plana se acaba. Después la cuota depende de lo que ganes: mira la tabla de la Seguridad Social antes de que llegue y sube tus precios a tiempo.' },
            { que: 'Ir sin señal', como: 'No tiene que ver con Hacienda, pero es lo que te salva cuando alguien cancela dos días antes.' },
          ]} />
          <Invitacion color="#1E3A8A" titulo="Con factura puedes trabajar para empresas" texto="Pon tu tarifa, tus ciudades y tus sesiones en un sitio." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Es obligatorio ser autónomo para trabajar de DJ?', a: 'Si cobras de forma habitual por pinchar, sí: hay que darse de alta en Hacienda (modelo 036) y en el Régimen de Autónomos de la Seguridad Social, y emitir factura por cada trabajo. Si es algo puntual y muy esporádico, la situación es distinta y conviene consultarlo con una gestoría antes de cobrar.' },
        { q: '¿Cuánto se paga de autónomo el primer año?', a: 'Con la tarifa plana, 80 euros al mes durante los primeros 12 meses, más un pequeño recargo por el Mecanismo de Equidad Intergeneracional, que en 2027 es del 1 %. Se puede ampliar otros 12 meses si tus ingresos netos son inferiores al salario mínimo. Después cotizas según tus ingresos reales.' },
        { q: '¿Qué IVA lleva la factura de un DJ?', a: 'Lo habitual es el tipo general del 21 %. Hay casos en los que se aplica otro tipo, por ejemplo según quién contrate o el tipo de espectáculo, así que si facturas a una promotora o a una sala confírmalo con tu gestoría la primera vez.' },
        { q: '¿Tengo que aplicar retención de IRPF en mis facturas?', a: 'Cuando facturas a una empresa o a un profesional, normalmente sí: el 15 % con carácter general, y el 7 % durante el año de inicio de la actividad y los dos siguientes. Cuando facturas a un particular no se aplica retención. Las retenciones que te aplican se descuentan después de lo que debes a Hacienda.' },
        { q: '¿Cuándo hay que presentar los impuestos?', a: 'Cada trimestre, el IVA (modelo 303) y el pago fraccionado del IRPF (modelo 130), hasta el día 20 de abril, julio y octubre y hasta el 30 de enero para el cuarto trimestre. Comprueba siempre el calendario vigente en la Agencia Tributaria.' },
        { q: '¿Cuándo me conviene darme de alta si todavía no tengo ningún trabajo?', a: 'Cuando tengas el primer trabajo cerrado o a punto de cerrarse. La tarifa plana de 12 meses corre desde la fecha de alta, y no se puede pedir con alta retroactiva, así que darte de alta meses antes de ingresar nada consume meses de tarifa sin ingresos.' },
        { q: '¿Quién paga la SGAE cuando pincha un DJ?', a: 'Normalmente el local o quien organiza el evento, no el DJ. En caso de duda, pregúntalo antes. Si además publicas tu propia música, es otro tema y puede interesarte asociarte.' },
      ]}
      sigue={<>Sigue con <A href="/blog/trabajo-de-dj-en-espana">dónde se contrata de verdad a un DJ</A> o con <A href="/blog/contrato-dj-que-debe-incluir">qué debe llevar tu contrato</A>.</>} tag="DJ"
    >
      <Cifra n="80 € al mes" color={C}>de cuota de autónomo durante el primer año. Para 2027 sigue igual, según <A href={BOE_2027}>el BOE del 16 de diciembre de 2026</A>. Hay que sumar un pequeño recargo, el MEI, que será del 1 %.</Cifra>
      <P>Esos doce meses empiezan a contar el día que te das de alta, no el día que te llaman. <S>Date de alta cuando tengas el primer trabajo cerrado</S>. Ni en enero porque es año nuevo, ni la semana después de haber pinchado.</P>
      <H2 id="obligatorio">¿De verdad tengo que ser autónomo?</H2>
      <P>Si pinchas a menudo y cobras por ello, sí. Si fue el cumpleaños de tu prima y no piensas repetir, es otra historia: pregúntalo en una gestoría antes de cobrar. Lo que sale mal es quedarse en medio, cobrando en mano un mes tras otro.</P>
      <H2 id="pasos">El alta, en cinco pasos</H2>
      <Lista color={C} filas={[
        { que: '1. Tu etiqueta', como: <>Hacienda te pide un epígrafe del IAE, que es el código de lo que haces. Según <A href="https://www.infoautonomos.com">Infoautónomos</A>, un DJ va en la sección tercera, grupo 039, «otras actividades relacionadas con la música». Otras guías dan otro código: confírmalo antes de enviar.</> },
        { que: '2. Hacienda', como: 'Modelo 036, por internet. El 037 ya no existe desde febrero de 2025, así que no lo busques. Aquí dices también si vas a presentar IVA y pagos de IRPF.' },
        { que: '3. Seguridad Social', como: 'Formulario TA.0521. Marca la casilla de la tarifa plana en esa misma solicitud. Si se te pasa, la pierdes.' },
        { que: '4. Las facturas', como: 'Una plantilla y números seguidos: 2027-01, 2027-02. Sin saltos y sin repetir.' },
        { que: '5. El calendario', como: 'Cuatro avisos en el móvil: 20 de abril, 20 de julio, 20 de octubre y 30 de enero. IVA con el 303 e IRPF con el 130.' },
      ]} />
      <H2 id="plana">La tarifa plana: quién puede pedirla</H2>
      <P>Quien nunca ha sido autónomo, o quien lleva al menos dos años sin serlo. Si ya la disfrutaste una vez, son tres. Hay que estar al día con Hacienda y con la Seguridad Social. Si al acabar el año tus ingresos netos no llegan al salario mínimo, puedes pedir otros doce meses.</P>
      <P>Se pide el día del alta y nunca hacia atrás. Es lo que pasa en el calendario de arriba si pones el sello después del bolo.</P>
      <FotoGrande foto={foto('alta-2', 'Unas manos abren en abanico varios billetes de euro')} pie="No todo lo que cobras es tuyo. Una parte solo te la están guardando." />
      <H2 id="factura">Tu primera factura, con números</H2>
      <P>Has pinchado por {BASE} €. Le sumas {IVA} € de IVA. Lo que llega a tu banco depende de quién te paga:</P>
      <Lista color={C} filas={FACTURAS.map(f => ({ que: `${BASE + IVA - f.ret} €`, como: <><strong>{f.quien}.</strong> {f.nota}</> }))} />
      <P>De ese dinero, los {IVA} € de IVA se los das tú a Hacienda cada trimestre. Lo que te retienen no lo pierdes: es un adelanto de tu declaración.</P>
      <P>En la factura van el número, la fecha, tus datos y tu NIF, los del cliente, qué hiciste, qué día y dónde, la base, el IVA, la retención si toca y el total.</P>
      <div className="mb-8"><CalculadoraBoloNeto articlePath={path} /></div>
      <P>Esto es una guía, no asesoría fiscal. Los datos oficiales están en la <A href="https://sede.agenciatributaria.gob.es">Agencia Tributaria</A> y en la <A href="https://www.seg-social.es">Seguridad Social</A>. Pagar a una gestoría el alta y la primera declaración suele compensar.</P>
    </GuiaRevista>
  );
}
