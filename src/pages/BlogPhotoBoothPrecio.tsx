import { Camera, Wallet } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import DisparaCuatro from '@/components/blog-guia/DisparaCuatro';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { FOTOMATON } from '@/data/fotomaton';

const path = '/blog/photobooth-precio-boda-evento';
const C = '#86198F';

export default function BlogPhotoBoothPrecio() {
  return (
    <GuiaRevista
      path={path} titulo="Precio de un fotomatón para boda o evento en 2027" h1="Cuánto cuesta un fotomatón para una boda o un evento"
      metaDesc="Lo que cobran cuatro empresas por alquilar un fotomatón dos o tres horas en 2027, cuánto cuesta una plataforma 360 y qué preguntar antes de reservar."
      entradilla="Primero dispara tú. Después te enseñamos lo que cobran cuatro empresas, con enlace a cada tarifa."
      publicada="2026-06-01" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Eventos"
      migas={[{ nombre: 'Photo booth', href: '/directorio/photo-booth' }, { nombre: 'Precio' }]}
      foto={foto('fotoma-1', 'Dos amigos posan con una copa y una botella de cartón delante de una cortina dorada', '45% 35%')} color={C}
      pieza={<DisparaCuatro articulo={path} />}
      indice={[{ id: 'pieza', label: 'Dispara cuatro' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'tipos', label: 'Cabina, espejo o 360' }, { id: 'horas', label: 'Cuántas horas' }, { id: 'sitio', label: 'Dónde ponerlo' }]}
      pregunta="¿Buscas uno o lo alquilas tú?"
      caminos={[
        { id: 'busco', titulo: 'Busco fotomatón', Icon: Camera, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntar' }], contenido: <>
          <H2 id="preguntar">Qué preguntar antes de reservar</H2>
          <Lista color={C} filas={[
            { que: 'Si las copias son ilimitadas', como: 'Y si sale una tira por persona o una por grupo. Con seis amigos en la foto, cambia mucho.' },
            { que: 'Si se queda alguien', como: 'Con técnico se acaba el papel y se cambia. Sin técnico, el papel lo cambia un primo.' },
            { que: 'Qué pasa con las fotos', como: 'Pide la carpeta entera al día siguiente y pregunta cuánto tiempo la guardan.' },
            { que: 'Cuánto es la señal', como: 'Y si se devuelve. Hay empresas que no la devuelven en ningún caso y lo dicen en su web.' },
          ]} />
          <Invitacion color={C} titulo="Mira cabinas cerca de ti" texto="Di el día, el sitio y las horas." boton="Ver photo booth" href="/directorio/photo-booth" />
        </> },
        { id: 'alquilo', titulo: 'Alquilo fotomatones', Icon: Wallet, color: '#0F766E', indice: [{ id: 'tarifa', label: 'Poner la tarifa' }], contenido: <>
          <H2 id="tarifa">Poner la tarifa</H2>
          <P>Publica un precio de dos horas y otro de tres. Quien compara abre cinco webs, y la que pone «consúltanos» se cierra la primera.</P>
          <P>Cuenta bien lo que no se ve: cargar, conducir, montar, esperar y desmontar a las dos de la mañana. Tres horas de alquiler ocupan el día entero.</P>
          <Invitacion color="#0F766E" titulo="Enseña tus tiras" texto="Tres fotos hechas en tu cabina dicen más que el modelo de la cámara." boton="Crear mi perfil de photo booth" href="/auth?mode=register&role=photo-booth" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un fotomatón para una boda?', a: `Dos horas de fotomatón clásico cuestan ${FOTOMATON.dos} y tres horas, ${FOTOMATON.tres}, según las tarifas que publican tres empresas de Murcia, Madrid y Barcelona en enero de 2027.` },
        { q: '¿Cuánto vale una plataforma 360?', a: `Tres horas salen por ${FOTOMATON.giro} en dos empresas que publican su tarifa. Graba vídeo a cámara lenta y no saca copias en papel, así que no sustituye al fotomatón.` },
        { q: '¿Cuántas horas hacen falta?', a: 'Con 100 invitados, tres horas sobran. Pasadas las dos primeras, repiten siempre los mismos diez. Merece más la pena elegir bien la hora a la que empieza.' },
        { q: '¿Cuánto espacio ocupa?', a: 'Cuenta tres metros por tres: la cámara, el fondo y sitio para que espere la gente. Hace falta un enchufe cerca y que no le dé el sol de frente.' },
        { q: '¿Hay que llevar atrezo?', a: 'Casi siempre va incluido. Pregunta y pide una foto, porque a veces son cuatro gafas de plástico. Si queréis algo vuestro, llevad una caja con cosas de casa.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-alquilar-photo-booth-en-eventos">cómo alquilar más tu photo booth</A> o mira <A href="/blog/fotografo-boda">cuánto cuesta un fotógrafo de boda</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un fotomatón</H2>
      <PreciosDj grande filas={[
        { que: 'Fotomatón clásico, 2 horas', precio: FOTOMATON.dos },
        { que: 'Fotomatón clásico, 3 horas', precio: FOTOMATON.tres },
        { que: 'Plataforma 360, 3 horas', precio: FOTOMATON.giro },
        { que: 'Cada hora de más', precio: FOTOMATON.extra },
        { que: 'Actos públicos, con IVA', precio: FOTOMATON.publicos },
      ]} fuentes={['fotomaton']}>
        <P>Son pocas empresas, pero con el precio a la vista. <S>El viaje suele ir aparte en cuanto sales de su provincia.</S></P>
      </PreciosDj>
      <H2 id="tipos">Cabina, espejo o 360</H2>
      <Lista color={C} filas={[
        { que: 'Cabina o tótem', como: 'El de toda la vida: cuatro fotos y una tira en papel. Es lo que acaba en las neveras.' },
        { que: 'Espejo', como: 'Os veis de cuerpo entero mientras posáis. Queda muy bien en la entrada y suele costar más.' },
        { que: 'Plataforma 360', como: 'Un brazo gira a tu alrededor y graba. Gusta mucho para el móvil, pero no hay papel y pide más sitio.' },
      ]} />
      <FotoGrande foto={foto('fotoma-2', 'Dos amigas se ríen bajo una lluvia de confeti delante de una cortina de flecos', '50% 35%')} pie="Una cortina de flecos y buena luz hacen más que un fondo caro con vuestros nombres." />
      <H2 id="horas">Cuántas horas y a qué hora</H2>
      <P>Lo mejor es abrirlo cuando acaba el banquete, no antes. En el cóctel la gente quiere saludar, y durante la cena no se levanta nadie.</P>
      <P>La primera hora hay cola. En la segunda vienen los que esperaban a que se fuera la cola. Desde la tercera, el fotomatón es de los primos.</P>
      <H2 id="sitio">Dónde ponerlo</H2>
      <P>Que se vea desde la barra y que no esté pegado a los altavoces. Si está en otra sala, hay que ir a buscarlo, y no va nadie.</P>
      <P>Deja al lado el libro de firmas, pegamento y rotuladores. Piden dos copias: una se la llevan y otra se queda con una frase escrita. Ese libro lo vais a abrir más que el álbum.</P>
    </GuiaRevista>
  );
}
