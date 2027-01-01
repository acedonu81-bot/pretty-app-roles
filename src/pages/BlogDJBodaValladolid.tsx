import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import BajaALaBodega from '@/components/blog-guia/BajaALaBodega';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=2422&k=cle';
const MUCIENTES = 'https://www.terranostrum.es/actividades/valladolid/bodega-aula-de-interpretacion-del-vino-mucientes';

const path = '/blog/dj-bodas-valladolid';
const C = '#5B1B2E';

export default function BlogDJBodaValladolid() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Valladolid: precio 2027 y bodegas" h1="DJ para bodas en Valladolid: cuánto cuesta y qué pasa en una bodega"
      metaDesc="Cuánto cuesta un DJ para una boda en Valladolid en 2027, qué le pasa a la música en una bodega excavada y cómo montar en Ribera, Rueda y Cigales."
      entradilla="Casarse en una bodega es precioso hasta que se corta la música. Baja tú primero."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Valladolid' }]}
      foto={fotoCiudad('valladolid')!} color={C}
      pieza={<BajaALaBodega articulo={path} />}
      indice={[{ id: 'pieza', label: 'Baja a la bodega' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'bodega', label: 'Montar bajo tierra' }, { id: 'sitio', label: 'Ribera, Rueda o ciudad' }, { id: 'frio', label: 'La noche refresca' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Si lleva la música guardada', como: 'No basta con que tenga buena conexión en casa. Que te diga que la lleva en el ordenador y en un disco de repuesto.' },
            { que: 'Si ha bajado a esa bodega', como: 'Una escalera estrecha decide qué altavoces caben. Si no ha ido, que vaya o que pida fotos con medidas.' },
            { que: 'Cuántos altavoces pone', como: 'En una galería larga, cuatro pequeños repartidos. Dos grandes en una punta dejan sorda a la primera mesa.' },
            { que: 'Quién le da paso con la cena', como: 'En las bodegas manda la cocina. Que tenga el teléfono del maître, no solo el vuestro.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#3F5212', indice: [{ id: 'baja', label: 'Antes de bajar los bultos' }], contenido: <>
          <H2 id="baja">Antes de bajar los bultos</H2>
          <P>Baja con las manos vacías. Cuenta escalones, mide la puerta más estrecha y busca el enchufe. Después decides qué sacas de la furgoneta.</P>
          <P>Haz la prueba de cobertura abajo, con la bodega cerrada. Y avisa a la pareja de que el pago con el móvil tampoco irá: mejor arreglarlo arriba.</P>
          <Invitacion color="#3F5212" titulo="Que te escriban las parejas de Valladolid" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Valladolid?', a: respuestaPrecioBoda('valladolid') },
        { q: '¿Se puede poner música en una bodega subterránea?', a: 'Sí, si la bodega lo permite. Hay que llevar la música guardada, altavoces pequeños repartidos y mirar dónde está el enchufe. Preguntad también cuánta gente cabe y por dónde se sale.' },
        { q: '¿Por qué se corta la música en una bodega?', a: 'Porque la piedra y la tierra paran la señal del móvil. Si el DJ tira de internet, se queda sin canciones. Con los archivos en el ordenador no pasa nada.' },
        { q: '¿Qué mes es mejor para casarse en Valladolid?', a: 'Septiembre, si os gusta la viña con hoja: máxima media de 25,6 grados y poca lluvia. Pero es vendimia y las bodegas andan con trabajo, así que reservad antes que nadie.' },
        { q: '¿Hace falta calefacción en verano?', a: 'Calefacción no, pero sí un plan. En julio la mínima media es de 14 grados. Una estufa en la zona de barra y unas mantas bastan.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-salamanca">cómo se hace en Salamanca</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Valladolid</H2>
      <PreciosBodaCiudad ciudad="valladolid" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Valladolid con el precio publicado. <S>Si hay que bajar el equipo por una escalera, dilo al pedir precio: es una persona más.</S></P>
      </PreciosBodaCiudad>
      <H2 id="bodega">Montar bajo tierra</H2>
      <P>El Aula del Vino de Mucientes, por ejemplo, es una bodega tradicional que <A href={MUCIENTES}>baja hasta los diez metros</A>. Ahí abajo un teléfono es una linterna. Todo lo que necesite internet se prepara arriba.</P>
      <Lista color={C} filas={[
        { que: 'La música', como: 'Guardada en el ordenador y copiada en un disco. También la canción que pidió la tía esa misma mañana.' },
        { que: 'El sonido', como: 'La piedra devuelve los graves. Se baja el grave y se suben las voces, o nadie entiende el brindis.' },
        { que: 'La corriente', como: 'Muchas galerías tienen una sola línea para todo. Luces de bajo consumo y que nadie enchufe la cafetera al lado.' },
        { que: 'La humedad', como: 'El equipo se deja abajo una hora antes de encender. Así no se empaña por dentro al pasar del calor al frío.' },
        { que: 'La gente', como: 'Pregunta cuántos caben de pie y por dónde se sale. Para bailar ciento cincuenta, mejor la nave de arriba.' },
      ]} />
      <FotoGrande foto={foto('djvll-2', 'Cerro de tierra con las puertas de varias bodegas excavadas y un camino delante', '50% 55%')} pie="Bodegas de San Román de la Hornija, en Valladolid. La puerta mide lo que mide: cuenta con ello para los altavoces." />
      <H2 id="sitio">Ribera, Rueda o ciudad</H2>
      <Lista color={C} filas={[
        { que: 'Peñafiel y la Ribera', como: 'Bodegas modernas con sala propia y a veces con lista cerrada de proveedores. Pregunta si puede entrar vuestro DJ.' },
        { que: 'Rueda y Cigales', como: 'Casas de labranza y bodegas familiares. Hay más libertad y menos enchufes.' },
        { que: 'Castillos y palacios', como: 'Patio de piedra y vecinos cerca. Pide por escrito la hora a la que se baja la música.' },
        { que: 'Valladolid capital', como: 'Hoteles con sonido propio. Que el DJ lo pruebe el día antes y traiga el suyo en la furgoneta.' },
      ]} />
      <H2 id="frio">La noche refresca</H2>
      <P>En julio se llega a 30,7 grados de máxima media y se baja a 14 de madrugada, según <A href={CLIMA}>AEMET</A>. Quien vino en tirantes a las seis está buscando una chaqueta a la una.</P>
      <P>Aprovéchalo: cuando refresca, la gente se junta y baila. Mete la pista dentro antes de que se vayan al coche a por el abrigo, porque muchos ya no vuelven.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Julio es el mes más seco, con 2 días de lluvia. Mayo es el más traicionero de los buenos: casi 8. En enero hay niebla 10 días de media, y eso retrasa a los que vienen por carretera.</P>
      <P>Entre finales de septiembre y octubre coincide la vendimia. Las fotos salen mejor que nunca y la bodega tiene tractores entrando: cerrad con ellos dónde se aparca.</P>
    </GuiaRevista>
  );
}
