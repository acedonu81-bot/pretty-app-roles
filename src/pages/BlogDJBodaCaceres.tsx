import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TiraPetalos from '@/components/blog-guia/TiraPetalos';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=3469A&k=ext';
const JERTE = 'https://www.spain.info/es/destino/jerte/';
const UNESCO = 'https://whc.unesco.org/en/list/384';

const path = '/blog/dj-bodas-caceres';
const C = '#14532D';

export default function BlogDJBodaCaceres() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Cáceres: precio 2027, piedra y cerezos" h1="DJ para bodas en Cáceres: cuánto cuesta y cómo sonar entre piedras"
      metaDesc="Cuánto cuesta un DJ para una boda en Cáceres en 2027, cómo montar en la ciudad monumental, qué tirar a la salida y cuándo florecen los cerezos."
      entradilla="En la parte antigua no entra un camión y la piedra lo repite todo. Con poco volumen y bien puesto, suena de maravilla."
      publicada="2026-06-07" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Cáceres' }]}
      foto={fotoCiudad('caceres')!} color={C}
      pieza={<TiraPetalos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Arroz o pétalos' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'salida', label: 'La salida' }, { id: 'sitio', label: 'Ciudad, Trujillo o valle' }, { id: 'cerezos', label: 'Los cerezos' }, { id: 'fechas', label: 'Las fechas' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Hasta dónde llega la furgoneta', como: 'A la ciudad monumental se entra con permiso y a horas contadas. Que pregunte él al sitio.' },
            { que: 'Cómo suena en un patio de piedra', como: 'Altavoces bajos y cerca de la gente. Uno grande en una esquina rebota tres veces.' },
            { que: 'Si pone música a la salida', como: 'Un altavoz con batería en la plaza. La cuenta atrás de los pétalos la da él.' },
            { que: 'Si sube al Jerte', como: 'Está a hora y media. Pregunta por el viaje y por dónde duerme.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Ver DJs en Cáceres" href="/contratar-dj/caceres" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#7C2D12', indice: [{ id: 'piedra', label: 'Baja los graves' }], contenido: <>
          <H2 id="piedra">Baja los graves</H2>
          <P>Entre murallas el grave se queda dando vueltas y tapa las voces. Quítale un poco antes de empezar, no cuando la gente ya se queja. Camina hasta la última mesa y escucha desde allí.</P>
          <P>Y pacta con el fotógrafo la cuenta atrás de la salida. Tres, dos, uno, canción y pétalos. Es tu primer momento de la boda y dura cuatro segundos.</P>
          <Invitacion color="#7C2D12" titulo="Que te escriban las parejas de Cáceres" texto="Tu tarifa, tus sesiones y hasta qué valle subes." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Cáceres?', a: respuestaPrecioBoda('caceres') },
        { q: '¿Se puede tirar arroz a la salida?', a: 'Depende de la iglesia o del ayuntamiento: muchos no lo dejan, porque resbala y hay que barrerlo. Preguntad también por los pétalos. Secos y naturales suelen dar menos problemas.' },
        { q: '¿Cuándo florecen los cerezos del Jerte?', a: 'Unos diez días entre mediados de marzo y principios de abril. Cambia cada año con el frío, así que no se puede fijar una boda para ese día exacto.' },
        { q: '¿Se puede poner música en la ciudad monumental?', a: 'En un patio o un palacio con licencia, sí, hasta la hora que tenga marcada. En la calle hace falta permiso municipal.' },
        { q: '¿Qué mes es mejor para casarse en Cáceres?', a: 'Mayo y septiembre. Junio ya llega a 30 grados y julio a casi 34. En esos dos, la ceremonia empieza cuando el sol se ha ido de la plaza.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/blog/dj-bodas-salamanca">cómo se hace en Salamanca</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Cáceres</H2>
      <PreciosBodaCiudad ciudad="caceres" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de Cáceres con el precio publicado. <S>Si hay que cargar a mano los últimos metros, dilo antes: es media hora más y otra persona.</S></P>
      </PreciosBodaCiudad>
      <H2 id="salida">La salida</H2>
      <P>Lo que se tira decide el tiempo que tenéis para la foto. Un grano de arroz cae a plomo. Un pétalo se frena con el aire y baja dando vueltas.</P>
      <Lista color={C} filas={[
        { que: 'Repartid puñados', como: 'Un cestillo por cada diez invitados. Con un cono por persona, la mitad se lo guarda de recuerdo.' },
        { que: 'En dos filas', como: 'Con pasillo ancho. Si os rodean, el fotógrafo solo ve espaldas.' },
        { que: 'Hacia arriba', como: 'No a la cara. Hay que decirlo, porque siempre hay un primo con puntería.' },
        { que: 'Otra vez', como: 'Salid, parad y volved a salir. Nadie nota que la foto es de la segunda.' },
      ]} />
      <FotoGrande foto={foto('djcac-2', 'Dos torres de Trujillo con nidos de cigüeña, bajo un cielo nublado', '50% 40%')} pie="Trujillo. Las cigüeñas también hacen ruido, y a ellas no se les puede bajar el volumen." />
      <H2 id="sitio">Ciudad, Trujillo o valle</H2>
      <Lista color={C} filas={[
        { que: 'La ciudad monumental', como: 'Es Patrimonio de la Humanidad. Palacios y patios, vecinos cerca y nada clavado en la pared.' },
        { que: 'Trujillo', como: 'La plaza es un teatro. Muchas casas señoriales se alquilan enteras, con sitio para dormir.' },
        { que: 'Dehesas y fincas', como: 'Espacio, encinas y silencio. Llevad luz para el camino: de noche no se ve ni el coche.' },
        { que: 'La Vera y el Jerte', como: 'Agua, sombra y unos grados menos. Poca cobertura, así que la música va guardada.' },
      ]} />
      <P>La parte antigua de Cáceres está en la <A href={UNESCO}>lista de la Unesco</A> desde 1986. Por eso no se cuelga un foco de cualquier sitio: preguntad antes qué se puede sujetar y dónde.</P>
      <H2 id="cerezos">Los cerezos</H2>
      <P>El valle del Jerte <A href={JERTE}>florece a la vez</A> unos diez días, entre la segunda mitad de marzo y principios de abril. Es precioso y está lleno de coches.</P>
      <P>Para una boda es mejor plan la preboda: un martes por la mañana, los dos solos y el fotógrafo con el teléfono pendiente del aviso de floración.</P>
      <H2 id="fechas">Las fechas</H2>
      <P>Septiembre es el mes más cómodo: 28,8 grados de máxima media, 16 de noche y menos de cuatro días de lluvia, según <A href={CLIMA}>AEMET</A>. En mayo hace 23,7, con seis días y medio de agua.</P>
      <P>En julio y agosto la máxima media pasa de 33. Se puede, pero la piedra suelta el calor hasta medianoche. Cena tarde, mucha agua y la pista donde corra el aire.</P>
    </GuiaRevista>
  );
}
