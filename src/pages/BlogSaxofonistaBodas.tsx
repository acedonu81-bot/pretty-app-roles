import { Heart, Music } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import MeteElSaxo from '@/components/blog-guia/MeteElSaxo';
import { foto } from '@/components/blog-guia/fotos';
import { EN_VIVO } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/saxofonista-para-bodas-precio';
const C = '#134E4A';

export default function BlogSaxofonistaBodas() {
  return (
    <GuiaRevista
      path={path} titulo="Saxofonista para bodas: precio 2027" h1="Saxofonista para bodas: cuánto cuesta en 2027 y cuándo meterlo"
      metaDesc={`Un saxofonista para una boda cuesta ${EN_VIVO.solista} como solista y ${EN_VIVO.duo} en dúo. En qué rato luce más, cuánto suma el DJ y qué acordar antes.`}
      entradilla="Un saxo levanta una pista en diez segundos. Y la cansa en diez minutos. Prueba tú a decirle cuándo."
      publicada="2026-05-23" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Saxofonista' }]}
      foto={foto('saxo-1', 'Un saxofonista con chaqueta roja toca en la orilla del mar al atardecer', '62% 50%')} color={C}
      pieza={<MeteElSaxo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Tú mandas al saxo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'rato', label: 'En qué rato luce más' }, { id: 'dj', label: 'Que se hable con el DJ' }]}
      pregunta="¿Quieres un saxo o lo tocas?"
      caminos={[
        { id: 'quiero', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'acordar', label: 'Qué dejar hablado' }], contenido: <>
          <H2 id="acordar">Qué dejar hablado</H2>
          <Lista color={C} filas={[
            { que: 'Cuántas salidas', como: 'Mejor tres de diez minutos que una de media hora. Y que quede claro cuánto espera entre una y otra.' },
            { que: 'Micro sin cable', como: 'Con cable se queda en una esquina. Sin cable baja a la pista, se sube a una silla y sale en todos los vídeos.' },
            { que: 'Dos canciones', como: 'Elige una para la ceremonia y otra para el baile. Lo demás, lo que él vea.' },
            { que: 'Dónde cena', como: 'Si viene al cóctel y vuelve para el baile, son cuatro horas allí. Guárdale un plato.' },
          ]} />
          <Invitacion color={C} titulo="Busca un saxo para tu boda" texto="Mira los músicos que hay y escríbeles con la fecha." boton="Ver músicos y grupos" href="/directorio/grupo-musical" />
        </> },
        { id: 'toco', titulo: 'Toco el saxo', Icon: Music, color: '#7C2D12', indice: [{ id: 'grabate', label: 'Grábate en una pista llena' }], contenido: <>
          <H2 id="grabate">Grábate en una pista llena</H2>
          <P>El vídeo del estudio con luz bonita no vende bodas. Vende el de treinta segundos en el que bajas del escenario y la gente te rodea. Pídeselo al DJ o a un invitado, con el móvil en horizontal.</P>
          <P>Hazte amigo de tres DJs de tu zona. Cuando a ellos les piden «algo especial», te llaman a ti. Y ofrece dos precios: un rato, o cóctel y baile. <A href="/blog/saxofonista-precio-espana">Aquí hablamos de lo que cobra un saxofonista en eventos</A>.</P>
          <Invitacion color="#7C2D12" titulo="Pon ese vídeo donde lo vean" boton="Crear mi perfil" href="/auth?mode=register&role=grupo-musical" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un saxofonista para una boda?', a: `No hay una tarifa oficial. Como referencia, un solista cuesta ${EN_VIVO.solista} y un dúo ${EN_VIVO.duo}, según la guía de Musiqua. Si lo juntas con un DJ, suma ${rangoHoras(4)} por 4 horas de DJ, con la tarifa que publican los DJs de XPEAK.` },
        { q: '¿Es mejor un saxofonista solo o con DJ?', a: 'Para la ceremonia y el cóctel, solo o con un piano o una guitarra. Para el baile, con el DJ: él pone la base y el saxo toca encima a ratos. Un saxo solo no sostiene una pista.' },
        { q: '¿Qué géneros toca un saxofonista de bodas?', a: 'Jazz y bossa en el cóctel, canciones de amor en la ceremonia y house o pop en el baile. Pide su lista y un vídeo de cada cosa, porque no todos hacen las tres igual de bien.' },
        { q: '¿El saxofonista necesita equipo de sonido?', a: 'En una iglesia o un patio pequeño, no: un saxo suena fuerte. Al aire libre o encima de un DJ, sí. Necesita micro, y que el DJ tenga una entrada libre en la mesa para enchufarlo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-en-vivo-para-bodas">qué músicos poner en cada rato</A> o con <A href="/blog/cantante-para-bodas-precio">cuánto cuesta un cantante</A>.</>} tag="Bodas"
    >
      <Cifra n={EN_VIVO.solista} color={C}>es lo que cuesta un solista en <A href={EN_VIVO.url}>la guía de Musiqua</A>. No hay una tarifa oficial de saxofonista, así que úsalo como punto de partida.</Cifra>
      <P>Si has jugado un poco arriba ya lo has notado. <S>El saxo gusta cuando entra, no mientras está</S>. Contratar a uno no va de cuántas horas toca, va de cuántas veces entra.</P>
      <H2 id="precio">Cuánto cuesta</H2>
      <Lista color={C} filas={[
        { que: 'Él solo', como: <>{EN_VIVO.solista}. Con la música de fondo grabada.</> },
        { que: 'Con otro músico', como: <>{EN_VIVO.duo}. Piano o guitarra. Lo más elegante para un cóctel de pie.</> },
        { que: 'El DJ aparte', como: <>{rangoHoras(4)} por cuatro horas, según las tarifas que publican los DJs en XPEAK.</> },
      ]} />
      <P>Antes de sumar, pregunta al DJ si ya trabaja con alguno. Algunos tienen un saxofonista de confianza, se saben los temas y os dan un precio por los dos.</P>
      <FotoGrande foto={foto('saxo-2', 'Una mujer toca el saxofón alto junto a un micrófono', '55% 45%')} pie="Con el micro en un pie no se puede mover. Para la pista, que lleve uno de pinza." />
      <H2 id="rato">En qué rato luce más</H2>
      <Lista color={C} filas={[
        { que: 'Salida de la iglesia', como: 'Os espera en la puerta y arranca cuando salís. Dura tres minutos y sale en el vídeo.' },
        { que: 'Cóctel', como: 'Bossa y jazz, paseando entre la gente. El sitio más agradecido.' },
        { que: 'Abrir el baile', como: 'Justo después del vals. El DJ pone el primer tema fuerte y él aparece por detrás.' },
        { que: 'La cena', como: 'No. Es un instrumento que suena alto y la mesa de tu tía quiere hablar.' },
      ]} />
      <H2 id="dj">Que se hable con el DJ</H2>
      <P>Diez minutos de teléfono entre los dos, una semana antes. Qué temas, en qué orden, dónde se enchufa y quién hace la señal. Si se conocen el mismo día en la mesa de mezclas, se nota.</P>
    </GuiaRevista>
  );
}
