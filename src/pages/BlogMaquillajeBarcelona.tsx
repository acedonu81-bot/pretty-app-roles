import { Brush, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PegaLaPestana from '@/components/blog-guia/PegaLaPestana';
import PreciosOficio from '@/components/PreciosOficio';
import { MAQUILLAJE, respuestaNoviaInvitada, respuestaOficio } from '@/data/preciosOficios';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';

const path = '/blog/maquillaje-eventos-barcelona';
const C = '#86198F';

export default function BlogMaquillajeBarcelona() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora en Barcelona: precio 2027 de novia y de evento" h1="Maquilladora en Barcelona: cuánto cuesta y si merecen la pena las pestañas"
      metaDesc="Cuánto cuesta el maquillaje de novia, la prueba y el de invitada en Barcelona en 2027, con precios publicados por salones, y cuándo ponerte pestañas postizas."
      entradilla="Las pestañas postizas las pones en un minuto o en cuarenta. Prueba con una."
      publicada="2026-03-18" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Maquillaje"
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Barcelona' }]}
      foto={fotoCiudad('barcelona')!} color={C}
      pieza={<PegaLaPestana articulo={path} />}
      indice={[{ id: 'pieza', label: 'Pega la pestaña' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'pestanas', label: 'Tira, grupos o nada' }, { id: 'evento', label: 'Según el evento' }, { id: 'moverse', label: 'Moverse por la ciudad' }, { id: 'prueba', label: 'La prueba' }]}
      pregunta="¿Buscas maquilladora o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco maquilladora', Icon: Sparkles, color: C, indice: [{ id: 'mensaje', label: 'El primer mensaje' }], contenido: <>
          <H2 id="mensaje">El primer mensaje</H2>
      <Lista color={C} filas={[
        { que: 'Día, hora y barrio', como: 'En Barcelona el barrio importa: cruzar la ciudad un sábado puede ser una hora.' },
        { que: 'Una foto tuya y otra que te guste', como: 'La tuya, sin maquillar y con luz de ventana. Así sabe de dónde parte.' },
        { que: 'Si quieres pestañas', como: 'Pregunta si van en el precio. Muchas veces se cobran aparte.' },
        { que: 'Si te pica algo', como: 'Pegamentos, lentillas o piel sensible. Mejor saberlo el martes que el sábado.' },
      ]} />
          <Invitacion color={C} titulo="Di el día y cuántas sois" texto="Las que tengan hueco te contestan con su precio." boton="Ver maquilladoras en Barcelona" href="/contratar-maquillaje/barcelona" />
        </> },
        { id: 'soy', titulo: 'Soy maquilladora', Icon: Brush, color: '#0E5A6B', indice: [{ id: 'ferias', label: 'Las semanas de feria' }], contenido: <>
          <H2 id="ferias">Las semanas de feria</H2>
          <P>Las marcas que vienen a un congreso buscan maquilladora para su presentador o para el vídeo del puesto, y lo hacen tarde. Ten en tu perfil una foto de trabajo natural, de cámara, no solo novias.</P>
          <P>Cobra media jornada aunque sean dos caras. Entre la acreditación, la cola de entrada y encontrar el pabellón se va la mañana.</P>
          <Invitacion color={"#0E5A6B"} titulo="Enseña los dos trabajos" texto="Novias y cámara, tu tarifa y los idiomas que hablas." boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra una maquilladora para eventos en Barcelona?', a: respuestaOficio('maquillaje', 'Barcelona') },
        { q: '¿Es más caro el maquillaje de novia que el de invitada?', a: respuestaNoviaInvitada },
        { q: '¿Las pestañas postizas aguantan toda la noche?', a: 'Bien pegadas, sí. Lo que las levanta es ponerlas con el pegamento líquido: hay que esperar medio minuto a que se vuelva pegajoso. Lleva el tubito en el bolso.' },
        { q: '¿Cuánto se tarda?', a: 'Una novia, entre hora y hora y media. Una invitada, cuarenta minutos. Las pestañas de tira suman cinco minutos y las de grupitos, veinte.' },
        { q: '¿Con cuánto tiempo se reserva?', a: 'Para una boda de mayo a octubre, de cuatro a seis meses. Para un evento suelto, dos o tres semanas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía del maquillaje de novia</A> o con <A href="/blog/maquilladora-para-eventos-precio">lo que cuesta una maquilladora para eventos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Barcelona</H2>
      <div className="mb-8"><PreciosOficio oficio="maquillaje" grande /></div>
      <P>Los números juntan salones de Madrid, Barcelona y Valencia. Los de aquí los puedes ver uno a uno en <A href={MAQUILLAJE.urls.Barcelona}>la lista de Fresha</A>. <S>Compara siempre lo mismo: con prueba o sin ella, en el salón o en casa.</S></P>
      <H2 id="pestanas">Tira, grupos o nada</H2>
      <Lista color={C} filas={[
        { que: 'De tira', como: 'Una pieza entera, como la del juego. Se nota más y se quita fácil. Para una noche.' },
        { que: 'De grupitos', como: 'Tres o cuatro manojos en la esquina de fuera. Parecen tuyas. Es lo que más piden las novias.' },
        { que: 'Nada', como: 'Rizador y dos capas de máscara. Si no las has llevado nunca, el día de la boda no es el de probar.' },
        { que: 'Extensiones', como: 'Se ponen días antes y duran semanas. Avisa a tu maquilladora: no se puede usar aceite cerca.' },
      ]} />
      <P>Mide la tira antes de poner pegamento. Casi siempre sobra, y se corta por el lado de fuera. Si pincha en el lagrimal, es larga.</P>
      <FotoGrande foto={foto('maqbarna-2', 'La fachada de la Casa Batlló en el paseo de Gracia', '50% 35%')} pie="Para las fotos en el paseo de Gracia, a primera hora. A las once ya sale medio mundo detrás." />
      <H2 id="evento">Según el evento</H2>
      <Lista color={C} filas={[
        { que: 'Boda en una masía', como: 'A una hora de la ciudad. Pregunta por el viaje y por quién retoca después de comer.' },
        { que: 'Feria o congreso', como: 'Natural y mate, que hay focos todo el día. Con hora de entrada al recinto.' },
        { que: 'Gala de noche', como: 'Aquí sí caben las pestañas y un ojo más oscuro. La sala tendrá poca luz.' },
        { que: 'Sesión de fotos', como: 'Más producto del que parece normal. La cámara se come la mitad.' },
      ]} />
      <H2 id="moverse">Moverse por la ciudad</H2>
      <P>Si va a tu casa, cuenta con el aparcamiento. En el Eixample o en Gràcia es más rápido el taxi que el coche, y esa carrera alguien la paga. Que esté hablado.</P>
      <P>En las semanas de grandes ferias, como la del móvil a principios de marzo, suben los taxis, los hoteles y las agendas se llenan. Si tu evento cae ahí, reserva con dos meses.</P>
      <H2 id="prueba">La prueba</H2>
      <P>Entre tres y seis semanas antes, con la ropa del mismo color y a la misma hora. Hazte fotos en la calle y con flash. Y quédate con ella puesta hasta la noche: la prueba de verdad es a las once, cuando te miras en el ascensor.</P>
    </GuiaRevista>
  );
}
