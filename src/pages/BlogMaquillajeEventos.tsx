import { Brush, Heart } from 'lucide-react';
import PreciosOficio from '@/components/PreciosOficio';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuantoAguanta from '@/components/blog-guia/CuantoAguanta';
import { foto } from '@/components/blog-guia/fotos';
import { MAQUILLAJE, NOVIA, respuestaMaquillaje } from '@/data/preciosOficios';

const path = '/blog/maquilladora-para-eventos-precio';
const C = '#9F1239';

export default function BlogMaquillajeEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora para eventos: precios y qué incluye (2027)" h1="Maquilladora para eventos: precios y qué incluye en España (2027)"
      metaDesc="Cuánto cobra una maquilladora para bodas y eventos en 2027: novia, invitada y prueba, con precios publicados por salones, y qué preguntar para que aguante el día."
      entradilla="A las doce estás perfecta. La pregunta es cómo vas a estar a las doce de la noche, después de llorar, cenar y bailar."
      publicada="2026-05-23" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Precios' }]}
      foto={foto('maqui-1', 'Una chica con una chaqueta de lentejuelas se pinta los labios frente al espejo', '50% 30%')} color={C}
      pieza={<CuantoAguanta articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuánto aguanta?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'prueba', label: 'La prueba' }]}
      pregunta="¿Te maquillan o maquillas tú?"
      caminos={[
        { id: 'busco', titulo: 'Busco maquilladora', Icon: Heart, color: C, indice: [{ id: 'preguntar', label: 'Qué preguntarle' }], contenido: <>
          <H2 id="preguntar">Qué preguntarle</H2>
          <Lista color={C} filas={[
            { que: 'Fotos de tarde', como: 'No las del salón con aro de luz. Una de la misma persona a las nueve de la noche dice más.' },
            { que: 'Si se queda', como: 'Hay quien se queda hasta después del aperitivo para retocar. Va aparte y a veces compensa.' },
            { que: 'A cuántas pinta', como: 'Madre, hermana y dos amigas son tres horas más. O viene con ayudante o empezáis de madrugada.' },
            { que: 'Tu piel', como: 'Alergias, rojeces y qué te pones tú los domingos. Si no te pintas nunca, díselo dos veces.' },
            { que: 'El desplazamiento', como: 'Y el aparcamiento. A domicilio casi siempre se cobra algo más.' },
          ]} />
          <Invitacion color={C} titulo="Di qué día y dónde te vistes" texto="Te escriben las que tienen libre esa mañana." boton="Ver maquilladoras" href="/contratar-maquillaje" />
        </> },
        { id: 'soy', titulo: 'Soy maquilladora', Icon: Brush, color: '#5B21B6', indice: [{ id: 'ensena', label: 'Enseña cómo queda por la noche' }], contenido: <>
          <H2 id="ensena">Enseña cómo queda por la noche</H2>
          <P>Todas las maquilladoras tienen la foto del «recién terminada». Pide a una novia que te mande un selfi de las once, sin filtro, y ponlo al lado. No lo hace casi nadie y contesta a la única pregunta que tienen.</P>
          <P>Pon el precio de la prueba y del desplazamiento a la vista. Los que preguntan «¿y eso va aparte?» ya venían desconfiando.</P>
          <Invitacion color="#5B21B6" titulo="Que te encuentren las novias de tu zona" boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una maquilladora para eventos?', a: respuestaMaquillaje },
        { q: '¿La maquilladora lleva sus propios productos?', a: 'Sí, lleva su maletín. Avísala antes de alergias, de si llevas lentillas y del acabado que te gusta. Si hay una barra de labios que quieres sí o sí, llévala tú: es la que vas a retocar.' },
        { q: '¿Es necesaria la prueba de maquillaje para una boda?', a: 'Para la novia, sí. Sirve para ajustar colores y ver cuánto aguanta. Pregunta si va incluida, porque muchos salones la cobran aparte.' },
        { q: '¿Con cuánta antelación hay que reservar?', a: 'Para un sábado de boda de mayo a octubre, tres o cuatro meses. Para una cena de empresa o unas fotos, con una o dos semanas suele valer.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">el maquillaje de novia</A> o con <A href="/blog/cuanto-cuesta-una-boda-en-espana">lo que cuesta una boda entera</A>.</>} tag="Maquillaje"
    >
      <P>No solo es cosa de novias. Se contrata para comuniones, galas, sesiones de fotos y para <S>la madrina, que sale en todas</S>.</P>
      <H2 id="precio">Cuánto cuesta</H2>
      <Cifra n={MAQUILLAJE.novia} color={C}>cuesta el maquillaje de novia en la mitad de los {NOVIA.length} salones de Madrid, Barcelona y Valencia que publican su precio en <A href={MAQUILLAJE.urls.Madrid}>Fresha</A>. En el salón y sin prueba.</Cifra>
      <div className="mb-6"><PreciosOficio oficio="maquillaje" /></div>
      <P>Lo que más lo cambia es la hora. Que alguien esté en tu casa a las siete de la mañana de un sábado de junio cuesta más que ir tú al salón un jueves.</P>
      <FotoGrande foto={foto('maqui-2', 'Estuche abierto con brochas, esponjas y helechos sobre una mesa oscura', '50% 50%')} pie="Pregunta cada cuánto lava las brochas. La que lo hace bien contesta sin pensar." />
      <H2 id="prueba">La prueba</H2>
      <P>Hazla por la mañana y no te desmaquilles. Vete a trabajar, come, sal a cenar. A las once te miras y decides. Una prueba de cinco minutos delante del espejo solo sirve para ver el color.</P>
      <P>Lleva una camiseta del color del vestido. Y hazte la foto con flash, que es como te van a ver todos al día siguiente.</P>
    </GuiaRevista>
  );
}
