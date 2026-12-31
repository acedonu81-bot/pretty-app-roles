import { Headphones, Search } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import NoEntresEnRojo from '@/components/blog-guia/NoEntresEnRojo';
import { foto } from '@/components/blog-guia/fotos';

const AEDYP = 'https://aedyp.es/decalogo/';
const RUIDO = 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-4414';

const path = '/blog/codigo-buenas-practicas-dj';
const C = '#BE123C';

export default function BlogCodigoBuenasPracticasDJ() {
  return (
    <GuiaRevista
      path={path} titulo="Código de buenas prácticas del DJ: diez normas para 2027" h1="Código de buenas prácticas del DJ"
      metaDesc="Diez normas para trabajar bien como DJ: ganancia, música legal, facturas, respeto a los compañeros y el ruido que permite la ley. Con el decálogo de AEDYP."
      entradilla="Diez normas que nadie te cuenta hasta que te dejan de llamar. La primera se oye."
      publicada="2026-10-06" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'DJs', href: '/contratar-dj' }, { nombre: 'Buenas prácticas' }]}
      foto={foto('codigodj-1', 'Las manos de un DJ en los mandos, con luz rosa', '50% 45%')} color={C}
      pieza={<NoEntresEnRojo articulo={path} />}
      indice={[{ id: 'pieza', label: 'No entres en rojo' }, { id: 'normas', label: 'Las diez normas' }, { id: 'ruido', label: 'El ruido, en números' }, { id: 'decalogo', label: 'El decálogo de AEDYP' }, { id: 'mal', label: 'Lo que te cierra puertas' }]}
      pregunta="¿Pinchas o contratas?"
      caminos={[
        { id: 'pincho', titulo: 'Soy DJ', Icon: Headphones, color: C, indice: [{ id: 'antes', label: 'Antes de salir de casa' }], contenido: <>
          <H2 id="antes">Antes de salir de casa</H2>
          <P>Dos pendrives iguales, los cascos, un cable de repuesto y el teléfono del encargado. Y la hora a la que empieza el siguiente DJ, que es la hora a la que acabas tú.</P>
          <P>Si te surge algo y no puedes ir, avisa en cuanto lo sepas y propón a otro que pinche lo mismo. Se perdona una baja. No se perdona enterarse a las nueve.</P>
          <Invitacion color={C} titulo="Que se vea cómo trabajas" texto="Un perfil con tus sesiones, tu tarifa y tus reseñas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
        { id: 'contrato', titulo: 'Contrato a un DJ', Icon: Search, color: '#1D4ED8', indice: [{ id: 'notar', label: 'En qué se nota' }], contenido: <>
          <H2 id="notar">En qué se nota un buen DJ</H2>
          <P>En lo que pregunta. Si quiere saber a qué hora puede montar, qué enchufes hay, quién lleva el sonido y qué música no quieres oír, vas bien. Si solo pregunta cuánto pagas, sigue buscando.</P>
          <P>Dale tú también lo suyo: algo de cenar, agua y un sitio donde dejar las cosas.</P>
          <Invitacion color="#1D4ED8" titulo="Di qué celebras y cuándo" texto="Te contestan los DJs que tienen la fecha libre." boton="Ver DJs" href="/contratar-dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Qué es el código de buenas prácticas del DJ?', a: 'Un acuerdo sobre cómo trabajar bien: música legal, cuidar el equipo que no es tuyo, respetar a los compañeros y cumplir con Hacienda. En España, la asociación AEDYP tiene publicado un decálogo para sus socios. No es una ley.' },
        { q: '¿Por qué no hay que entrar en rojo?', a: 'Porque la mesa recorta la onda y el sonido se rompe. No suena más fuerte, suena peor, y obliga al técnico a bajarte para proteger los altavoces.' },
        { q: '¿Un DJ puede pinchar música descargada?', a: 'La música tiene que estar comprada o venir de un servicio que permita usarla en público. Las canciones de una cuenta personal de streaming no sirven para trabajar. La licencia por poner música en el local la gestiona quien lo lleva o quien organiza.' },
        { q: '¿A qué volumen puede trabajar un DJ?', a: 'La ley fija el límite para los trabajadores en 87 decibelios de media en la jornada, contando con la protección. Desde 80 la empresa ya tiene que ofrecer tapones. En una cabina es fácil pasarse, así que lleva los tuyos.' },
        { q: '¿Hay que hacer factura por un bolo?', a: 'Sí, o que te contraten y te den de alta. Cobrar en mano te deja sin nada si te haces daño montando o si no te pagan.' },
      ]}
      sigue={<>Sigue con <A href="/blog/contrato-dj-que-debe-incluir">qué tiene que llevar el contrato</A> o mira <A href="/blog/darse-de-alta-como-dj-autonomo">cómo darse de alta como DJ</A>.</>}
    >
      <H2 id="normas">Las diez normas</H2>
      <Lista color={C} filas={[
        { que: '1. Fuera del rojo', como: 'La luz naranja, de vez en cuando. La roja, nunca. Si falta volumen, se pide al técnico.' },
        { que: '2. El warm up calienta', como: 'Si abres, no pongas el tema de las tres a las once. La pista llena se la dejas al siguiente, y el siguiente se acuerda.' },
        { que: '3. Acaba a tu hora', como: 'Deja el último tema puesto, baja la ganancia de tus canales y ayuda a entrar al que viene.' },
        { que: '4. No toques lo de otro', como: 'Ni los cables, ni los ajustes de la mesa, ni la copa. Si necesitas cambiar algo, pregunta.' },
        { que: '5. Música pagada', como: 'Comprada o de un servicio para DJs. Suena mejor y el autor cobra.' },
        { que: '6. Llega con margen', como: 'Montar una hora antes de que entre gente. Un cable que falla necesita veinte minutos, no cinco.' },
        { que: '7. Saluda al técnico', como: 'Por su nombre. Es quien decide cómo suenas.' },
        { que: '8. Factura', como: 'O contrato. Si a ti te da igual, piensa en el que viene detrás y pide lo mismo.' },
        { que: '9. No hables mal de nadie', como: 'En este oficio todos se conocen, y lo que dices en una cabina llega a la siguiente antes que tú.' },
        { que: '10. Sereno', como: 'Una copa, si quieres, al acabar. Con dos ya mezclas peor y crees que mezclas mejor.' },
      ]} />
      <FotoGrande foto={foto('codigodj-3', 'Una mano ajusta un mando de la mesa de mezclas, con luz azul', '45% 50%')} pie="El mando de ganancia iguala un tema con otro. Para subir la sala está el técnico." />
      <H2 id="ruido">El ruido, en números</H2>
      <Cifra n="87 dB" color={C}>El límite de ruido para quien trabaja, de media en la jornada y contando con los tapones. Lo fija <A href={RUIDO}>el Real Decreto 286/2006</A>.</Cifra>
      <P>La misma norma obliga a la empresa a dar protectores desde 80 decibelios y a que se usen desde 85. <S>Un pitido en los oídos al llegar a casa es un aviso.</S> Unos tapones de músico bajan el volumen y dejan oír la mezcla.</P>
      <H2 id="decalogo">El decálogo de AEDYP</H2>
      <P>La asociación española de DJs y productores publica <A href={AEDYP}>su propio decálogo</A>. Resumido: usar música legal, conocer los derechos de lo que pinchas, registrar tus temas, cuidar el equipo prestado, respetar a los compañeros y al personal, pagar impuestos, no trabajar en negro, higiene, ir en condiciones y seguir aprendiendo.</P>
      <P>Es para sus socios, pero ellos mismos lo proponen para todo el mundo de la música. Léelo entero: son cinco minutos.</P>
      <H2 id="mal">Lo que te cierra puertas</H2>
      <P>Vaciar una pista para enseñar lo que sabes. Quejarte del equipo por el micro. Pedir más dinero la misma noche. Traer a ocho amigos a la cabina. Irte sin despedirte del encargado.</P>
      <P>Ninguna sale en un contrato. Todas se cuentan.</P>
    </GuiaRevista>
  );
}
