import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LlueveONoLlueve from '@/components/blog-guia/LlueveONoLlueve';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const path = '/blog/dj-bodas-oviedo';
const C = '#166534';

export default function BlogDJBodaOviedo() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Oviedo y Asturias: precio 2027" h1="DJ para bodas en Oviedo y el resto de Asturias: precio y plan para la lluvia"
      metaDesc="Cuánto cuesta un DJ de boda en Oviedo, Gijón y el resto de Asturias en 2027, cuántos días llueve cada mes según AEMET y qué pedirle para no quedarte sin baile."
      entradilla="El prado es verde por algo. Aquí se contrata al DJ con dos sitios en la cabeza: el bonito y el que tiene techo."
      publicada="2026-06-07" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Oviedo' }]}
      foto={foto('oviedo-1', 'Un hórreo asturiano sobre un prado muy verde', '55% 55%')} color={C}
      pieza={<LlueveONoLlueve articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Os llueve?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'planb', label: 'El plan B del baile' }, { id: 'donde', label: 'Oviedo, Gijón, costa y montaña' }, { id: 'gaita', label: 'Gaita y DJ' }]}
      pregunta="¿Te casas o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'mensaje', label: 'Qué escribirle al DJ' }], contenido: <>
          <H2 id="mensaje">Qué escribirle al DJ</H2>
          <P>Con cuatro datos te puede dar un precio cerrado a la primera:</P>
          <Lista color={C} filas={[
            { que: 'Fecha y sitio', como: 'El nombre de la finca, no «cerca de Llanes». Entre dos casonas del mismo concejo puede haber media hora de curvas.' },
            { que: 'Las dos pistas', como: 'Dónde se baila si hace bueno y dónde si llueve. Con metros y con foto de los enchufes.' },
            { que: 'Hora de acabar', como: 'La que os ha dicho la finca, por escrito. Si hay vecinos, también el volumen.' },
            { que: 'La espicha', como: 'Si hay sidra antes del banquete, dilo. Es otra hora larga de música y suele ser en otro sitio.' },
          ]} />
          <Invitacion color={C} titulo="Di la fecha y el concejo" texto="Te contestan los DJs que pueden ir ese día, con su precio." boton="Buscar DJ en Asturias" href="/contratar-dj/oviedo" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'asturias', label: 'Trabajar bodas en Asturias' }], contenido: <>
          <H2 id="asturias">Trabajar bodas en Asturias</H2>
          <P>Lleva siempre una carpa pequeña para la mesa y alargadores para exterior. No porque te lo pidan, sino porque el día que haga falta serás el único que la tenga, y eso se cuenta en la siguiente boda.</P>
          <P>Pon en tu perfil hasta dónde vas: Oviedo, Gijón y Avilés están a un paso, pero Taramundi o Cabrales son otra tarde de coche. Quien lo ve claro escribe; quien duda, no.</P>
          <Invitacion color="#1E3A8A" titulo="Que te encuentren desde Vegadeo hasta Llanes" texto="Tu zona, tu tarifa y tus sesiones para que las escuchen antes de escribirte." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Oviedo?', a: respuestaPrecioBoda('oviedo') },
        { q: '¿Cuesta lo mismo en Gijón o en Avilés?', a: 'La tarifa del DJ, sí. Lo que puede cambiar es el desplazamiento, y entre las tres ciudades hay menos de media hora de coche. Se nota más si la finca está en la costa oriental o en la montaña.' },
        { q: '¿Qué mes llueve menos para casarse en Asturias?', a: 'Julio. En Oviedo salen unos 7 días de lluvia de 31, según los valores normales de AEMET. Agosto y septiembre van detrás, con unos 8. En abril y mayo son 12.' },
        { q: '¿Se puede poner el equipo del DJ al aire libre?', a: 'Sí, si va cubierto por arriba y con los cables levantados del suelo. En la hierba mojada nada de regletas de casa: hacen falta alargadores de exterior y una toma con diferencial.' },
        { q: '¿El DJ puede coordinarse con un gaitero?', a: 'Sí, y es lo normal. El gaitero toca sin enchufar y el DJ solo tiene que saber cuándo entra y cuándo acaba para no pisarlo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A> o con <A href="/blog/musica-para-bodas-guia">la música de toda la boda</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Oviedo</H2>
      <PreciosBodaCiudad ciudad="oviedo" grande>
        <P>No damos una media de Asturias porque todavía no hay bastantes DJs de aquí que publiquen su tarifa. Es la de toda España. <S>Desconfía de quien te dé una cifra exacta sin decir de dónde sale</S>.</P>
      </PreciosBodaCiudad>
      <H2 id="planb">El plan B del baile</H2>
      <P>Las fincas asturianas ya cuentan con la lluvia: carpa, pajar arreglado, salón. El banquete está resuelto. Lo que se olvida es la música, y se descubre a las once de la noche con los altavoces en el prado.</P>
      <Lista color={C} filas={[
        { que: 'Quién decide', como: 'Una persona, no veinte. Y a una hora: si a las seis está negro, se monta dentro. A las diez ya no hay tiempo.' },
        { que: 'Dos montajes', como: 'Pregunta si mover el equipo entra en el precio. Lo barato es dejar la fiesta bajo techo desde el principio y usar fuera un altavoz de batería para el cóctel.' },
        { que: 'El ruido de la carpa', como: 'Lloviendo fuerte sobre lona no se oye un brindis. Hay que tener el micro abierto y a mano.' },
        { que: 'El suelo', como: 'Hierba mojada y tacones no bailan. Una tarima, aunque sea de cuatro por cuatro, salva la noche.' },
      ]} />
      <H2 id="donde">Oviedo, Gijón, costa y montaña</H2>
      <Lista color={C} filas={[
        { que: 'Oviedo', como: 'Hoteles y palacios del centro. Techo seguro y corriente de sobra. A cambio, vecinos encima: pregunta si hay limitador de sonido.' },
        { que: 'Gijón y Avilés', como: 'Muchas bodas con vistas al mar. El viento se lleva la música y tumba los focos. El altavoz, siempre de espaldas a él.' },
        { que: 'Costa oriental', como: 'De Villaviciosa a Llanes, casonas con prado. Es donde más falta hace mirar el plan de lluvia, porque la foto está fuera.' },
        { que: 'Montaña', como: 'Cangas, Ponga, Somiedo. Precioso y con poca cobertura. Que el DJ lleve la música descargada, no en una lista de internet.' },
      ]} />
      <FotoGrande foto={foto('oviedo-4', 'Una procesión con gaiteros pasa junto a un hórreo en Corao, Cangas de Onís', '50% 55%')} pie="Gaiteros en Corao, en Cangas de Onís. No necesitan enchufe." />
      <H2 id="gaita">Gaita y DJ, por este orden</H2>
      <P>La gaita queda mejor en la salida de la iglesia y en la entrada al banquete. Suena muy fuerte y no se puede bajar, así que dentro de un salón cansa pronto.</P>
      <P>El truco es que el DJ recoja lo que deja el gaitero: última pieza, un segundo de silencio y la primera canción del baile a todo volumen. Son diez segundos y es de lo que habla la gente al día siguiente.</P>
    </GuiaRevista>
  );
}
