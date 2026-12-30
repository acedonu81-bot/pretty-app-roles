import { Mic, UtensilsCrossed } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaPausa from '@/components/blog-guia/LaPausa';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-humorista-en-eventos';
const C = '#1E3A8A';

export default function BlogTrabajarHumoristaEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de humorista en cenas de empresa y bodas" h1="Cómo trabajar de humorista o monologuista en eventos"
      metaDesc="Guía para humoristas y monologuistas que quieren actuar en cenas de empresa, bodas y convenciones en España: cómo adaptar el texto, preparar tu material y conseguir actuaciones."
      entradilla="En un bar de micro abierto la gente ha venido a reírse. En una cena de empresa ha venido a cenar, y encima está el jefe. Es otro oficio, se cobra mejor y tiene sus propias reglas."
      publicada="2026-10-26" migas={[{ nombre: 'Humoristas', href: '/directorio/humorista' }, { nombre: 'Actuar en eventos' }]}
      foto={foto('humorista-1', 'Un monologuista en el escenario con el micrófono en la mano')} color={C}
      pieza={<LaPausa articulo={path} />}
      indice={[{ id: 'pieza', label: 'Pon tú la pausa' }, { id: 'sala', label: 'Por qué esta sala es distinta' }, { id: 'preguntas-cliente', label: 'Las siete preguntas al cliente' }]}
      pregunta="¿Actúas o buscas a alguien que actúe?"
      caminos={[
        { id: 'actuo', titulo: 'Hago monólogos', Icon: Mic, color: C, indice: [{ id: 'texto', label: 'Montar 30 minutos para eventos' }, { id: 'venderlo', label: 'Que te contraten' }], contenido: <>
          <H2 id="texto">Montar treinta minutos para eventos</H2>
          <P>No escribas un texto nuevo para cada cliente, porque no llegas. Ten un texto propio que funcione siempre y deja huecos.</P>
          <Lista color={C} filas={[
            { que: 'Los 5 primeros', como: 'Lo que sabes que nunca falla. Aún hay gente sirviéndose pan y tienes que ganarte el silencio.' },
            { que: 'Los 5 suyos', como: 'La empresa, el edificio, el sector, el apodo que te han contado. Cinco minutos bastan para que parezca hecho a medida.' },
            { que: 'Los 15 tuyos', como: 'Tu material, en bloques de tres minutos que puedas quitar o cambiar de orden si el café sale antes.' },
            { que: 'El cierre', como: 'Vuelve a algo de los cinco suyos. Que lo último que oigan hable de ellos.' },
          ]} />
          <H2 id="venderlo">Lo que hace que te contraten</H2>
          <P>Quien te busca es una persona de recursos humanos o una hermana de la novia, y tiene miedo de quedar mal. <S>Tu trabajo antes de actuar es quitarle ese miedo.</S></P>
          <P>Dos minutos de vídeo con risas de verdad, grabados en un evento y no en un teatro. Una frase clara sobre qué temas no tocas. Y una hoja con lo que necesitas: micro, un foco, un sitio desde el que te vean todos y que no haya camareros sirviendo mientras hablas.</P>
          <P>Por escrito, también la hora real de salida. «Después de la cena» puede ser las once o la una menos cuarto.</P>
          <Invitacion color={C} titulo="Deja que te vean actuar" texto="Pon tu vídeo, tu zona y si preparas el texto para cada cliente." boton="Crear mi perfil de humorista" href="/auth?mode=register&role=humorista" />
        </> },
        { id: 'busco', titulo: 'Organizo la cena', Icon: UtensilsCrossed, color: '#A21CAF', indice: [{ id: 'acertar', label: 'Cómo acertar' }], contenido: <>
          <H2 id="acertar">Cómo acertar con el humorista</H2>
          <Lista color="#A21CAF" filas={[
            { que: 'Mira el vídeo', como: 'Entero y con sonido. Si te ríes tú solo en la oficina, es buena señal.' },
            { que: 'Cuenta quién va', como: 'Edades, si hay clientes, si viene gente de otros países. No es lo mismo un taller de coches que un bufete.' },
            { que: 'Pon límites', como: 'Dile qué no se toca: una baja, un despido, una separación. Un profesional te lo agradece.' },
            { que: 'Cuida el momento', como: 'Entre el segundo y el postre, sin platos moviéndose y con las luces de la sala bajas.' },
          ]} />
          <P>Lo tienes más despacio en <A href="/blog/humorista-cena-empresa-como-elegir">cómo elegir humorista para una cena de empresa</A>.</P>
          <Invitacion color="#A21CAF" titulo="Mira vídeos y decide" boton="Ver humoristas" href="/directorio/humorista" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué eventos contratan humoristas?', a: 'Sobre todo cenas de empresa, convenciones, bodas y fiestas privadas. Las cenas de Navidad concentran mucha demanda.' },
        { q: '¿Tengo que personalizar el monólogo?', a: 'No es obligatorio, pero es lo que más se valora en un evento privado. Con cinco minutos sobre la empresa o los novios, dentro de un texto que ya funciona, es suficiente.' },
        { q: '¿Cuánto debe durar un monólogo en una cena?', a: 'Entre 25 y 40 minutos es lo normal. Si te piden una hora, propón dos pases cortos: la gente lleva mucho rato sentada.' },
        { q: '¿Cómo consigo mis primeras actuaciones en eventos?', a: 'Graba tus actuaciones, empieza por eventos de tu entorno y crea tu perfil donde los organizadores buscan humoristas por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-humorista-eventos">cuánto cobra un humorista</A> o con <A href="/blog/como-trabajar-de-presentador-de-eventos">cómo trabajar de presentador de eventos</A>.</>} tag="Humorista"
    >
      <H2 id="sala">Por qué esta sala es distinta</H2>
      <P>Nadie ha pagado una entrada por verte. Hay mesas redondas, así que <S>un tercio de la sala te da la espalda</S>. La mitad mira de reojo si se ríe el jefe antes de reírse. Y suena la cafetera.</P>
      <P>Nada de eso es culpa tuya, pero sí es tu problema. Se resuelve antes de subir: pide que giren las sillas, que bajen la luz y que alguien de la casa te presente por tu nombre. Treinta segundos de presentación ahorran cinco minutos de pelea.</P>
      <FotoGrande foto={foto('humorista-2', 'La humorista Atsuko Okatsuka actuando ante el público en un acto benéfico')} pie="Atsuko Okatsuka en un acto benéfico: un micro, una luz y la gente cerca." />
      <H2 id="preguntas-cliente">Las siete preguntas que le haces al cliente</H2>
      <P>Mándalas por mensaje dos semanas antes. Con las respuestas sale solo el trozo que hará que te recomienden.</P>
      <Lista color={C} filas={[
        { que: '1. ¿Quién va?', como: 'Cuántos son, qué edades tienen y si hay gente de fuera de la empresa.' },
        { que: '2. ¿De qué se ríen?', como: 'La máquina de café, la reunión de los lunes, el ascensor. Todas las oficinas tienen una.' },
        { que: '3. ¿Quién aguanta?', como: 'El nombre de una persona que encaje bien una broma. Pídele permiso tú mismo antes de empezar.' },
        { que: '4. ¿Qué no se toca?', como: 'Pregúntalo tal cual. Siempre hay algo y casi nunca te lo dicen si no preguntas.' },
        { que: '5. ¿Qué ha pasado?', como: 'Un premio, una mudanza, un año duro. Decide el tono de todo lo demás.' },
        { que: '6. ¿A qué hora?', como: 'La de verdad: en qué plato sales y quién te avisa.' },
        { que: '7. ¿Qué viene después?', como: 'Si hay DJ, acaba arriba. Si hay discurso, déjales el silencio preparado.' },
      ]} />
    </GuiaRevista>
  );
}
