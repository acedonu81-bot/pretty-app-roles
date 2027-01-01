import { Heart, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuelgaLasLuces from '@/components/blog-guia/CuelgaLasLuces';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { BODA_TOTAL, rangoDiscoMovil, STAFF } from '@/data/preciosDjFuentes';
import { MENU_BODA } from '@/data/menusBoda';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/boda-low-cost-checklist-completo';
const C = '#1E3A5F';

export default function BlogBodaLowCost() {
  return (
    <GuiaRevista
      path={path} titulo="Boda low cost 2027: lista completa y dónde se ahorra de verdad" h1="Boda low cost: dónde se ahorra de verdad y dónde no"
      metaDesc="Lista completa para una boda barata en 2027: qué contratar, cuánto cuesta cada cosa con su fuente, qué recortar sin que se note y qué no tocar."
      entradilla="Nadie recuerda el camino de mesa. Todos recuerdan si hacía frío, si había cola y si se bailó."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Bodas"
      migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Boda low cost' }]}
      foto={foto('lowco-1', 'Mesa de madera al aire libre con flores y velas para una boda', '50% 55%')} color={C}
      pieza={<CuelgaLasLuces articulo={path} />}
      indice={[{ id: 'pieza', label: 'Enciende la cena' }, { id: 'precio', label: 'Cuánto cuesta cada cosa' }, { id: 'gente', label: 'Menos gente' }, { id: 'dia', label: 'Otro día' }, { id: 'recorta', label: 'Qué recortar' }, { id: 'no', label: 'Qué no tocar' }, { id: 'lista', label: 'La lista' }]}
      pregunta="¿Os casáis o trabajas en bodas?"
      caminos={[
        { id: 'caso', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pedir', label: 'Pide precio bien' }], contenido: <>
          <H2 id="pedir">Pide precio bien</H2>
      <Lista color={C} filas={[
        { que: 'El mismo mensaje a tres', como: 'Día, sitio, cuántos sois y qué necesitáis. Así podéis comparar.' },
        { que: 'Decid lo que tenéis', como: 'Sin rodeos. Un profesional prefiere ajustar el trabajo a adivinar.' },
        { que: 'Preguntad qué quitaría él', como: 'Una hora menos, un solo altavoz, sin álbum. Sabe mejor que nadie lo que sobra.' },
        { que: 'Un viernes o noviembre', como: 'Preguntad si cambia el precio. Muchas veces, sí.' },
      ]} />
          <Invitacion color={C} titulo="Contadlo una vez" texto="Os contestan los que están libres, con su precio." boton="Pedir precios" href="/pedir" />
        </> },
        { id: 'trabajo', titulo: 'Trabajo en bodas', Icon: Sparkles, color: '#7C2D12', indice: [{ id: 'pequenas', label: 'Las bodas pequeñas también son bodas' }], contenido: <>
          <H2 id="pequenas">Las bodas pequeñas también son bodas</H2>
          <P>Una pareja con poco dinero suele tener un viernes, treinta invitados y pocas manías. Un precio para tres horas, claro y a la vista, te llena huecos que hoy están vacíos.</P>
          <P>No bajes el precio de lo mismo: ofrece menos cosas. Menos horas, menos equipo, el mismo cuidado. Así nadie siente que pierde.</P>
          <Invitacion color={"#7C2D12"} titulo="Enseña tu precio para bodas pequeñas" texto="Qué haces, dónde y desde cuánto." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una boda barata en España?', a: `No hay una cifra oficial. La boda media sale por ${BODA_TOTAL.media} con unos ${BODA_TOTAL.invitados} invitados, según una encuesta de Raisin. Con la mitad de gente, un viernes y menú sin barra libre, baja mucho, porque casi todo se paga por persona.` },
        { q: '¿En qué se ahorra más?', a: 'En invitados. Cada persona es un cubierto, una silla, una copa y un trozo de tarta. Después, en el día: un viernes o un mes de invierno suelen salir mejor.' },
        { q: '¿Qué no conviene recortar?', a: 'La comida, la música y las fotos. De la comida se habla al día siguiente, la música decide a qué hora se van y las fotos son lo único que queda.' },
        { q: '¿Puedo poner la música yo con una lista?', a: 'En un cóctel, sí. En el baile se nota: nadie mira si la pista se vacía y alguien acaba toda la noche al lado del ordenador. Si el sitio tiene altavoces, un DJ solo sale bastante mejor de precio que con equipo.' },
        { q: '¿Es mala idea que los amigos ayuden?', a: 'Es muy buena, si es antes. Montar luces, hacer carteles, traer flores. El mismo día no: quien trabaja no está en la boda.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cuesta-una-boda-en-espana">cuánto cuesta una boda en España</A> o haz tus cuentas con <A href="/presupuesto-boda">la calculadora</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta cada cosa</H2>
      <PreciosDj grande filas={[
        { que: 'Cubierto sin barra libre', precio: MENU_BODA.sinBarra },
        { que: 'Cubierto con barra', precio: MENU_BODA.conBarra },
        { que: 'DJ solo, 4 horas', precio: rangoHoras(4) },
        { que: 'DJ con altavoces y luces, 4 horas', precio: rangoDiscoMovil(4) },
        { que: 'Camarero, la hora', precio: STAFF.rango },
      ]} fuentes={['menusBoda', 'xpeak', 'disco', 'staff']}>
        <P>Multiplica el cubierto por los invitados antes de mirar nada más. <S>Esa cifra decide el resto de la boda.</S></P>
      </PreciosDj>
      <H2 id="gente">Menos gente</H2>
      <P>Es el único recorte que baja todo a la vez. Haced la lista y quitad a quien no habéis llamado en dos años. Después, a los que invitáis porque os invitaron.</P>
      <P>Si os cuesta, separad: comida con cuarenta y fiesta con todos a partir de las diez. Una barra, algo de picar y el DJ. A nadie le parece mal venir solo a lo divertido.</P>
      <H2 id="dia">Otro día</H2>
      <Lista color={C} filas={[
        { que: 'Viernes', como: 'La gente sale del trabajo y va directa. Empezad a las siete y nadie lo nota.' },
        { que: 'Domingo a mediodía', como: 'Comida larga y baile hasta las nueve. Con niños funciona mejor que una noche.' },
        { que: 'De noviembre a marzo', como: 'Salón cerrado, velas y sitio en todas partes. Menos en Navidad.' },
        { que: 'Con poco tiempo', como: 'A un mes vista, un sábado libre ya es un hueco que alguien quiere llenar. Preguntad.' },
      ]} />
      <FotoGrande foto={foto('lowco-2', 'Mesa larga en un jardín, con ramas encima y bombillas colgadas', '50% 50%')} pie="Bombillas, ramas y sillas iguales. Lo caro de esta foto es el árbol." />
      <H2 id="recorta">Qué recortar sin que se note</H2>
      <Lista color={C} filas={[
        { que: 'Las invitaciones en papel', como: 'Una digital con mapa se pierde menos. Imprimid seis para los abuelos.' },
        { que: 'El detalle para invitados', como: 'La mitad se queda en la mesa. Mejor media hora más de música.' },
        { que: 'Las flores de fuera de temporada', como: 'Decid a la florista cuánto tenéis y que elija ella. Siempre acierta.' },
        { que: 'El coche', como: 'Son diez minutos. Alguien de la familia tiene uno bonito o muy viejo.' },
        { que: 'La mesa dulce', como: 'Con tarta y café basta. A esa hora ya se está bailando.' },
      ]} />
      <H2 id="no">Qué no tocar</H2>
      <Lista color={C} filas={[
        { que: 'La comida', como: 'Menos platos, pero que haya para repetir.' },
        { que: 'La luz', como: 'Por eso la pieza de arriba. Un jardín sin luz vacía la mesa a las once.' },
        { que: 'La música', como: 'Alguien que mire a la gente. La lista del móvil no sabe que se ha vaciado la pista.' },
        { que: 'El autobús', como: 'Si el sitio está lejos, es lo primero que se paga. Y lo que permite brindar.' },
      ]} />
      <H2 id="lista">La lista</H2>
      <P>En este orden, porque cada cosa depende de la anterior.</P>
      <Lista color={C} filas={[
        { que: '1. Cuántos sois', como: 'Número cerrado, no «unos ochenta».' },
        { que: '2. Día y sitio', como: 'Dos fechas posibles y tres sitios visitados.' },
        { que: '3. Comida', como: 'Precio por persona con impuestos y bebida incluida.' },
        { que: '4. Música y fotos', como: 'Lo que antes se agota en sábado.' },
        { que: '5. Papeles', como: 'Si es por lo civil, el expediente tarda. Empezad pronto.' },
        { que: '6. Ropa', como: 'Contad los arreglos en el precio.' },
        { que: '7. Luces, flores y carteles', como: 'Aquí entran los amigos y una tarde de sábado.' },
        { que: '8. Un sobre para imprevistos', como: 'Algo saldrá. Mejor tenerlo apartado.' },
      ]} />
    </GuiaRevista>
  );
}
