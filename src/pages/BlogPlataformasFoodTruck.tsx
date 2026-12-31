import { Truck, UtensilsCrossed } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LoQueCuestaCadaEvento from '@/components/blog-guia/LoQueCuestaCadaEvento';
import TablaOpciones from '@/components/blog-guia/TablaOpciones';
import { foto } from '@/components/blog-guia/fotos';

/* Costes leídos en la información pública de cada web en septiembre de 2026.
   El portal de bodas no se nombra: es competencia (27 dic 2026). */
const path = '/blog/donde-publicar-food-truck-eventos';
const C = '#B45309';

export default function BlogPlataformasFoodTruck() {
  return (
    <GuiaRevista
      path={path} titulo="Dónde publicar tu food truck para conseguir eventos (2027)" h1="Dónde publicar tu food truck para conseguir eventos (2027)"
      metaDesc="Dónde anunciar un food truck para que te llamen de bodas y empresas: qué cobra cada sitio, si pagas por contacto o por mes, y cómo saber si te sale a cuenta."
      entradilla="Anunciarte cuesta dinero en todas partes. La pregunta es si pagas por aparecer o por cada persona que pregunta y luego se va con otro."
      publicada="2026-09-24" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Food trucks', href: '/contratar-food-truck' }, { nombre: 'Dónde publicarte' }]}
      foto={foto('publicartruck-1', 'Food truck blanco en un mercado de comida al aire libre, con mesas llenas y un muro pintado', '50% 50%')} color={C}
      pieza={<LoQueCuestaCadaEvento articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuánto te cuesta cada evento?' }, { id: 'sitios', label: 'Dónde publicarte' }, { id: 'mirar', label: 'Qué mirar antes de pagar' }]}
      pregunta="¿Tienes el camión o lo buscas?"
      caminos={[
        { id: 'tengo', titulo: 'Tengo un food truck', Icon: Truck, color: C, indice: [{ id: 'anuncio', label: 'Un anuncio que da de comer' }], contenido: <>
          <H2 id="anuncio">Un anuncio que da de comer</H2>
          <Lista color={C} filas={[
            { que: 'La primera foto', como: 'La comida en la mano de alguien. El camión bonito va la segunda.' },
            { que: 'Cuánta gente por hora', como: 'Es lo que le preocupa a quien organiza, y casi nadie lo pone. «Sirvo a ochenta a la hora» vale más que tres adjetivos.' },
            { que: 'Lo que necesitas', como: 'Metros, enchufe y agua. El que no lo tenga ya no te escribe, y os ahorráis los dos la llamada.' },
            { que: 'Desde cuánto', como: 'Un mínimo por salir. Espanta a los que querían veinte hamburguesas, que era justo lo que querías.' },
          ]} />
          <Invitacion color={C} titulo="Ponte donde ya buscan DJ y camareros" texto="Quien monta una fiesta y busca música también te ve a ti." boton="Crear mi perfil" href="/auth?mode=register&role=food-truck" />
        </> },
        { id: 'busco', titulo: 'Busco un food truck', Icon: UtensilsCrossed, color: '#0F766E', indice: [{ id: 'donde', label: 'Dónde mirar' }], contenido: <>
          <H2 id="donde">Dónde mirar</H2>
          <P>Escribe a tres de tu provincia con lo mismo: día, sitio, cuántos sois y si hay enchufe. El que te pregunte por el suelo y por la entrada ha hecho esto antes. El que solo te mande el menú, a lo mejor no.</P>
          <P>Y prueba la comida. Casi todos están en algún mercado algún fin de semana.</P>
          <Invitacion color="#0F766E" titulo="Pregunta por tu fecha" boton="Ver food trucks" href="/contratar-food-truck" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta anunciar un food truck en XPEAK?', a: 'Hay dos planes al mes: Profesional, 6,99 €, y Premium, 14,99 €, que sale antes en el directorio. IVA incluido y sin permanencia. No pagas por cada persona que te escribe.' },
        { q: '¿Qué es pagar por contacto?', a: 'Que la web te enseña que alguien busca food truck, pero para ver su teléfono compras créditos. Pagas igual si luego contrata a otro. Antes de meterte, mira cuántos de cada diez acabas cerrando.' },
        { q: '¿Necesito muchos seguidores en Instagram?', a: 'No. Quien organiza un evento mira si eres de su zona, qué das de comer y cuánto cuestas. Un perfil con doce fotos buenas y el teléfono a la vista funciona mejor que uno con diez mil seguidores y sin precio.' },
        { q: '¿Puedo estar en varios sitios a la vez?', a: 'Sí, y es lo normal. Pero pregunta a todo el que te llame dónde te ha visto y apúntalo. A los seis meses sabrás cuál quitar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/como-conseguir-eventos-food-truck">cómo conseguir eventos con un food truck</A> o con <A href="/blog/cuanto-cuesta-un-food-truck-para-evento">cuánto cobrar por cada uno</A>.</>} tag="Catering"
    >
      <P>Un anuncio barato puede salir carísimo. <S>Divide lo que pagas entre los eventos que te ha dado</S>, no entre los mensajes. Arriba puedes hacer la cuenta con tus números.</P>
      <H2 id="sitios">Dónde publicarte</H2>
      <TablaOpciones color={C} opciones={[
        { nombre: 'XPEAK', pros: 'Una cuota al mes y te escriben directamente. Te ve también quien busca DJ o camareros para la misma fiesta.', contras: 'Es nuestra web, así que coge esto con pinzas. Y la mayoría de lo que se pide hoy es música.', encaja: 'Quieres saber lo que vas a pagar.' },
        { nombre: 'Foodtruckya', pros: 'Solo hay food trucks y proveedores del sector. El que entra sabe lo que quiere.', contras: 'Para salir arriba hay planes de pago. Y al lado tienes a toda la competencia.', encaja: 'Tu comida se distingue en una foto.' },
        { nombre: 'Los portales de bodas', pros: 'Muchas parejas y con fecha puesta.', contras: 'En el más grande el alta no se cobra, pero cada contacto sí, con créditos desde 20 €.', encaja: 'Cierras tres o más de cada diez.' },
        { nombre: 'Instagram', pros: 'No cuesta dinero y enseña la comida como nadie.', contras: 'Cuesta horas. Y te escribe gente de la otra punta de España.', encaja: 'Te gusta grabar mientras cocinas.' },
        { nombre: 'Tu ayuntamiento', pros: 'Mercados y ferias con mucha gente. Las bases se publican.', contras: 'Papeles, plazos y a veces una tasa por ponerte.', encaja: 'Tienes toda la documentación al día.' },
      ]} />
      <P>Los costes son los que publicaba cada web en septiembre de 2026. Compruébalos antes de sacar la tarjeta.</P>
      <FotoGrande foto={foto('publicartruck-2', 'Dos food trucks, uno negro y otro rosa, con gente haciendo cola delante', '50% 55%')} pie="Un sábado de mercado enseña tu comida a más gente que un mes de anuncios. Lleva tarjetas." />
      <H2 id="mirar">Qué mirar antes de pagar</H2>
      <Cifra n="1 de 10" color={C}>Si pagas 20 € por contacto y cierras uno de cada diez, cada evento te ha costado 200 € antes de comprar el pan.</Cifra>
      <Lista color={C} filas={[
        { que: 'Cuándo pagas', como: 'Por mes, por contacto o cuando cierras. Los tres valen si has hecho la cuenta.' },
        { que: 'A quién más le llega', como: 'Si venden el mismo contacto a cinco camiones, gana el que conteste en diez minutos.' },
        { que: 'Cómo te das de baja', como: 'Pruébalo antes de darte de alta. Si no encuentras el botón, mala señal.' },
      ]} />
    </GuiaRevista>
  );
}
