import { Heart, Shirt } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import MaletaDeUrgencias from '@/components/blog-guia/MaletaDeUrgencias';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-trabajar-de-estilista-en-bodas-y-eventos';
const C = '#7A2E5D';

export default function BlogTrabajarEstilistaEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo trabajar de estilista en bodas y eventos" h1="Cómo trabajar de estilista en bodas y eventos"
      metaDesc="Guía para estilistas de moda y vestuario que quieren trabajar en bodas, producciones y eventos en España: qué servicios se piden, cómo montar tu portfolio y conseguir clientes."
      entradilla="Has pasado tres meses eligiendo el vestido. Lo que van a recordar es que, a doce minutos de la ceremonia, reventó la cremallera y tú llevabas hilo."
      publicada="2026-10-26" migas={[{ nombre: 'Vestuario', href: '/directorio/vestuario' }, { nombre: 'Trabajar en eventos' }]}
      foto={foto('estilista-1', 'Tres hombres con esmoquin negro, azul y rojo y una copa en la mano')} color={C}
      pieza={<MaletaDeUrgencias articulo={path} />}
      indice={[{ id: 'pieza', label: 'La maleta de urgencias' }, { id: 'servicios', label: 'Qué te van a pedir' }, { id: 'pregunta', label: 'La primera cita' }, { id: 'dia', label: 'El día del evento' }]}
      pregunta="¿Vistes a gente o buscas quien te vista?"
      caminos={[
        { id: 'visto', titulo: 'Soy estilista', Icon: Shirt, color: C, indice: [{ id: 'portfolio', label: 'Portfolio sin clientes' }, { id: 'cobrar', label: 'Qué poner por escrito' }], contenido: <>
          <H2 id="portfolio">Un portfolio cuando aún no tienes clientes</H2>
          <P>Viste a tres personas que conozcas y que no se parezcan en nada: tu tío, una amiga que odia los vestidos, alguien de sesenta años. La misma boda para los tres. Foto de cómo venían y foto de cómo salen, con la misma luz y con su permiso.</P>
          <P>Eso enseña más que diez fotos de una modelo guapa, porque a ella le queda bien todo. Debajo de cada una escribe una frase: qué problema había y qué hiciste.</P>
          <H2 id="cobrar">Qué poner por escrito</H2>
          <Lista color={C} filas={[
            { que: 'Las citas', como: 'Cuántas son, cuánto dura cada una y qué cuesta añadir otra.' },
            { que: 'La ropa', como: 'Quién la paga, quién la devuelve a la tienda y qué pasa si se mancha.' },
            { que: 'El día', como: 'Si vas o no. Es lo que más se da por hecho y lo que más discusiones trae.' },
            { que: 'La señal', como: 'Con fecha y con lo que ocurre si se cancela. Y para facturar por tu cuenta, el alta de autónomo.' },
          ]} />
          <P>Los primeros encargos suelen llegar por quien ya está en la boda. Queda con un fotógrafo, una maquilladora y una peluquera de tu zona: trabajáis para la misma persona y ninguno hace lo del otro.</P>
          <Invitacion color={C} titulo="Enseña el antes y el después" texto="Tus trabajos, lo que ofreces y tu zona." boton="Crear mi perfil de estilista" href="/auth?mode=register&role=vestuario" />
        </> },
        { id: 'busco', titulo: 'Busco estilista', Icon: Heart, color: '#0F5C6E', indice: [{ id: 'cuando', label: 'Cuándo compensa' }], contenido: <>
          <H2 id="cuando">Cuándo compensa tener estilista</H2>
          <Lista color="#0F5C6E" filas={[
            { que: 'Te agobia', como: 'Has ido a cuatro tiendas y sales con menos claro que al entrar.' },
            { que: 'Sois muchos', como: 'Padrinos, damas, madres. Alguien tiene que decir que no a dos vestidos iguales.' },
            { que: 'Hay cámaras', como: 'Un vídeo de empresa o una gala. Las rayas finas parpadean en pantalla y el blanco puro se quema.' },
          ]} />
          <P>Pregunta siempre si estará el día del evento. Tienes el resto en <A href="/blog/estilista-de-boda-que-incluye">qué incluye una estilista de boda</A> y en <A href="/blog/cuanto-cobra-un-estilista-de-eventos">cuánto cobra un estilista</A>.</P>
          <Invitacion color="#0F5C6E" titulo="Cuenta qué necesitas vestir" boton="Ver vestuario y estilismo" href="/directorio/vestuario" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué hace un estilista en una boda?', a: 'Asesora a la novia, al novio o a su entorno sobre vestuario y complementos, acompaña en las compras o pruebas y puede estar el día del evento para los últimos ajustes.' },
        { q: '¿Necesito formación para ser estilista?', a: 'No hay un título obligatorio. La formación en moda o imagen ayuda, pero lo que convence a los clientes es tu portfolio.' },
        { q: '¿Qué lleva un estilista en la maleta?', a: 'Hilo y aguja, imperdibles de varios tamaños, polvos de talco para la grasa, calzador y esparadrapo de papel. Con eso se arreglan casi todas las urgencias de una boda.' },
        { q: '¿Cómo consigo mis primeros clientes como estilista?', a: 'Monta un portfolio con trabajos reales, colabora con fotógrafos y maquilladoras y crea tu perfil en plataformas donde los organizadores buscan estilistas por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-trabajar-de-peluquera-a-domicilio-en-bodas">cómo trabajar de peluquera en bodas</A> o con <A href="/blog/cuanto-cobra-un-estilista-de-eventos">cuánto cobra un estilista</A>.</>} tag="Vestuario"
    >
      <P>Mucha gente cree que tu trabajo es tener buen gusto. Buen gusto tiene también su cuñada. <S>A ti te pagan por quitarles un problema</S>: no saber qué ponerse, no tener tiempo de buscarlo o que algo se rompa cuando ya no hay tiendas abiertas.</P>
      <H2 id="servicios">Qué te van a pedir</H2>
      <Lista color={C} filas={[
        { que: 'Una boda', como: 'Novia, novio y familia. Son meses de mensajes, dos o tres pruebas y una mañana larguísima.' },
        { que: 'Una gala', como: 'Una persona, una noche y poco tiempo. Llegas con tres opciones ya elegidas, no con treinta.' },
        { que: 'Un rodaje', como: 'Tallas por teléfono, perchero, plancha y ropa de repuesto. Aquí manda la cámara, no el espejo.' },
      ]} />
      <P>No hace falta hacer los tres. Elige el que ya te guste y que se note en tus fotos.</P>
      <H2 id="pregunta">La primera cita no va de ropa</H2>
      <P>Pide que te enseñen una foto en la que se vean bien. Todo el mundo tiene una. Ahí están el escote, el color y el largo que ya funcionan, sin hablar de tallas ni de complejos. Luego pregunta qué van a hacer con eso puesto: bailar cuatro horas, dar el pecho, subir unas escaleras de piedra.</P>
      <P>Con esas dos respuestas descartas media tienda. Y a la segunda cita ya llegas con algo que se van a poner.</P>
      <FotoGrande foto={foto('estilista-4', 'Una novia de espaldas con un corsé de cordones y un ramo')} pie="Un corsé de cordones se tarda en atar. Ponlo en el horario." />
      <H2 id="dia">El día del evento, que nadie se fije en ti</H2>
      <P>Llega antes que la ropa. Cuelga todo, plancha lo que haya viajado y prueba cada cierre con las prendas en la percha, no con ella dentro. Ata el corsé dos veces: una de ensayo y otra de verdad. Y quédate hasta que estén hechas las fotos de familia, que es cuando se suelta todo.</P>
      <P>Después ya nadie te mira. Es la señal de que ha salido bien.</P>
    </GuiaRevista>
  );
}
