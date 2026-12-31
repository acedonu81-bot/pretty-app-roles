import { CalendarHeart, Hourglass } from 'lucide-react';
import GuiaRevista, { A, Cifra, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LlegasATiempo from '@/components/blog-guia/LlegasATiempo';
import { foto } from '@/components/blog-guia/fotos';
import { BODA_TOTAL } from '@/data/preciosDjFuentes';

const path = '/blog/antelacion-reservar-proveedores-boda';
const C = '#5B21B6';

export default function BlogAntelacionReservasBoda() {
  return (
    <GuiaRevista
      path={path} titulo="¿Con cuánta antelación reservar DJ, fotógrafo y catering para tu boda? 2027" h1="¿Con cuánta antelación reservar DJ, fotógrafo y catering para tu boda?"
      metaDesc="Cuándo contratar la finca, el catering, el fotógrafo, el DJ y los camareros de una boda: plazos por proveedor, qué cierra primero y qué hacer si vas tarde."
      entradilla="No todos se agotan igual. Hay quien solo puede estar en una boda por sábado, y quien puede mandar a otro equipo. Llama primero a los primeros."
      publicada="2026-06-10" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Bodas', href: '/blog/cuanto-cuesta-una-boda-en-espana' }, { nombre: 'Cuándo reservar' }]}
      foto={foto('antelacion-1', 'Una novia de espaldas al fondo del jardín sostiene un ramo de flores granates y blancas', '50% 65%')} color={C}
      pieza={<LlegasATiempo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Llama, a ver qué dicen' }, { id: 'plazos', label: 'Los plazos, uno a uno' }, { id: 'primero', label: 'Quién se agota antes' }]}
      pregunta="¿Tenéis fecha o vais con prisa?"
      caminos={[
        { id: 'tiempo', titulo: 'Falta un año o más', Icon: CalendarHeart, color: C, indice: [{ id: 'orden', label: 'En qué orden llamar' }], contenido: <>
          <H2 id="orden">En qué orden llamar</H2>
          <P>El sitio pone la fecha. Hasta que no esté, lo demás son conversaciones. Pero ve preguntando: si te enamoras de un fotógrafo y te dice que en junio solo le queda un viernes, a lo mejor os casáis en viernes.</P>
          <Lista color={C} filas={[
            { que: 'Uno', como: 'La finca, con dos fechas que os valgan. Con una sola estás en sus manos.' },
            { que: 'Dos', como: 'Catering, si la finca no trae el suyo. Pregúntalo en la primera visita.' },
            { que: 'Tres', como: 'Fotógrafo y música, el mismo mes. Son una persona, no una empresa.' },
            { que: 'Y ya', como: 'Lo demás puede esperar al otoño. De verdad.' },
          ]} />
          <Invitacion color={C} titulo="Pregunta ya por vuestro sábado" texto="Di la fecha y el sitio. Te escriben los DJs que lo tienen libre." boton="Ver DJs para bodas" href="/boda/contratar-dj" />
        </> },
        { id: 'prisa', titulo: 'Vamos con prisa', Icon: Hourglass, color: '#B45309', indice: [{ id: 'tarde', label: 'Con tres meses también se casa la gente' }], contenido: <>
          <H2 id="tarde">Con tres meses también se casa la gente</H2>
          <P>Moved el día. Un viernes, un domingo o noviembre cambian la conversación entera, y los que ayer estaban ocupados te contestan en una hora.</P>
          <P>Escribe a varios a la vez, con el mismo mensaje: fecha, sitio, cuántos sois y qué horas. Al que contesta primero y con preguntas, hazle caso. Y pregunta por las cancelaciones, que las hay todos los meses.</P>
          <P>Lo que no hagas es firmar con el único que queda sin haber visto una boda suya entera. A veces queda libre por algo.</P>
          <Invitacion color="#B45309" titulo="Escribe una vez y que te contesten varios" texto="Eliges qué necesitas, pones la fecha y le llega a los de la zona." boton="Pedir presupuesto" href="/pedir" />
        </> },
      ]}
      faqs={[
        { q: '¿Con cuánta antelación hay que reservar el DJ para una boda?', a: 'Para un sábado de mayo a octubre, entre 6 y 12 meses. En invierno o entre semana, con dos o tres suele haber donde elegir. Si vas con prisa, en XPEAK avisamos al momento a los profesionales de tu zona.' },
        { q: '¿Cuándo hay que reservar la finca y el catering?', a: 'Son lo primero: entre 12 y 18 meses antes si es un sábado de temporada. La finca marca la fecha, y muchas ya traen su catering.' },
        { q: '¿Cuándo se reserva el fotógrafo?', a: 'A la vez que la música, entre 9 y 12 meses antes. Es una sola persona y solo hace una boda al día.' },
        { q: '¿Qué pasa si reservo tarde?', a: 'Que eliges entre menos. Cambiar el sábado por un viernes o un domingo es lo que más ayuda. Escribe a varios a la vez y pregunta si tienen alguna cancelación.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta una boda</A> o con <A href="/blog/tendencias-bodas">las tendencias de bodas de 2027</A>.</>} tag="DJ"
    >
      <P>La regla es sencilla: <S>cuanto más se parece a una persona sola, antes se agota</S>. Un catering puede montar dos bodas el mismo día. Tu fotógrafo, no.</P>
      <H2 id="plazos">Los plazos, uno a uno</H2>
      <P>Son orientativos y para un sábado de mayo a octubre. En febrero, divídelos por dos.</P>
      <Lista color={C} filas={[
        { que: 'Finca', como: 'De 12 a 18 meses. Las que salen en todas las cuentas de Instagram, más.' },
        { que: 'Catering', como: 'De 10 a 14 meses, si no viene con la finca.' },
        { que: 'Fotógrafo', como: 'De 9 a 12 meses. Si lo quieres a él y no a otro de su equipo, dilo y que conste.' },
        { que: 'Vídeo', como: 'Igual que las fotos, y mejor que se conozcan. Van a estar todo el día en medio el uno del otro.' },
        { que: 'DJ o grupo', como: 'De 6 a 12 meses.' },
        { que: 'Disco móvil', como: 'De 4 a 8 meses. Pregunta si la finca deja meter su equipo.' },
        { que: 'Maquillaje', como: 'De 3 a 5 meses, con la prueba un mes antes.' },
        { que: 'Camareros de refuerzo', como: 'Con un mes. Cuando sepas cuántos sois.' },
      ]} />
      <H2 id="primero">Quién se agota antes</H2>
      <Cifra n={BODA_TOTAL.media} color={C}>cuesta de media una boda en España, según <A href={BODA_TOTAL.url}>una encuesta de Raisin contada por Euronews</A>. Casi todo se decide en las tres primeras llamadas.</Cifra>
      <P>Hay unos veintiséis sábados entre mayo y octubre. Un fotógrafo que trabaje solo tiene veintiséis bodas para vender, ni una más. Haz la cuenta de cuántas parejas hay en tu provincia y entenderás las prisas.</P>
      <P>Y una cosa que casi nadie hace: apunta cuándo caduca cada presupuesto. Quince días es lo normal, y luego la fecha es de quien la pague.</P>
    </GuiaRevista>
  );
}
