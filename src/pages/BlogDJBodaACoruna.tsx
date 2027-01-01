import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import ElVientoEnElMicro from '@/components/blog-guia/ElVientoEnElMicro';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=1387&k=gal';

const path = '/blog/dj-bodas-a-coruna';
const C = '#155E75';

export default function BlogDJBodaACoruna() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en A Coruña: precio 2027 y qué hacer con el viento" h1="DJ para bodas en A Coruña: cuánto cuesta y cómo se pelea con el viento"
      metaDesc="Cuánto cuesta un DJ para una boda en A Coruña en 2027, cómo evitar que el viento se coma la ceremonia y qué cambia entre un pazo, la costa y la ciudad."
      entradilla="En A Coruña el viento viene sin invitación. Escucha lo que le hace a una lectura y cómo se arregla."
      publicada="2026-06-03" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en A Coruña' }]}
      foto={fotoCiudad('coruna')!} color={C}
      pieza={<ElVientoEnElMicro articulo={path} />}
      indice={[{ id: 'pieza', label: 'El viento en el micro' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'ceremonia', label: 'La ceremonia fuera' }, { id: 'sitio', label: 'Pazo, costa o ciudad' }, { id: 'lluvia', label: 'Si llueve' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Qué micro lleva para fuera', como: 'Quieres oír «con funda». Y cuántos: uno para quien oficia y otro para quien lee.' },
            { que: 'Si hace ceremonia y fiesta', como: 'Son dos equipos en dos sitios. Pregunta si monta los dos o si hay que moverlo con los invitados delante.' },
            { que: 'Cómo sujeta los altavoces', como: 'Un trípode con una racha se cae. Pesos en la base o altavoz al suelo.' },
            { que: 'Hasta dónde va', como: 'De la ciudad a la Costa da Morte hay hora y pico. Cierra el viaje en el precio.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Los DJs que pueden ir te contestan con su precio." boton="Pedir precio a DJs" href="/pedir" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#9A3412', indice: [{ id: 'maleta', label: 'La maleta del norte' }], contenido: <>
          <H2 id="maleta">La maleta del norte</H2>
          <P>Dos fundas de pelo, cinta americana, bridas, una lona y cuatro pesos. Cabe en una bolsa y te salva tres bodas al año.</P>
          <P>Prueba el micro donde va a estar quien lee, de cara al viento, no donde estás tú. Y corta los graves de la voz: por debajo de cien hercios ahí solo hay soplido.</P>
          <Invitacion color="#9A3412" titulo="Que te escriban las parejas de A Coruña" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en A Coruña?', a: respuestaPrecioBoda('a-coruna') },
        { q: '¿Cómo se evita el ruido del viento en la ceremonia?', a: 'Con una funda de pelo en el micro, de espaldas al viento y cerca de la boca. Subir el volumen no sirve: sube también el ruido.' },
        { q: '¿Qué probabilidad hay de que llueva en verano?', a: 'En julio y en agosto llueve de media algo más de 5 días al mes, según AEMET. En mayo son 11 y en octubre, casi 13. Con lona o sala reservada se duerme mejor.' },
        { q: '¿Cuántas horas se contratan?', a: 'Lo normal son seis de fiesta. Si queréis música en la ceremonia y en el cóctel, serán nueve o diez, y conviene cerrarlo desde el principio.' },
        { q: '¿Con cuánta antelación se reserva?', a: 'Para un sábado de junio a septiembre, entre seis meses y un año. Para un viernes o para el invierno, con dos o tres meses se encuentra.' },
      ]}
      sigue={<>Sigue con <A href="/blog/dj-bodas-santiago">cómo suena una boda entre piedra, en Santiago</A> o mira <A href="/blog/dj-bodas-vigo">la guía de Vigo</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en A Coruña</H2>
      <PreciosBodaCiudad ciudad="a-coruna" grande>
        <P>Son tarifas de toda España, porque todavía no hay bastantes DJs de A Coruña con el precio publicado. <S>Compara siempre con las mismas horas y con el mismo equipo.</S></P>
      </PreciosBodaCiudad>
      <H2 id="ceremonia">La ceremonia fuera</H2>
      <Lista color={C} filas={[
        { que: 'De cara a tierra', como: 'Que quien lee dé la espalda al mar. El cuerpo tapa el viento y detrás quedan las fotos buenas.' },
        { que: 'Los votos, en cartulina', como: 'Un folio se dobla y tiembla. Una tarjeta gruesa se sujeta con una mano.' },
        { que: 'El micro, cerca', como: 'A cuatro dedos de la boca. Que alguien se lo enseñe a quien lee antes de empezar, no delante de todos.' },
        { que: 'La música, corta', como: 'Entrada, firmas y salida. Entre medias, silencio y mar.' },
      ]} />
      <FotoGrande foto={foto('djcor-2', 'Una ceremonia al anochecer bajo una carpa abierta, con los novios al fondo frente al mar', '50% 60%')} pie="Una carpa abierta quita la lluvia, pero no el viento. Pide laterales que se puedan bajar." />
      <H2 id="sitio">Pazo, costa o ciudad</H2>
      <Lista color={C} filas={[
        { que: 'Un pazo', como: 'En las Mariñas o hacia Betanzos. Muros que paran el viento y una instalación eléctrica con años: pregunta cuánta luz hay.' },
        { que: 'La costa', como: 'De Sada a Malpica. Las mejores vistas y las peores rachas. El altavoz, pegado a una pared y mirando a la gente.' },
        { que: 'La ciudad', como: 'Salones y hoteles con limitador de sonido. El volumen no lo decide el DJ, así que pregunta a qué hora baja.' },
      ]} />
      <H2 id="lluvia">Si llueve</H2>
      <P>En A Coruña llueve de media 5,5 días en julio y 5,7 en agosto, según <A href={CLIMA}>AEMET</A>. Pocos, pero nadie te dice cuáles. Y la máxima media de agosto no llega a 23 grados: por la noche se baila con chaqueta.</P>
      <P>Elegid el plan de dentro el mismo día que elegís el de fuera, y poned una hora para decidir. A las doce del mediodía se mira el cielo y ya no se cambia más.</P>
    </GuiaRevista>
  );
}
