import { Heart, Mic } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EntraLaVoz from '@/components/blog-guia/EntraLaVoz';
import { foto } from '@/components/blog-guia/fotos';
import { EN_VIVO } from '@/data/preciosDjFuentes';
import { rangoHoras } from '@/data/tarifasDj';

const path = '/blog/cantante-para-bodas-precio';
const C = '#831843';

export default function BlogCantanteBodas() {
  return (
    <GuiaRevista
      path={path} titulo="Cantante para bodas: precio en España 2027" h1="Cantante para bodas: cuánto cuesta en 2027 y cuándo tiene que empezar a cantar"
      metaDesc={`Un cantante para una boda cuesta ${EN_VIVO.solista} si va solo y ${EN_VIVO.duo} con un músico. Calcula cuándo entra la voz según los metros de tu pasillo.`}
      entradilla="Eliges la canción, eliges la voz y nadie te avisa de lo más tonto: que el piano dura quince segundos y tu pasillo, diez."
      publicada="2026-05-23" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Bodas', href: '/bodas' }, { nombre: 'Cantante' }]}
      foto={foto('cantante-1', 'Una mujer canta con un micrófono al aire libre, junto a un hombre con una flor en el ojal', '40% 35%')} color={C}
      pieza={<EntraLaVoz articulo={path} />}
      indice={[{ id: 'pieza', label: 'Que la voz entre contigo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'momento', label: 'En qué rato ponerlo' }, { id: 'ensayo', label: 'El ensayo que casi nadie hace' }]}
      pregunta="¿Te casas o cantas?"
      caminos={[
        { id: 'boda', titulo: 'Me caso', Icon: Heart, color: C, indice: [{ id: 'elegir', label: 'Cómo elegir la voz' }], contenido: <>
          <H2 id="elegir">Cómo elegir la voz</H2>
          <P>Los vídeos de estudio suenan todos bien. Pide uno grabado con el móvil, en una boda, sin arreglar. Si te sigue gustando, es ella.</P>
          <Lista color={C} filas={[
            { que: 'Tu canción', como: 'Pídele treinta segundos de la vuestra por WhatsApp. No le lleva nada y sales de dudas.' },
            { que: 'El tono', como: 'Una canción de hombre cantada por una mujer cambia mucho. A veces mejora. Escúchala antes.' },
            { que: 'El idioma', como: 'Si canta en inglés, que la oiga alguien que lo hable.' },
            { que: 'La iglesia', como: 'Pregunta al párroco qué canciones deja. No todas aceptan música que no sea religiosa.' },
          ]} />
          <Invitacion color={C} titulo="Encuentra quién cante en tu boda" texto="Cantantes y grupos, con su ciudad y sus vídeos." boton="Ver cantantes y grupos" href="/directorio/grupo-musical" />
        </> },
        { id: 'canto', titulo: 'Yo canto', Icon: Mic, color: '#1E3A8A', indice: [{ id: 'pasillo', label: 'Pregunta por el pasillo' }], contenido: <>
          <H2 id="pasillo">Pregunta por el pasillo</H2>
          <P>«¿Cuántos metros hay desde la puerta?». Con esa pregunta quedas mejor que con diez vídeos. Nadie más la hace, y demuestra que piensas en ellos y no en tu solo.</P>
          <P>Prepara cada canción de entrada en dos versiones, larga y corta, y apréndete dos sitios donde cortar sin que se note. Y lleva siempre las bases en el móvil además de en el portátil.</P>
          <Invitacion color="#1E3A8A" titulo="Que te oigan antes de escribirte" boton="Crear mi perfil" href="/auth?mode=register&role=grupo-musical" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un cantante para una boda?', a: `Un solista cuesta ${EN_VIVO.solista}, un dúo acústico ${EN_VIVO.duo} y una banda de versiones completa ${EN_VIVO.banda}, según la guía de Musiqua (septiembre de 2026). Pregunta si entra la ceremonia sola o también el cóctel.` },
        { q: '¿Es mejor un cantante o un DJ para la pista de baile?', a: `Para el baile, el DJ: pone de todo, no descansa y sale por ${rangoHoras(6)} las 6 horas, según las tarifas de XPEAK. Un cantante con banda da más espectáculo, pero necesita parar y alguien tiene que poner música mientras.` },
        { q: '¿Los cantantes de bodas aceptan peticiones de canciones?', a: 'Casi siempre, dentro de lo que ya cantan. Pide la lista y elige tú la entrada, los anillos y la salida. Si quieres una que no tiene, pregunta si la prepara y si cobra por ello.' },
        { q: '¿Qué equipo necesita un cantante para una boda?', a: 'Un micro, un altavoz y un enchufe cerca. En una iglesia pequeña a veces ni eso. Pregunta quién lo trae y si sirve también para que se oigan los votos y las lecturas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-en-vivo-para-bodas">qué músicos poner en cada rato</A> o con <A href="/blog/saxofonista-para-bodas-precio">un saxofonista para la boda</A>.</>} tag="Bodas"
    >
      <Cifra n={EN_VIVO.solista} color={C}>cuesta un cantante solo, con guitarra, piano o bases, según <A href={EN_VIVO.url}>la guía de Musiqua</A>.</Cifra>
      <H2 id="precio">Cuánto cuesta</H2>
      <Lista color={C} filas={[
        { que: 'Voz sola', como: <>{EN_VIVO.solista}. Él mismo se acompaña o lleva la música grabada.</> },
        { que: 'Voz y músico', como: <>{EN_VIVO.duo}. Con guitarra o piano de verdad. Es el que mejor queda en una ceremonia.</> },
        { que: 'Voz y dos o tres más', como: <>{EN_VIVO.trio}. Para el cóctel, si sois muchos.</> },
        { que: 'Voz con banda', como: <>{EN_VIVO.banda}. Ya hablamos de bailar.</> },
      ]} />
      <P>Son precios orientativos de la <A href={EN_VIVO.url}>misma guía</A>. El viaje, el altavoz y una canción nueva pueden ir aparte.</P>
      <H2 id="momento">En qué rato ponerlo</H2>
      <P><S>En la ceremonia</S>. Es el único rato de la boda en el que todo el mundo está sentado, callado y mirando al mismo sitio. Con tres canciones basta: entrar, anillos y salir.</P>
      <P>En el cóctel también funciona, pero ahí la gente habla, así que baja las expectativas y sube un poco el altavoz. En la cena, ahórratelo. Cantar mientras otro mastica no le gusta a nadie.</P>
      <FotoGrande foto={foto('cantante-2', 'Una mano sujeta un micrófono delante de una pared de cemento', '50% 40%')} pie="El mismo micro vale para la canción y para los votos. Pregunta si os lo dejan." />
      <H2 id="ensayo">El ensayo que casi nadie hace</H2>
      <P>Ve al sitio, ponte en la puerta y anda despacio hasta donde os casáis. Cuenta los segundos. Ahora pon la canción y mira cuándo empieza la letra.</P>
      <P>Si la voz tarda más que tú, tienes tres salidas: que recorte la introducción, que empiece a tocar antes de que se abra la puerta o que primero entren los niños. Las tres son gratis. Lo que no tiene arreglo es darse cuenta ese día.</P>
      <P>Y acordad la señal del final. Vas a llegar en veinte segundos y la canción dura tres minutos. Alguien tiene que levantar la mano para que cierre bonito.</P>
    </GuiaRevista>
  );
}
