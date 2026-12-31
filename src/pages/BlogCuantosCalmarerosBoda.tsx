import { Heart, UtensilsCrossed } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaUltimaMesa from '@/components/blog-guia/LaUltimaMesa';
import { foto } from '@/components/blog-guia/fotos';
import { STAFF, STAFF_HORA } from '@/data/preciosDjFuentes';
import { euros } from '@/data/tarifasDj';

const path = '/blog/cuantos-camareros-necesito-para-mi-boda';
const C = '#92400E';
/** Lo que publican tres caterings, leído el 31 dic 2026. */
const MISTERNOK = 'https://misternok.com/catering-bodas-2026-tendencias-menus/';
const ROSSINI = 'https://mibodaconrossini.es/preguntas-frecuentes/';
const MESALIA = 'https://www.mesaliacatering.com/guia/precio-menu-boda-2026';
/** Cena sentada: de un camarero cada 15 invitados a uno cada 10. Cóctel: de 35 a 25. */
const cena = (n: number) => `${Math.ceil(n / 15)}-${Math.ceil(n / 10)}`;
const coctel = (n: number) => `${Math.ceil(n / 35)}-${Math.ceil(n / 25)}`;
const HORAS = 7;
const coste = (cam: number) => `${euros(Math.round(cam * HORAS * STAFF_HORA.p25))} a ${euros(Math.round(cam * HORAS * STAFF_HORA.p75))} €`;

export default function BlogCuantosCalmarerosBoda() {
  return (
    <GuiaRevista
      path={path} titulo="Cuántos camareros para mi boda: guía 2027" h1="Cuántos camareros necesito para mi boda (guía 2027)"
      metaDesc="Para una cena sentada, un camarero cada 10-15 invitados; en el cóctel, uno cada 25-35. Cuántos salen para 60, 100, 150 y 200 personas y lo que cuestan."
      entradilla="Con pocos camareros nadie se queda sin comer. Lo que pasa es que la última mesa empieza cuando la primera ya ha terminado. Ponle hora."
      publicada="2026-04-15" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Cuántos camareros' }]}
      foto={foto('camareros-1', 'Varios camareros atienden las mesas en una cena de gala', '55% 50%')} color={C}
      pieza={<LaUltimaMesa articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuándo come la última mesa?' }, { id: 'tabla', label: 'Cuántos para tu boda' }, { id: 'mas', label: 'Cuándo poner alguno más' }, { id: 'cuesta', label: 'Cuánto cuestan' }]}
      pregunta="¿Te casas o llevas la bandeja?"
      caminos={[
        { id: 'boda', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'catering', label: 'Qué preguntar al catering' }], contenido: <>
          <H2 id="catering">Qué preguntar al catering</H2>
          <P>En la mayoría de bodas los camareros los pone el catering y van dentro del menú. Tú no los contratas, pero puedes preguntar cuántos vienen. Es la pregunta que casi nadie hace.</P>
          <Lista color={C} filas={[
            { que: '¿Cuántos en sala?', como: 'En sala, no en total. Los que están en cocina o en la barra no te llevan el plato.' },
            { que: '¿Y en el cóctel?', como: 'Pregunta por dónde salen las bandejas. Si es por una sola puerta, los del fondo no ven una croqueta.' },
            { que: '¿Quién manda?', como: 'Un jefe de sala con nombre. Es a quien le dices que tu tía es celíaca y a quien busca el DJ antes del brindis.' },
            { que: '¿Hasta qué hora?', como: 'A veces media sala se va después del postre. Que quede escrito quién se queda para la barra y para recoger.' },
          ]} />
          <P>Si celebras en casa o en una finca sin catering, entonces sí los buscas tú. Diles cuánta gente va, si hay que llevar bandejas y qué ropa se ponen.</P>
          <Invitacion color={C} titulo="¿Te faltan manos para ese día?" texto="Mira camareros por ciudad y escríbeles con la fecha." boton="Ver camareros" href="/contratar-camareros" />
        </> },
        { id: 'camarero', titulo: 'Soy camarero', Icon: UtensilsCrossed, color: '#1E3A8A', indice: [{ id: 'turno', label: 'Qué preguntar antes del turno' }], contenido: <>
          <H2 id="turno">Qué preguntar antes del turno</H2>
          <P>Antes de aceptar una boda, pregunta cuántos vais en sala y para cuántos invitados. Con esos dos números ya sabes si vas a servir o a correr.</P>
          <Lista color="#1E3A8A" filas={[
            { que: 'La hora de salir', como: 'No solo la de entrar. Y si recoger las mesas está dentro de lo que te pagan.' },
            { que: 'La cena', como: 'Si os dan de cenar y a qué hora. Son siete u ocho horas de pie.' },
            { que: 'La vuelta', como: 'Una finca a las tres de la mañana no tiene autobús. Que te digan si hay transporte.' },
            { que: 'El alta', como: 'Que te den de alta ese día, aunque sean seis horas. Pide verlo antes de empezar.' },
          ]} />
          <P>Lo que se paga está en <A href="/blog/cuanto-cobra-un-camarero-de-eventos">cuánto cobra un camarero de eventos</A>.</P>
          <Invitacion color="#1E3A8A" titulo="Que te llamen las fincas de tu zona" boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuántos camareros necesito para una boda de 100 personas?', a: `Para una cena sentada, entre 7 y 10 en sala. Sale de lo que publican tres caterings: uno cada 10 a 15 invitados. En el cóctel bastan 3 o 4 pasando bandejas, y suelen ser los mismos. La barra va aparte.` },
        { q: '¿Cuánto personal de sala necesito para una boda de 200 personas?', a: `Entre ${cena(200).replace('-', ' y ')} camareros en sala para la cena sentada, más quien esté en la barra y un jefe de sala. Con doscientas personas el jefe de sala no es un lujo: alguien tiene que dar la salida a los platos.` },
        { q: '¿Qué personal necesito además de camareros para una boda?', a: 'Alguien en la barra, un jefe de sala y la gente de cocina. Si el sitio está en el campo, piensa también en quien aparca los coches y quien limpia los baños a mitad de noche.' },
        { q: '¿El catering ya incluye personal de sala?', a: 'Muchas veces sí, dentro del precio por persona, pero no siempre. Pregunta cuántos vienen, hasta qué hora y cuánto cuesta alargar. Pídelo por escrito.' },
        { q: '¿Con cuánta antelación se busca a los camareros?', a: 'Si los pone el catering, no tienes que hacer nada. Si los buscas tú, en cuanto sepas cuántos invitados sois más o menos. En los sábados de junio y septiembre están casi todos cogidos.' },
        { q: '¿Y si es un cóctel sin mesas?', a: 'Hace falta menos gente en sala: uno cada 25 a 35 invitados, según el catering que lo publica. A cambio necesitas más mesitas donde dejar las copas, y alguien que solo recoja.' },
      ]}
      sigue={<>Sigue con <A href="/blog/catering-boda-precio-por-persona">cuánto cuesta el catering por persona</A> o con <A href="/blog/contratar-barman-evento-privado">cómo contratar a un barman</A>.</>} tag="Camareros"
    >
      <Cifra n="1 cada 10-15" color={C}>invitados en una cena sentada. Es lo que publican tres caterings: <A href={MISTERNOK}>Misternok</A>, uno cada 10 o 12; <A href={MESALIA}>Mesalia</A>, uno cada 12 a 15; y <A href={ROSSINI}>Rossini</A>, uno cada 15.</Cifra>
      <P>Entre un extremo y otro hay tres camareros de diferencia en una boda de cien. Parece poco. <S>En la mesa del fondo son varios minutos mirando un plato vacío</S>.</P>
      <H2 id="tabla">Cuántos para tu boda</H2>
      <div className="overflow-x-auto mb-6">
        <table className="w-full text-left">
          <thead><tr style={{ borderBottom: '4px solid #161412' }}>{['Invitados', 'Cena sentada', 'Cóctel de pie'].map(t => <th key={t} scope="col" className="py-3 pr-4 text-base sm:text-lg font-black">{t}</th>)}</tr></thead>
          <tbody>{[60, 100, 150, 200].map(n => (
            <tr key={n} style={{ borderBottom: '1px solid #E7E2D6' }}>
              <th scope="row" className="py-4 pr-4 text-xl sm:text-3xl font-black">{n}</th>
              <td className="py-4 pr-4 text-xl sm:text-3xl font-black" style={{ color: C }}>{cena(n)}</td>
              <td className="py-4 text-xl sm:text-3xl font-black" style={{ color: C }}>{coctel(n)}</td>
            </tr>))}</tbody>
        </table>
      </div>
      <P>La cena, con uno cada 10 a 15 invitados. El cóctel, con uno cada 25 a 35, que es lo que da <A href={MISTERNOK}>Misternok</A>. Son camareros en sala: la barra, la cocina y el jefe de sala van aparte. Fuentes leídas el 31 de diciembre de 2026.</P>
      <FotoGrande foto={foto('camareros-2', 'Tres camareros esperan con las bandejas de copas en la entrada de una fiesta')} pie="Tres bandejas en la puerta. Así nadie entra con las manos vacías." />
      <H2 id="mas">Cuándo poner alguno más</H2>
      <Lista color={C} filas={[
        { que: 'La cocina está lejos', como: 'Cuenta los pasos hasta la última mesa. En una carpa en mitad del jardín, medio servicio se va en caminar.' },
        { que: 'Todos a la vez', como: <>Si quieres que los platos bajen a la mesa al mismo tiempo, el llamado guante blanco, <A href={MESALIA}>Mesalia</A> cuenta uno cada 8. Para cien invitados son 13.</> },
        { que: 'Hay escaleras', como: 'Con bandeja se sube la mitad de rápido. Y se baja peor.' },
        { que: 'Muchos niños', como: 'Cenan antes y otra cosa. Es casi un servicio aparte.' },
        { que: 'Platos con salsa', como: 'De esos se llevan dos, no tres. Pregúntale al cocinero.' },
      ]} />
      <H2 id="cuesta">Cuánto cuestan si los pagas tú</H2>
      <P>Las {STAFF.n} personas de sala que publican su precio en XPEAK piden, quitando los extremos, {STAFF.rango} la hora. Son pocas: tómalo como orientación. Con {HORAS} horas de trabajo, contando montar y recoger, sale así:</P>
      <Lista color={C} filas={[
        { que: '4 camareros', como: `${coste(4)}. Una boda de 60 en cena sentada.` },
        { que: '8 camareros', como: `${coste(8)}. Una de 100, en el medio de la tabla.` },
        { que: '12 camareros', como: `${coste(12)}. Una de 150.` },
      ]} />
      <P>Es la cuenta de horas por precio, sin viaje ni Seguridad Social. Pregunta siempre qué hay dentro. Si el catering ya los incluye, no los pagues dos veces.</P>
    </GuiaRevista>
  );
}
