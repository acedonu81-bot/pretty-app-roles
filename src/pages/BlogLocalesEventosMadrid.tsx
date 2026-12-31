import { DoorOpen, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaMismaFiesta from '@/components/blog-guia/LaMismaFiesta';
import KomvoBanner from '@/components/dashboard/views/KomvoBanner';
import ParedDeLocales from '@/components/blog-guia/ParedDeLocales';
import { foto } from '@/components/blog-guia/fotos';
import { TODOS_LOS_LOCALES_INVESTIGADOS as LOCALES } from '@/data/localesEventosMadrid';
import { BARRA_LIBRE, SALA_PRIVADA } from '@/data/preciosLocales';
import { euros } from '@/data/tarifasDj';

const path = '/blog/locales-para-eventos-madrid';
const C = '#0F766E';
const [bar] = BARRA_LIBRE;

export default function BlogLocalesEventosMadrid() {
  return (
    <GuiaRevista
      path={path} titulo="Salas y locales para eventos en Madrid: terrazas y fincas" h1="Salas y locales para eventos en Madrid"
      metaDesc={`${LOCALES.length} salas, bares, azoteas y fincas para tu fiesta en Madrid, con el enlace a cada uno. Y lo que cuesta de verdad: salas enteras desde ${SALA_PRIVADA.tramos[0][1]} €.`}
      entradilla="Antes de mirar sitios, cuenta cuántos vais. Es lo que decide si te sale mejor una sala entera, un rincón de un bar o una finca."
      publicada="2026-09-21" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Madrid', href: '/contratar-dj/madrid' }, { nombre: 'Locales para eventos' }]}
      foto={foto('locales-1', 'La pista y los balcones de Teatro Kapital, en Madrid, llenos de gente')} color={C}
      pieza={<LaMismaFiesta articulo={path} />}
      indice={[{ id: 'pieza', label: 'La misma fiesta, en tres sitios' }, { id: 'locales', label: `Los ${LOCALES.length} locales` }, { id: 'cuesta', label: 'Lo que cuesta una sala entera' }, { id: 'visita', label: 'Qué mirar cuando vayas' }]}
      pregunta="¿Buscas sitio o lo tienes?"
      caminos={[
        { id: 'busco', titulo: 'Busco sitio', Icon: PartyPopper, color: C, indice: [{ id: 'mensaje', label: 'El mensaje que sí contestan' }], contenido: <>
          <H2 id="mensaje">El mensaje que sí contestan</H2>
          <P>«Hola, ¿precio?» se queda sin leer un viernes por la tarde. Este no. Cámbiale los datos y mándalo a tres sitios a la vez:</P>
          <blockquote className="text-xl sm:text-2xl font-bold leading-snug my-6 pl-5" style={{ borderLeft: `6px solid ${C}` }}>Hola. Somos 25, para un cumpleaños, el sábado 13 de marzo de nueve a dos. Queremos llevar tarta y poner nuestra música. ¿Tenéis sitio, cuánto sería y qué incluye?</blockquote>
          <P>Si en dos días no contestan, llama. Muchos de estos locales los llevan dos personas que esa noche están detrás de la barra.</P>
          <Invitacion color={C} titulo="Ya tienes sitio. Falta quien lo anime" texto="DJ, camareros, foto o un mago: míralos juntos y escríbeles." boton="Ver profesionales" href="/descubrir" />
        </> },
        { id: 'tengo', titulo: 'Tengo un local', Icon: DoorOpen, color: '#9A3412', indice: [{ id: 'salir', label: 'Que te llamen a ti' }], contenido: <>
          <H2 id="salir">Que te llamen a ti</H2>
          <P>Hemos abierto las webs de todos estos locales para hacer esta guía. Casi ninguna dice cuánta gente cabe ni desde cuánto cuesta. Quien busca sitio para su cumpleaños cierra la pestaña y prueba en el siguiente.</P>
          <Lista color="#9A3412" filas={[
            { que: 'Cuántos caben', como: 'De pie y sentados. Son dos números distintos y te van a preguntar por los dos.' },
            { que: 'Desde cuánto', como: 'Un «desde» vale. Te quita los mensajes de quien no llega y te trae a quien sí.' },
            { que: 'Qué pueden llevar', como: 'Tarta, comida, su DJ. Son las tres preguntas de siempre.' },
          ]} />
          <P>Lo tienes más despacio en <A href="/blog/como-llenar-local-con-eventos-privados">cómo llenar tu local con eventos privados</A>.</P>
          <Invitacion color="#9A3412" titulo="Pon tu local donde lo buscan" boton="Crear el perfil del local" href="/auth?mode=register&role=local_eventos" />
        </> },
      ]}
      faqs={[
        { q: '¿Cómo elegir el local adecuado para una fiesta privada en Madrid?', a: 'Empieza por cuántos sois y por si queréis estar solos. Hasta quince o veinte, un rincón en un bar suele bastar. Si queréis poner vuestra música y no compartir, una sala entera. Y si os vais a quedar a dormir, una finca.' },
        { q: '¿Cuánto cuesta alquilar un local para una fiesta en Madrid?', a: `Una empresa con salas privadas en Leganés publica desde ${SALA_PRIVADA.tramos[0][1]} € para grupos de hasta 20 personas y desde ${SALA_PRIVADA.tramos[3][1]} € para 40. En algunos bares del centro no se paga por el sitio: se paga la barra libre, desde ${bar.precio} € por persona las dos horas. Precios leídos el 31 de diciembre de 2026.` },
        { q: '¿Los locales de esta guía cobran comisión por reservar a través de XPEAK?', a: 'No. Hablas con cada local por su web, su teléfono o su Instagram. XPEAK no lleva la reserva del sitio ni cobra por salir en esta lista.' },
        { q: '¿Con cuánta antelación hay que reservar un local para una fiesta o despedida?', a: 'Para un sábado, cuanto antes: solo hay uno por semana. Para fincas en primavera y verano, y para diciembre, con meses. Un jueves o un domingo es mucho más fácil, y a veces más barato.' },
        { q: '¿Además del local, quién más hace falta para organizar el evento?', a: 'Depende de lo que ponga el sitio. En una sala vacía necesitas música, bebida y alguien que recoja. En un bar casi todo está puesto. Pregunta qué incluye antes de contratar nada más.' },
      ]}
      sigue={<>Sigue con <A href="/blog/software-para-organizar-eventos">cómo organizarlo sin perder mensajes</A> o con <A href="/contratar-dj/madrid">DJs para fiestas en Madrid</A>.</>} tag="Organizadores"
    >
      <Cifra n={`Desde ${SALA_PRIVADA.tramos[0][1]} €`} color={C}>por una sala entera para hasta {SALA_PRIVADA.tramos[0][0]} personas. Lo publica <A href={SALA_PRIVADA.url}>una empresa de salas privadas</A> de Leganés.</Cifra>
      <P>En un bar del centro puede salirte por mucho menos, porque no alquilas nada: <S>te guardan un rincón y pagas lo que bebéis</S>. No es mejor ni peor. Es otra fiesta.</P>
      <H2 id="locales">Los {LOCALES.length} locales</H2>
      <P>Hemos abierto sus webs el 31 de diciembre de 2026. Hemos quitado cuatro que salían antes: uno cerró, otro ya no admite fiestas, otro es ahora una oficina y del último no queda ni la página. Marca los que te gusten y mándalos al grupo.</P>
      <ParedDeLocales articulo={path} color={C} />
      <FotoGrande foto={foto('locales-2', 'El escenario del Café Central con la batería y las congas preparadas', '50% 60%')} pie="El Café Central en su sede de siempre, la plaza del Ángel. Ahora está en el Ateneo." />
      <H2 id="cuesta">Lo que cuesta una sala entera</H2>
      <P>Son los precios de salida de <A href={SALA_PRIVADA.url}>Privados Madrid</A>. Es una sola empresa y está en el sur, pero es de las pocas que lo ponen a la vista. Fíjate en la última columna: cuantos más sois, menos toca.</P>
      <div className="overflow-x-auto mb-6">
        <table className="w-full text-left">
          <thead><tr style={{ borderBottom: '4px solid #161412' }}>{['Hasta', 'Desde', 'Por cabeza'].map(t => <th key={t} scope="col" className="py-3 pr-4 text-base sm:text-lg font-black">{t}</th>)}</tr></thead>
          <tbody>{SALA_PRIVADA.tramos.map(([n, p]) => (
            <tr key={n} style={{ borderBottom: '1px solid #E7E2D6' }}>
              <th scope="row" className="py-3 pr-4 text-lg sm:text-2xl font-black whitespace-nowrap">{n} personas</th>
              <td className="py-3 pr-4 text-lg sm:text-2xl font-black whitespace-nowrap" style={{ color: C }}>{euros(p)} €</td>
              <td className="py-3 text-lg sm:text-2xl whitespace-nowrap">{String(Math.round((p / n) * 10) / 10).replace('.', ',')} €</td>
            </tr>))}</tbody>
        </table>
      </div>
      <H2 id="visita">Qué mirar cuando vayas</H2>
      <P>Ve de noche, si puede ser el mismo día de la semana que tu fiesta. Un local a las doce de la mañana siempre parece bonito.</P>
      <Lista color={C} filas={[
        { que: 'La hora de cierre', como: 'La de la música y la de la puerta. Muchas azoteas bajan el volumen bastante antes de cerrar.' },
        { que: 'Tu música', como: 'Pregunta si dejan entrar a tu DJ, si hay altavoces y si tienen límite de sonido.' },
        { que: 'Los baños', como: 'Cuántos y dónde. Con sesenta personas y uno solo, la fiesta se hace en la cola.' },
        { que: 'La vuelta', como: 'Metro, taxi o autobús nocturno. En una finca, un autobús contratado sale mejor que diez coches.' },
        { que: 'Qué pasa si no vais', como: 'La señal, hasta cuándo se devuelve y cuántos tenéis que ser como mínimo. Por escrito.' },
      ]} />
      <KomvoBanner origen="blog" />
    </GuiaRevista>
  );
}
