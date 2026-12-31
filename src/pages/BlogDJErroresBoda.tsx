import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, P, S } from '@/components/blog-guia/GuiaRevista';
import EstropeaLaBoda from '@/components/blog-guia/EstropeaLaBoda';
import { foto } from '@/components/blog-guia/fotos';
import { discoMovilTexto, rangoDiscoMovil, soloDjTexto } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/10-errores-contratar-dj-boda';
const C = '#9F1239';
const ERRORES: { id?: string; que: string; pasa: string; haz: string }[] = [
  { que: 'Fiarse de que «pincha muy bien»', pasa: 'Pinchar en un club y llevar una boda son dos oficios. En la boda hay que hablar por el micro, bajar la música cuando llora el padre y juntar en la misma pista a tu abuela y a tus primos.', haz: 'Pregúntale cuántas bodas hizo el año pasado y pide el teléfono de una pareja.' },
  { que: 'Dejarlo en un «cuenta con ello»', pasa: 'Si no hay papel, no hay hora, ni equipo, ni precio, ni nadie obligado a venir.', haz: 'Una página firmada con el día, las horas, lo que trae, lo que cuesta y qué pasa si alguien se echa atrás.' },
  { que: 'Buscar en abril para junio', pasa: 'Un DJ solo puede estar en una boda a la vez. A dos meses vista los buenos ya tienen el sábado dado.', haz: 'Empieza cuando tengas día y finca. Si ya vas tarde, escribe a varios a la vez y di la fecha en la primera línea.' },
  { que: 'No darle ninguna lista', pasa: 'No es adivino. Si no le dices nada, pondrá lo que funciona en todas las bodas. Incluida esa que no soportas.', haz: 'Diez que sí, diez que ni hablar y las cuatro de los momentos importantes. El resto, déjaselo a él.' },
  { que: 'No preguntar qué altavoces trae', pasa: 'Puede traer un equipo para trescientas personas o los dos altavoces de su salón. En el presupuesto pone lo mismo: «equipo incluido».', haz: 'Pide el modelo y para cuánta gente da. Y una foto montado en otra boda.' },
  { que: 'Callarse los momentos', pasa: 'Entráis al salón y suena la música de la cena, porque nadie le avisó de que ya veníais.', haz: 'Una hoja con la hora, el momento y la canción. Y una persona, que no seáis vosotros, que le haga la señal.' },
  { que: 'No contarle las normas de la finca', pasa: 'A las doce sale el encargado y manda bajar. O cierran a la una y tú habías pagado hasta las tres.', haz: 'Pide a la finca la hora de cierre y el límite de ruido por escrito, y reenvíaselo tal cual.' },
  { que: 'Elegir el más barato sin mirar qué falta', pasa: 'Al barato le puede faltar el equipo, las luces, la ceremonia o el viaje. Cuando los sumas ya no es el barato.', haz: 'Compara lo mismo con lo mismo. Misma fecha, mismas horas y mismo equipo.' },
  { que: 'No preguntar qué pasa si se pone malo', pasa: 'La gripe no mira el calendario.', haz: 'Que te diga el nombre de quien vendría. Si contesta «eso nunca me ha pasado», insiste.' },
  { que: 'Que vea el sitio por primera vez ese día', pasa: 'El enchufe está en la otra punta, hay tres escalones y la mesa del DJ ha quedado detrás de una columna.', haz: 'Mándale un vídeo de un minuto andando por la finca. Que se vean los enchufes y la puerta de carga.' },
];

export default function BlogDJErroresBoda() {
  return (
    <GuiaRevista
      path={path} titulo="10 errores al contratar DJ para tu boda" h1="Los 10 errores al contratar un DJ para una boda (y qué preguntar para no cometerlos)"
      metaDesc="Los 10 errores más frecuentes al contratar un DJ de boda y la pregunta que evita cada uno: equipo, contrato, finca, lista de canciones y sustituto."
      entradilla="Casi todos se arreglan con una pregunta hecha a tiempo. Rompe tú la fiesta aquí abajo, que sale gratis, y luego lee la lista."
      publicada="2026-05-18" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Errores en una boda' }]}
      foto={foto('errores-1', 'Una mesa de DJ a oscuras, con dos pantallas encendidas', '55% 60%')} color={C}
      pieza={<EstropeaLaBoda articulo={path} />}
      indice={[{ id: 'pieza', label: 'Estropea la boda' }, { id: 'errores', label: 'Los 10 errores' }, { id: 'precio', label: 'Cuánto cuesta hacerlo bien' }]}
      pregunta="¿Te casas o pinchas?"
      caminos={[
        { id: 'boda', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'llamada', label: 'La llamada de diez minutos' }], contenido: <>
          <H2 id="llamada">La llamada de diez minutos</H2>
          <P>Antes de pagar la señal, llámale. No para ver si es simpático. Para ver qué pregunta él.</P>
          <P>Un DJ que hace bodas te va a preguntar por la finca, la hora de la cena, cuánta gente mayor hay y quién lleva el horario. <S>Si solo te pregunta la fecha y el correo, sigue buscando</S>.</P>
          <P>Cuando lo tengáis claro, <A href="/blog/contrato-dj-que-debe-incluir">aquí está lo que debe llevar el contrato</A>.</P>
          <Invitacion color={C} titulo="Busca DJ para tu boda" texto="Con su precio por hora, su ciudad y sesiones para escuchar." boton="Ver DJs" href="/boda/contratar-dj" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'adelantate', label: 'Contesta antes de que pregunten' }], contenido: <>
          <H2 id="adelantate">Contesta antes de que pregunten</H2>
          <P>Los novios han leído listas como esta. Llegan con miedo a que falles. Quítaselo tú en el primer mensaje: qué equipo llevas, quién va si te pones malo y dos bodas que puedan mirar.</P>
          <P>Haz una hoja con los momentos de la noche y mándasela en blanco para que la rellenen. Trabajas mejor y pareces lo que eres: alguien que ya ha hecho esto.</P>
          <P>¿Vienes de pinchar en salas? Mira <A href="/blog/dj-para-bodas-vs-discoteca">qué cambia en una boda</A>.</P>
          <Invitacion color="#1E3A8A" titulo="Enseña tu equipo y tus bodas" boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Con cuánta antelación hay que reservar un DJ de boda?', a: 'En cuanto tengáis día y finca. Entre mayo y octubre los sábados se llenan primero, y con dos o tres meses solo quedan los que nadie ha cogido. Un viernes o un domingo dan más margen.' },
        { q: '¿Cuánto cobra un DJ para una boda en España?', a: `${soloDjTexto(6)}. Con su equipo, ${discoMovilTexto(6)}. Pregunta aparte por la ceremonia, las luces y el viaje.` },
        { q: '¿Qué debe incluir el contrato de un DJ de boda?', a: 'El día, la hora de montar, la de empezar y la de acabar, qué equipo trae, el precio con impuestos, la señal, qué cuesta alargar la fiesta y quién va en su lugar si no puede. En XPEAK hay un contrato digital opcional.' },
      ]}
      sigue={<>Sigue con <A href="/blog/contrato-dj-que-debe-incluir">el contrato del DJ</A> o con <A href="/blog/dj-para-bodas-vs-discoteca">DJ de boda contra DJ de discoteca</A>.</>} tag="DJ"
    >
      <Cifra n="5" color={C}>preguntas evitan los cinco fallos que acabas de oír. Las otras cinco están en la lista. Ninguna cuesta dinero.</Cifra>
      <H2 id="errores">Los 10 errores</H2>
      <ol className="mb-10">{ERRORES.map((e, i) => (
        <li key={e.que} className="grid grid-cols-[3.2rem_1fr] sm:grid-cols-[7rem_1fr] py-7" style={{ borderTop: '1px solid #E7E2D6' }}>
          <span className="text-4xl sm:text-7xl font-black leading-none tabular-nums" style={{ color: C }}>{i + 1}</span>
          <div><h3 className="text-xl sm:text-2xl font-black mb-2">{e.que}</h3>
            <p className="text-lg leading-relaxed mb-2" style={{ color: '#222' }}>{e.pasa}</p>
            <p className="text-lg leading-relaxed font-bold" style={{ color: '#161412' }}>{e.haz}</p></div>
        </li>))}</ol>
      <FotoGrande foto={foto('errores-2', 'Las manos de un DJ sobre la mesa de mezclas, con luz roja', '50% 60%')} pie="La mesa es lo de menos. Pregunta por los altavoces." />
      <H2 id="precio">Cuánto cuesta hacerlo bien</H2>
      <P>Solo el DJ, seis horas salen por <strong>{rangoHoras(6)}</strong>. Si trae él altavoces y luces, <strong>{rangoDiscoMovil(6)}</strong>. Son las tarifas que publican los DJs y las discos móviles en XPEAK en diciembre de 2026, sin contar el viaje.</P>
      <P>Fíjate en que se pisan. Hay DJs sin equipo más caros que otros que lo traen todo. Por eso el precio solo no dice nada hasta que sabes qué hay dentro.</P>
    </GuiaRevista>
  );
}
