import { Heart, Music } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ParaQueMomento from '@/components/blog-guia/ParaQueMomento';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { rangoHoras } from '@/data/tarifasDj';
import { CUARTETO, EN_VIVO, rangoDiscoMovil } from '@/data/preciosDjFuentes';

const path = '/blog/musica-para-bodas-guia';
const C = '#4C1D5F';

export default function BlogMusicaBoda() {
  return (
    <GuiaRevista
      path={path} titulo="Música para bodas 2027: DJ, grupo o lista, con precios" h1="Música para bodas: qué poner en cada rato y cuánto cuesta"
      metaDesc="DJ, grupo, cuarteto o tu propia lista: cuánto cuesta cada uno en 2027, para qué rato de la boda sirve y qué dejar hablado antes de contratar."
      entradilla="Hay canciones buenas en el sitio equivocado. Escucha cuatro y dinos dónde van."
      publicada="2026-05-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Bodas"
      migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Música' }]}
      foto={foto('musbod-1', 'Una pareja de recién casados baila con un foco azul detrás', '50% 45%')} color={C}
      pieza={<ParaQueMomento articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Para qué momento es?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'ratos', label: 'Los cuatro ratos' }, { id: 'lista', label: 'Con vuestra lista' }, { id: 'mezcla', label: 'Juntar dos cosas' }, { id: 'hablado', label: 'Qué dejar hablado' }]}
      pregunta="¿Os casáis o tocáis?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'orden', label: 'En qué orden contratar' }], contenido: <>
          <H2 id="orden">En qué orden contratar</H2>
      <Lista color={C} filas={[
        { que: 'Primero, el baile', como: 'Es el rato más largo y el DJ es quien antes se queda sin sábados.' },
        { que: 'Después, la ceremonia', como: 'Preguntad en la iglesia o en el ayuntamiento qué dejan tocar. Hay normas.' },
        { que: 'El cóctel, si queda dinero', como: 'Con una lista bajita también funciona. Con un trío, se recuerda.' },
        { que: 'La cena, lo último', como: 'Se la dejáis al DJ. Ya está allí.' },
      ]} />
          <Invitacion color={C} titulo="Contad cómo es vuestra boda" texto="Os contestan DJs y músicos que tengan el día libre, con su precio." boton="Pedir precio" href="/pedir" />
        </> },
        { id: 'toco', titulo: 'Somos músicos', Icon: Music, color: '#14532D', indice: [{ id: 'rato', label: 'Vended un rato, no un repertorio' }], contenido: <>
          <H2 id="rato">Vended un rato, no un repertorio</H2>
          <P>Una pareja no sabe si quiere bossa. Sabe que durante el cóctel no quiere silencio. Escribid para qué rato sois buenos y cuánto dura, y os entenderán a la primera.</P>
          <P>Haceos amigos de los DJs de vuestra zona. El paso del trío al baile es donde más se cae una boda, y quien lo tiene ensayado se lleva las dos.</P>
          <Invitacion color={"#14532D"} titulo="Que os encuentren las parejas" texto="Vuestro vídeo, vuestra zona y vuestro precio." boton="Crear nuestro perfil" href="/auth?mode=register&role=grupo-musical" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta la música de una boda?', a: `Un DJ solo, 6 horas, ${rangoHoras(6)}. Con altavoces y luces, ${rangoDiscoMovil(6)}. Un músico en directo cuesta ${EN_VIVO.solista}, un trío ${EN_VIVO.trio} y una banda ${EN_VIVO.banda}.` },
        { q: '¿DJ o grupo en directo?', a: 'Para bailar cuatro horas, DJ. Un grupo llena una hora y media como nadie, pero descansa y no se sabe todas las canciones. Si podéis, el grupo primero y el DJ después.' },
        { q: '¿Se puede hacer con una lista propia?', a: 'En una boda pequeña, sí. Hacen falta altavoces de verdad, la música descargada y alguien que mire la pista. Ese alguien se pasa la boda trabajando.' },
        { q: '¿Qué música se pone en la ceremonia?', a: 'Tres piezas: entrada, anillos y salida. En la iglesia, preguntad antes al párroco. En la civil, lo que queráis.' },
        { q: '¿Con cuánto tiempo se contrata?', a: 'DJ y grupo, entre ocho y doce meses para un sábado de mayo a octubre. En invierno o en viernes, con tres o cuatro meses suele haber.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-en-vivo-para-bodas">qué músicos poner en cada rato</A> o con <A href="/blog/dj-boda-civil-precio-canciones">las canciones de una boda civil</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta cada opción</H2>
      <PreciosDj grande filas={[
        { que: 'Solo el DJ, 6 horas', precio: rangoHoras(6) },
        { que: 'El DJ con altavoces y luces, 6 horas', precio: rangoDiscoMovil(6) },
        { que: 'Un músico solo', precio: EN_VIVO.solista },
        { que: 'Un trío', precio: EN_VIVO.trio },
        { que: 'Una banda', precio: EN_VIVO.banda },
      ]} fuentes={['xpeak', 'disco', 'vivo']}>
        <P>Un cuarteto de cuerda como <A href={CUARTETO.url}>Deamare</A>, en Madrid, cobra desde {CUARTETO.ceremonia} por la ceremonia y desde {CUARTETO.conCoctel} con cóctel. <S>Alargar sale barato: el viaje ya está hecho.</S></P>
      </PreciosDj>
      <H2 id="ratos">Los cuatro ratos</H2>
      <Lista color={C} filas={[
        { que: 'Ceremonia, media hora', como: 'Se escucha en silencio. Un cuarteto, una guitarra o una voz. Poca cosa y bien tocada.' },
        { que: 'Cóctel, hora y media', como: 'Nadie escucha y todos notan si falta. Música con ritmo que deje hablar.' },
        { que: 'Cena, dos horas', como: 'Lo justo para tapar los cubiertos. Si hay que levantar la voz, está alta.' },
        { que: 'Baile, de tres a cinco horas', como: 'Aquí manda quien mira la pista. Las dos primeras canciones deciden si la gente se sienta.' },
      ]} />
      <FotoGrande foto={foto('musbod-2', 'Una novia abraza a un invitado que brinda con la copa en alto', '50% 35%')} pie="A las dos de la mañana nadie se acuerda de qué sonaba en el cóctel. De que sonaba, sí." />
      <H2 id="lista">Con vuestra lista</H2>
      <P>Con treinta invitados en casa funciona. Con ciento veinte en una finca se queda corta: alguien pide una canción, otro toca el móvil, entra un anuncio y la pista se vacía.</P>
      <P>Si vais así, descargad la música, poned el móvil en modo avión y haced dos listas separadas, cena y baile. Y que lo lleve una persona, no quien pase por allí.</P>
      <H2 id="mezcla">Juntar dos cosas</H2>
      <Lista color={C} filas={[
        { que: 'Cuarteto y DJ', como: 'Cuerda en la ceremonia y en el cóctel, DJ desde la cena. La más pedida y la que menos falla.' },
        { que: 'Saxo y DJ', como: 'El saxo entra a ratos sobre lo que pone el DJ. Media hora repartida basta.' },
        { que: 'Grupo y DJ', como: 'El grupo abre el baile una hora y el DJ sigue. Que compartan altavoces y os ahorráis un montaje.' },
        { que: 'Coro y DJ', como: 'Para iglesia. Preguntad si el coro canta también a la salida.' },
      ]} />
      <H2 id="hablado">Qué dejar hablado</H2>
      <Lista color={C} filas={[
        { que: 'La hora de acabar', como: 'Y cuánto cuesta una hora más, por escrito. A las tres de la mañana nadie negocia bien.' },
        { que: 'Cinco canciones que sí y cinco que no', como: 'Con eso basta. Una lista de cien no deja trabajar.' },
        { que: 'Quién da la señal', como: 'Para entrar, para la tarta y para el primer baile. Una persona y un gesto.' },
        { que: 'Dónde se enchufa', como: 'Ceremonia y baile casi nunca están en el mismo sitio. Son dos equipos o un traslado.' },
      ]} />
    </GuiaRevista>
  );
}
