import { Heart, Music } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import RepartoDeMusicos from '@/components/blog-guia/RepartoDeMusicos';
import { foto } from '@/components/blog-guia/fotos';
import { CUARTETO, EN_VIVO } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/musica-en-vivo-para-bodas';
const C = '#7C2D12';

export default function BlogMusicaEnVivoBodas() {
  return (
    <GuiaRevista
      path={path} titulo="Música en vivo para bodas: precios 2027" h1="Música en vivo para bodas: qué poner en cada rato y cuánto cuesta en 2027"
      metaDesc={`Un solista para una boda cuesta ${EN_VIVO.solista} y una banda, ${EN_VIVO.banda}. Reparte a los músicos entre ceremonia, cóctel y baile y mira lo que suma.`}
      entradilla="No hace falta un grupo ocho horas. Hace falta el músico justo en el rato justo. Prueba a repartirlos y mira la cuenta."
      publicada="2026-05-16" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Música en vivo' }]}
      foto={foto('vivo-1', 'Un trío de piano, contrabajo y batería toca en un escenario al aire libre', '55% 45%')} color={C}
      pieza={<RepartoDeMusicos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Reparte a los músicos' }, { id: 'precio', label: 'Cuánto cuesta cada formato' }, { id: 'uno', label: 'Si solo puedes pagar un rato' }, { id: 'finca', label: 'Lo que hay que mirar en la finca' }]}
      pregunta="¿Te casas o tocas?"
      caminos={[
        { id: 'boda', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'mensaje', label: 'El mensaje que tienes que mandar' }], contenido: <>
          <H2 id="mensaje">El mensaje que tienes que mandar</H2>
          <P>«Hola, ¿tocáis en bodas?» no sirve para nada. Copia este, cambia lo tuyo y mándaselo a tres.</P>
          <blockquote className="text-xl sm:text-2xl font-bold leading-snug pl-5 my-8" style={{ borderLeft: `6px solid ${C}` }}>Nos casamos el 12 de junio en una finca de Toledo, con 110 invitados. Queremos música en el cóctel, de siete y media a nueve, en un jardín con enchufe a diez metros. ¿Cuánto costaría, con el viaje y el altavoz incluidos? ¿Nos mandáis un vídeo tocando en una boda?</blockquote>
          <P>Con eso te contestan con un precio cerrado. Y si alguien te responde sin preguntarte nada, ya sabes algo de él.</P>
          <Invitacion color={C} titulo="Busca quién toque en tu boda" texto="Grupos y solistas, con su ciudad y sus vídeos." boton="Ver grupos y músicos" href="/directorio/grupo-musical" />
        </> },
        { id: 'musico', titulo: 'Toco en bodas', Icon: Music, color: '#1E3A8A', indice: [{ id: 'cobrar', label: 'Vende ratos, no horas' }], contenido: <>
          <H2 id="cobrar">Vende ratos, no horas</H2>
          <P>Los novios no saben si necesitan dos horas o tres. Saben que quieren música «cuando salgamos de la iglesia». Ponles tres precios: ceremonia, cóctel y los dos juntos. El tercero es el que se vende.</P>
          <P>Un cuarteto de Madrid lo hace así <A href={CUARTETO.url}>en su web</A>: {CUARTETO.ceremonia} la ceremonia y {CUARTETO.conCoctel} con el cóctel. Quien lo lee entiende en dos segundos que quedarse sale a cuenta.</P>
          <P>Si estás empezando, <A href="/blog/como-conseguir-bolos-grupo-musical">aquí contamos cómo salen los primeros bolos</A>.</P>
          <Invitacion color="#1E3A8A" titulo="Que te encuentren los que se casan" boton="Crear mi perfil" href="/auth?mode=register&role=grupo-musical" />
        </> },
      ]}
      faqs={[
        { q: '¿Merece la pena contratar música en vivo para una boda?', a: 'Sí, si la pones donde se nota. En la ceremonia y en el cóctel la gente está quieta y escucha. Durante la cena casi nadie atiende, así que ahí te la puedes ahorrar.' },
        { q: '¿Se puede combinar música en vivo con DJ?', a: 'Es lo que más se hace. Los músicos tocan en la ceremonia o en el cóctel y el DJ se queda con el baile. Acordad quién trae el altavoz, porque a veces vale el mismo para los dos.' },
        { q: '¿Qué formato de música en vivo es más económico para una boda?', a: `El solista: ${EN_VIVO.solista}, según la guía de Musiqua. Le sigue el dúo, ${EN_VIVO.duo}. Para una ceremonia corta o un cóctel pequeño bastan.` },
        { q: '¿Con cuánta antelación hay que contratar músicos para una boda?', a: 'En cuanto tengáis día y sitio. Un grupo solo puede estar en una boda a la vez, y los sábados de junio y septiembre son los mismos para todo el mundo. En invierno o entre semana hay más margen.' },
        { q: '¿Los músicos llevan su propio equipo de sonido?', a: 'Los solistas y los dúos suelen traer un altavoz pequeño. Una banda con batería puede necesitar equipo grande y un técnico. Pregunta qué traen, qué falta y quién lo paga, y que quede escrito.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuarteto-cuerda-boda-precio">cuánto cuesta un cuarteto de cuerda</A>, con <A href="/blog/saxofonista-para-bodas-precio">un saxofonista</A> o con <A href="/blog/cantante-para-bodas-precio">un cantante</A>.</>} tag="Bodas"
    >
      <Cifra n={EN_VIVO.solista} color={C}>es lo que cuesta un solista, el formato más barato, según <A href={EN_VIVO.url}>la guía de Musiqua</A> de septiembre de 2026.</Cifra>
      <P>La mayoría empieza al revés. Busca «grupo para boda», ve lo que vale una banda entera y lo deja. Pero nadie te obliga a tener música en directo toda la noche. <S>Con uno solo, bien colocado, ya la has tenido</S>.</P>
      <H2 id="precio">Cuánto cuesta cada formato</H2>
      <Lista color={C} filas={[
        { que: 'Uno', como: <>{EN_VIVO.solista}. Guitarra, piano, violín o voz con bases. Para la ceremonia o un cóctel pequeño.</> },
        { que: 'Dos', como: <>{EN_VIVO.duo}. Voz y guitarra, o saxo y piano. Llena más y sigue cabiendo en una esquina.</> },
        { que: 'Tres o cuatro', como: <>{EN_VIVO.trio}. Jazz, swing, flamenco. El cóctel es suyo.</> },
        { que: 'Banda', como: <>{EN_VIVO.banda}. Cinco o más, con batería. Para bailar.</> },
        { que: 'DJ, seis horas', como: <>{rangoHoras(6)}. Lo ponemos para comparar: es la tarifa que publican los DJs en XPEAK.</> },
      ]} />
      <P>Los cuatro primeros son de la misma <A href={EN_VIVO.url}>guía de Musiqua</A>. Aquí teníamos también una tabla de precios por ciudad. La hemos quitado porque no pudimos encontrar de dónde salía.</P>
      <FotoGrande foto={foto('vivo-2', 'Mesas blancas de boda bajo una carpa transparente, en un jardín', '50% 55%')} pie="Una carpa en el césped. Antes de contratar a nadie, busca dónde está el enchufe." />
      <H2 id="uno">Si solo puedes pagar un rato</H2>
      <P>Ponlo en el cóctel. En la ceremonia tocan diez minutos sueltos y en la cena compiten con los platos. En el cóctel tienen hora y media, la gente está de pie, con una copa, y además salen de fondo en todas las fotos.</P>
      <P>Y pregunta cuánto sería empezar un poco antes. El músico ya está allí, vestido y con todo montado. En el cuarteto de Madrid que miramos, <A href={CUARTETO.url}>tocar en la ceremonia y además en el cóctel</A> son {CUARTETO.diferencia} más que la ceremonia sola. Traer a otro grupo solo para eso os costaría bastante más.</P>
      <H2 id="finca">Lo que hay que mirar en la finca</H2>
      <Lista color={C} filas={[
        { que: 'El enchufe', como: 'A qué distancia está de donde van a tocar. Un alargador cruzando el césped entre tacones es mala idea.' },
        { que: 'La sombra', como: 'Los instrumentos de madera se desafinan al sol. Y los músicos también.' },
        { que: 'El límite', como: 'Pregunta si hay tope de ruido o de hora. Una batería no tiene botón para bajarla.' },
        { que: 'La exclusiva', como: 'Algunas fincas solo dejan trabajar a sus proveedores. Mejor saberlo antes de pagar la señal.' },
      ]} />
    </GuiaRevista>
  );
}
