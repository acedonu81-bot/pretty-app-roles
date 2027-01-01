import { ClipboardList, PencilLine } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElBaratoYElCaro from '@/components/blog-guia/ElBaratoYElCaro';
import { foto } from '@/components/blog-guia/fotos';

const LEY = 'https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555#a60';

const path = '/blog/comparar-presupuestos-proveedores-eventos';
const C = '#0F4C5C';

export default function BlogComoCompararPresupuestosEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Comparar presupuestos de un evento: qué mirar en 2027" h1="Cómo comparar presupuestos de un evento sin llevarte sorpresas"
      metaDesc="Cómo comparar presupuestos de DJ, catering o fotógrafo para un evento: qué preguntar, cuándo desconfiar y cómo saber cuál sale más barato de verdad."
      entradilla="El barato se convierte en el caro cuando preguntas lo que no ponía. Pregúntalo antes."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Organizar"
      migas={[{ nombre: 'Guías', href: '/blog' }, { nombre: 'Comparar presupuestos' }]}
      foto={foto('presu-1', 'Una pareja hace cuentas en la mesa con papeles y una calculadora', '50% 40%')} color={C}
      pieza={<ElBaratoYElCaro articulo={path} />}
      indice={[{ id: 'pieza', label: 'El barato y el caro' }, { id: 'pedir', label: 'Pedir lo mismo a todos' }, { id: 'mirar', label: 'Qué tiene que poner' }, { id: 'ley', label: 'El IVA, desde el principio' }, { id: 'senal', label: 'La señal' }, { id: 'elegir', label: 'Elegir' }]}
      pregunta="¿Pides presupuestos o los haces?"
      caminos={[
        { id: 'pido', titulo: 'Organizo un evento', Icon: ClipboardList, color: C, indice: [{ id: 'mensaje', label: 'El mensaje que mandar' }], contenido: <>
          <H2 id="mensaje">El mensaje que mandar</H2>
          <P>Copia esto, cambia los datos y mándalo igual a todos. Si las preguntas son las mismas, las respuestas se pueden comparar.</P>
          <P><S>«Hola. Es un cumpleaños para 60 personas el sábado 12 de junio en Getafe, de 20:00 a 01:00. ¿Me dices el precio total con IVA, viaje y montaje? ¿Cuánto cuesta una hora más? ¿Qué señal pides y qué pasa si cancelo?»</S></P>
          <Invitacion color={C} titulo="Un mensaje y varias respuestas" texto="Cuenta qué día es, dónde y cuánta gente. Te contestan los profesionales que pueden ir." boton="Pedir presupuestos" href="/pedir" />
        </> },
        { id: 'hago', titulo: 'Los hago yo', Icon: PencilLine, color: '#7C2D12', indice: [{ id: 'hoja', label: 'Un presupuesto que se entiende' }], contenido: <>
          <H2 id="hoja">Un presupuesto que se entiende</H2>
          <P>Pon el total arriba y grande, con IVA. Debajo, qué incluye en cuatro líneas y qué no. El cliente que no tiene que preguntarte nada te contesta antes.</P>
          <P>Escribe también cuándo caduca. Quince días está bien. Así sabes si guardas la fecha o la sueltas.</P>
          <Invitacion color="#7C2D12" titulo="Que te pidan precio a ti" texto="Tu tarifa y tu trabajo en una página, con los avisos de quien busca en tu zona." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuántos presupuestos hay que pedir?', a: 'Tres por cada cosa importante. Con uno no sabes si es caro y con ocho no acabas nunca.' },
        { q: '¿El precio tiene que llevar el IVA?', a: 'Si eres un particular, sí. La ley de consumidores pide que te den el precio final completo, con impuestos. Si te contestan «más IVA», pide el total.' },
        { q: '¿Qué debe incluir un presupuesto de evento?', a: 'Fecha, horas, qué trae, viaje, montaje, precio total con IVA, lo que cuesta una hora más, la señal y qué pasa si se cancela.' },
        { q: '¿Por qué un presupuesto es mucho más barato que otro?', a: 'Casi siempre porque incluye menos. Otras veces porque quien lo hace está empezando. Las dos cosas se averiguan preguntando.' },
        { q: '¿Es normal pagar una señal?', a: 'Sí, para guardar la fecha. Pagadla por transferencia o con tarjeta, con el acuerdo por escrito antes, y que ponga qué pasa si falla cualquiera de las dos partes.' },
      ]}
      sigue={<>Sigue con <A href="/blog/contrato-dj-que-debe-incluir">qué debe llevar el contrato</A> o mira <A href="/blog/como-organizar-fiesta-empresa">cómo se organiza una fiesta de empresa</A>.</>}
    >
      <H2 id="pedir">Pedir lo mismo a todos</H2>
      <P>Un DJ te ha contestado por seis horas y otro por cuatro. Un catering cuenta la bebida y otro no. Eso no son tres precios, son tres cosas distintas. Antes de mirar cifras, iguala la pregunta.</P>
      <Lista color={C} filas={[
        { que: 'El mismo día y el mismo sitio', como: 'Con la dirección. Un pueblo a una hora cambia el viaje y a veces la noche de hotel.' },
        { que: 'Las mismas horas', como: 'De principio a fin, diciendo cuándo se puede entrar a montar.' },
        { que: 'La misma gente', como: 'El número aproximado. Para sesenta vale un equipo que para doscientos se queda corto.' },
      ]} />
      <H2 id="mirar">Qué tiene que poner</H2>
      <P>Haz una tabla con una fila por presupuesto y estas columnas. Donde quede un hueco, tienes una pregunta.</P>
      <Lista color={C} filas={[
        { que: 'Total con IVA', como: 'La única cifra que se compara. Todo lo demás son trozos de ella.' },
        { que: 'Viaje y montaje', como: 'Dentro o fuera, con el importe.' },
        { que: 'Una hora más', como: 'Te la van a pedir. Conviene saber hoy lo que cuesta.' },
        { que: 'Qué no incluye', como: 'Un proveedor que lo escribe sin que se lo pidas suele ser de fiar.' },
        { que: 'Quién viene', como: 'El que has visto en el vídeo u otro del equipo. Las dos cosas valen si lo sabes.' },
      ]} />
      <FotoGrande foto={foto('presu-2', 'Unas manos revisan unos documentos junto a una calculadora', '50% 50%')} pie="Con las tres hojas delante se ve rápido lo que falta en cada una." />
      <H2 id="ley">El IVA, desde el principio</H2>
      <P>La ley de consumidores obliga a darte, antes de contratar, <A href={LEY}>el precio final completo, incluidos los impuestos</A>. También los gastos que se sumen. Así que pedir el total no es desconfiar.</P>
      <P>La cuenta es fácil: 450 € más el 21 % son 544,50 €. Casi cien euros que en el primer mensaje no estaban. Si quien contrata es una empresa, el IVA se suele hablar aparte porque luego se descuenta.</P>
      <H2 id="senal">La señal</H2>
      <P>Sirve para guardar la fecha y la paga quien reserva. Lo que importa es lo que la rodea:</P>
      <Lista color={C} filas={[
        { que: 'Primero el papel', como: 'Un correo con lo acordado vale. Sin eso, no mandes dinero.' },
        { que: 'Qué pasa si cancelas', como: 'Cuánto pierdes si avisas con tres meses y cuánto con una semana.' },
        { que: 'Qué pasa si falla él', como: 'Que devuelva la señal y, mejor todavía, que mande a alguien de su nivel.' },
      ]} />
      <H2 id="elegir">Elegir</H2>
      <P>Quita el que no contesta a lo que preguntas. De los que quedan, mira el total y cuánto ha tardado en responder, porque el mes antes del evento va a tardar lo mismo.</P>
      <P>Si dos empatan, llama. En cinco minutos sabes con cuál quieres pasar ese día. Y avisa a los otros de que ya tienes a alguien: se agradece y deja su fecha libre.</P>
    </GuiaRevista>
  );
}
