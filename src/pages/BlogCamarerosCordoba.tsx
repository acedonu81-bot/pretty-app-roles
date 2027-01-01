import { Users, Wallet } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QueVinoLeSirves from '@/components/blog-guia/QueVinoLeSirves';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { respuestaComparar, respuestaOficio } from '@/data/preciosOficios';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=5402&k=and';
const VINOS = 'https://www.montillamoriles.es/vinos/';

const path = '/blog/camareros-eventos-cordoba';
const C = '#9A3412';

export default function BlogCamarerosCordoba() {
  return (
    <GuiaRevista
      path={path} titulo="Camareros para eventos en Córdoba: precio 2027" h1="Camareros para eventos en Córdoba: cuánto cuestan y qué deben saber"
      metaDesc="Cuánto cobra un camarero de eventos en Córdoba en 2027, cuántos hacen falta para servir en un patio y por qué mayo hay que reservarlo con meses."
      entradilla="En Córdoba te van a pedir un fino. Mira si sabrías con qué servirlo y luego vemos los precios."
      publicada="2026-03-20" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Camareros"
      migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Córdoba' }]}
      foto={foto('camcor-1', 'Un patio de Córdoba con paredes encaladas, una puerta azul y una pared cubierta de flores', '40% 60%')} color={C}
      pieza={<QueVinoLeSirves articulo={path} />}
      indice={[{ id: 'pieza', label: 'Plato y copa' }, { id: 'precio', label: 'Cuánto cuestan' }, { id: 'patio', label: 'Servir en un patio' }, { id: 'mayo', label: 'Mayo entero' }, { id: 'calor', label: 'Con casi 37 grados' }]}
      pregunta="¿Buscas camareros o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco camareros', Icon: Users, color: C, indice: [{ id: 'pedir', label: 'Qué contarles' }], contenido: <>
          <H2 id="pedir">Qué contarles</H2>
          <Lista color={C} filas={[
            { que: 'Cuántos sois y si es de pie', como: 'Un cóctel en un patio y una cena sentada no llevan la misma gente.' },
            { que: 'Hasta dónde llega la furgoneta', como: 'En la Judería hay calles donde no cabe. Di los metros que hay que andar con las cajas.' },
            { que: 'Quién pone el hielo', como: 'En verano se va el doble. Que quede claro quién lo trae y dónde se guarda.' },
            { que: 'La carta de vinos', como: 'Mándasela unos días antes. Con dos frases por vino, contestan sin ir a preguntar.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántos sois" texto="Quien esté libre te contesta con su precio." boton="Ver camareros en Córdoba" href="/contratar-camareros/cordoba" />
        </> },
        { id: 'soy', titulo: 'Trabajo de camarero', Icon: Wallet, color: '#1D4ED8', indice: [{ id: 'venencia', label: 'Aprender de vinos' }], contenido: <>
          <H2 id="venencia">Lo que te diferencia aquí</H2>
          <P>Saber de Montilla-Moriles te pone por delante. No hace falta ser sumiller: qué es cada uno, con qué va y a qué temperatura sale.</P>
          <P>Si además sabes escanciar con venencia, dilo lo primero y enseña un vídeo. Para una boda o una visita de empresa, eso se contrata aparte.</P>
          <Invitacion color="#1D4ED8" titulo="Que te llamen en mayo" texto="Tu experiencia, tu tarifa y los días que puedes." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un camarero de eventos en Córdoba?', a: respuestaOficio('camareros', 'Córdoba') },
        { q: '¿Cuántos camareros necesito para 100 invitados?', a: 'Para un cóctel de pie, cinco o seis, con uno en la barra. Para una cena en mesa, ocho o nueve. En un patio con escalones o con la cocina en otra planta, suma uno.' },
        { q: '¿Cobran distinto que en otras ciudades?', a: respuestaComparar('Córdoba') },
        { q: '¿A qué temperatura se sirve un fino?', a: 'Muy frío, entre 5 y 7 grados. Un amontillado o un palo cortado, entre 12 y 14. Son las del Consejo de Jerez, que cría los mismos tipos de vino.' },
        { q: '¿Cuándo hay que reservar para mayo?', a: 'En enero o febrero. Cruces, patios, feria, bodas y comuniones caen en las mismas semanas y son los mismos camareros.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuantos-camareros-necesito-para-mi-boda">cuántos camareros necesitas</A> o mira <A href="/contratar-camareros/cordoba">los camareros de Córdoba</A>.</>}
    >
      <H2 id="precio">Cuánto cuestan los camareros en Córdoba</H2>
      <PreciosOficio oficio="camareros" ciudad="Córdoba" grande />
      <P>Son tarifas de toda España, porque aún no hay bastantes de Córdoba publicadas. <S>Cuenta también las horas de montar y recoger, que en un patio son más.</S></P>
      <H2 id="patio">Servir en un patio</H2>
      <Lista color={C} filas={[
        { que: 'El suelo', como: 'Chino cordobés, macetas y un pozo en medio. Bandejas pequeñas y zapato plano con suela de goma.' },
        { que: 'El paso', como: 'Muchos patios tienen una sola puerta. Por ahí entra el invitado y sale la bandeja: pon un camarero fijo en la entrada.' },
        { que: 'El eco', como: 'Entre cuatro paredes, cien personas suenan como doscientas. El equipo se coloca para verse, no para llamarse.' },
        { que: 'Las plantas', como: 'No se apoya nada en los arriates ni se vacían cubiteras en las macetas. Parece obvio hasta la una de la mañana.' },
      ]} />
      <FotoGrande foto={foto('camcor-2', 'Un camarero deja una bandeja con varios platos en un soporte plegable, en una terraza', '50% 60%')} pie="Un soporte plegable en cada esquina ahorra media noche de viajes a cocina." />
      <H2 id="mayo">Mayo entero</H2>
      <P>Cruces, patios y feria seguidos, con las comuniones y las bodas encima. Es el mes en el que falta gente de sala en toda la ciudad.</P>
      <P>Si tu fecha cae ahí, reserva al equipo antes que el menú. Y si puedes mover el día, un viernes de junio te lo pone mucho más fácil.</P>
      <H2 id="calor">Con casi 37 grados</H2>
      <P>La máxima media en Córdoba es de 36,9 grados en julio y de 36,5 en agosto, según <A href={CLIMA}>AEMET</A>. En mayo ronda los 27. Un evento de verano aquí empieza a las nueve y media de la noche.</P>
      <Lista color={C} filas={[
        { que: 'Agua antes que vino', como: 'Una mesa con agua fría en la entrada. La gente llega andando desde donde ha podido aparcar.' },
        { que: 'El vino, en tandas', como: 'Las copas de fino se sirven a medias y se rellenan. Llena se calienta antes de que la acaben.' },
        { que: 'Relevos', como: 'Diez minutos a la sombra cada hora para quien monta por la tarde. Y camisa de repuesto.' },
      ]} />
      <P>En la bodega y en la mesa, los <A href={VINOS}>vinos de Montilla-Moriles</A> son media conversación. Un equipo que sabe hablar de ellos se nota más que un centro de flores.</P>
    </GuiaRevista>
  );
}
