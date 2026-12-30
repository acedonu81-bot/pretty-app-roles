import { DoorOpen, Megaphone } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import VanContigo from '@/components/blog-guia/VanContigo';
import { foto } from '@/components/blog-guia/fotos';
import { calleConvenio, CONVENIO, rrppConvenio, URL_CONVENIO } from '@/data/convenioDiscoteca';

const path = '/blog/que-hace-un-promotor-de-eventos';
const C = '#6D28D9';

export default function BlogQueHacePromotorEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Qué hace exactamente un promotor de eventos (2027)" h1="Qué hace exactamente un promotor de eventos"
      metaDesc="Funciones reales de un promotor o RRPP: captación de público, gestión de listas VIP, coordinación de puerta y diferencias con el RRPP de marca."
      entradilla="Se ve a alguien saludando en la puerta y parece que está de fiesta. Está trabajando. Ponte cinco minutos en su sitio."
      publicada="2026-07-16" migas={[{ nombre: 'Promotores', href: '/contratar-promotores' }, { nombre: 'Qué hace un promotor' }]}
      foto={foto('promotor-1', 'Unas manos hacen un corazón delante de las luces de una fiesta', '45% 50%')} color={C}
      pieza={<VanContigo articulo={path} />}
      indice={[{ id: 'pieza', label: '«¿Estos van contigo?»' }, { id: 'hace', label: 'Qué hace, día a día' }, { id: 'diferencia', label: 'Promotor, RRPP y portero' }, { id: 'cobra', label: 'Cómo se le paga' }]}
      pregunta="¿Tienes una sala o quieres empezar?"
      caminos={[
        { id: 'sala', titulo: 'Tengo una sala', Icon: DoorOpen, color: C, indice: [{ id: 'elegir', label: 'Cómo saber si es bueno' }], contenido: <>
          <H2 id="elegir">Cómo saber si es bueno</H2>
          <Lista color={C} filas={[
            { que: 'Trae a los mismos', como: 'Pregunta cuántos de los suyos vuelven. Llenar una noche con amigos lo hace cualquiera una vez.' },
            { que: 'Sabe quién encaja', como: 'Que te cuente cómo es tu público antes de hablar del suyo. Si no ha venido nunca, que venga primero.' },
            { que: 'Apunta', como: 'Pídele una lista de otra noche, sin apellidos. Se ve enseguida si cuenta o si calcula.' },
            { que: 'Da la cara', como: 'Está en la puerta a la hora mala, no en la barra. Pregúntaselo al portero.' },
          ]} />
          <P>Empieza por una noche floja. Si trae gente un jueves de noviembre, ya sabes lo que hará en Nochevieja. Y deja escrito cuánto se lleva, cuándo y cómo se cuenta: por entradas, por lista o por mesas. Tienes los detalles en <A href="/blog/como-contratar-promotores-discoteca">cómo contratar promotores para una discoteca</A>.</P>
          <Invitacion color={C} titulo="Busca quien conozca tu ciudad" boton="Ver promotores" href="/contratar-promotores" />
        </> },
        { id: 'empiezo', titulo: 'Quiero empezar', Icon: Megaphone, color: '#9A3412', indice: [{ id: 'primer', label: 'Tu primer mes' }], contenido: <>
          <H2 id="primer">Tu primer mes</H2>
          <P>No hace falta tener diez mil seguidores. Hace falta que treinta personas te cojan el teléfono. Empieza por ellas: quién sale los viernes, con quién y a qué hora se vuelve a casa. Eso es una agenda.</P>
          <P>Ofrécete a una sala a la que ya vayas y pide una noche tranquila. Escribe a la gente de una en una, no con un mensaje para todos. Ese día llega antes que ellos, saluda al portero por su nombre y no te vayas hasta que haya entrado el último tuyo.</P>
          <P>Al día siguiente, da las gracias. Casi nadie lo hace. Lo demás está en <A href="/blog/como-ser-promotor-eventos">cómo ser promotor de eventos</A> y en <A href="/blog/como-trabajar-de-rrpp-discoteca">cómo trabajar de RRPP en una discoteca</A>.</P>
          <Invitacion color="#9A3412" titulo="Di en qué ciudad mueves gente" boton="Crear mi perfil" href="/auth?mode=register&role=promotor" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuál es la diferencia entre promotor y RRPP?', a: 'En la práctica se usan casi como sinónimos. El promotor suele centrarse en traer público: vende entradas y mueve el evento. El RRPP, o relaciones públicas, cuida más las listas, las mesas y a los clientes que vuelven.' },
        { q: '¿Un promotor trabaja para una sola sala o para varias?', a: 'Depende del acuerdo. Unos trabajan solo para una discoteca o una marca, y otros reparten a su gente entre varias salas según la noche. Si la sala quiere que sea solo suyo, conviene dejarlo por escrito.' },
        { q: '¿Qué necesita saber un promotor para hacer bien su trabajo?', a: 'Conocer al público de la sala, tener gente que le conteste, y no solo seguidores, llevar bien las listas y el aforo, y entenderse con la puerta la noche del evento.' },
        { q: '¿Se necesita experiencia previa para trabajar como promotor?', a: 'No es imprescindible, pero ayuda tener ya una agenda o haber organizado grupos. Muchas salas prueban a los nuevos en una noche tranquila antes de darles una fecha importante.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuanto-cobra-un-promotor-rrpp">cuánto cobra un promotor o RRPP</A> o con <A href="/blog/promotores-de-eventos-que-hacen">qué promotores hay y para qué sirve cada uno</A>.</>} tag="Promotores"
    >
      <Cifra n="La lista" color={C}>es la herramienta del oficio. Quién viene, con cuántos, a qué hora y cuántos han entrado ya. Lo demás son saludos.</Cifra>
      <P>Un promotor trae gente a una fiesta y responde por ella. <S>Las dos cosas.</S> La primera se ve en Instagram. La segunda pasa a la una y media, en la acera, con diez personas mirándole.</P>
      <H2 id="hace">Qué hace, día a día</H2>
      <Lista color={C} filas={[
        { que: 'Lunes', como: 'Mira cuántos de su lista vinieron de verdad y cuántos no. Escribe a los que faltaron.' },
        { que: 'Martes', como: 'Habla con la sala: quién pincha, qué mesas quedan libres y cuánta gente puede apuntar.' },
        { que: 'Miércoles', como: 'Reparte el cartel. Uno a uno a su gente, y en redes para los demás. Algunos graban y publican como un trabajo aparte.' },
        { que: 'Jueves', como: 'Persigue. «¿Al final cuántos sois?» es la frase que más escribe en su vida.' },
        { que: 'Viernes', como: 'Cierra la lista, se la pasa a la puerta y está allí para arreglar lo que no cuadre.' },
        { que: 'El resto', como: 'Felicita cumpleaños. No es un detalle: el que cumple años trae a ocho.' },
      ]} />
      <FotoGrande foto={foto('promotor-3', 'Dos personas se hacen una foto con el móvil en un bar', '50% 35%')} pie="Si el sábado suben esta foto y dicen dónde están, el promotor ya ha hecho parte del trabajo del viernes que viene." />
      <H2 id="diferencia">Promotor, RRPP y portero</H2>
      <Lista color={C} filas={[
        { que: 'Promotor', como: 'Trae público. Se le mide por cuántos entran o cuántas entradas vende.' },
        { que: 'RRPP de sala', como: 'Cuida a los que ya vienen: listas, mesas y reservas. En muchos sitios es la misma persona.' },
        { que: 'RRPP de marca', como: 'Trabaja para una bebida o una firma, no para la sala. Le importa quién sale en la foto con su producto.' },
        { que: 'El portero', como: 'Controla el acceso, el aforo y la edad. Él decide en la puerta, aunque tu gente esté en la lista.' },
      ]} />
      <H2 id="cobra">Cómo se le paga</H2>
      <P>Lo más habitual es pactar una cantidad por persona o por entrada vendida, un fijo por noche o una mezcla. No hay una tabla pública de esas cifras, así que no te vamos a dar una inventada.</P>
      <P>Sí hay un suelo. {rrppConvenio}. {calleConvenio}, y {CONVENIO.calle.mes} al mes. Se puede leer en el <A href={URL_CONVENIO}>Boletín Oficial del Estado</A>.</P>
    </GuiaRevista>
  );
}
