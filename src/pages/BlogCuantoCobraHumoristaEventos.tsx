import { Mic, PartyPopper } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CuantoCobro from '@/components/blog-guia/CuantoCobro';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { CACHES_HUMOR, HUMOR } from '@/data/cachesHumor';

const path = '/blog/cuanto-cobra-un-humorista-eventos';
const C = '#5B21B6';

export default function BlogCuantoCobraHumoristaEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cuánto cobra un humorista o monologuista: 45 cachés reales (2027)" h1="Cuánto cobra un humorista: lo que ponen 45 contratos de verdad"
      metaDesc="Cuánto cobra un monologuista por una cena de empresa, una boda o unas fiestas en 2027, con 45 contratos públicos en la mano: de 530 euros a más de 14.000."
      entradilla="Los ayuntamientos tienen que publicar lo que pagan. Hemos leído 45 contratos de humor para que sepas qué es caro y qué no."
      publicada="2026-07-16" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Humorista"
      migas={[{ nombre: 'Contratar humorista', href: '/contratar-humorista' }, { nombre: 'Cuánto cobra' }]}
      foto={foto('humcob-1', 'Un humorista con camiseta de rayas y el micrófono en la mano', '68% 40%')} color={C}
      pieza={<CuantoCobro articulo={path} />}
      indice={[{ id: 'pieza', label: '¿Cuánto cobró?' }, { id: 'precio', label: 'Cuánto cobra' }, { id: 'empresa', label: 'Para una cena de empresa' }, { id: 'boda', label: 'Para una boda' }, { id: 'sube', label: 'Qué sube el precio' }]}
      pregunta="¿Lo contratas o lo cuentas?"
      caminos={[
        { id: 'evento', titulo: 'Busco humorista', Icon: PartyPopper, color: C, indice: [{ id: 'pedir', label: 'Qué decirle' }], contenido: <>
          <H2 id="pedir">Qué decirle para que te dé precio</H2>
          <Lista color={C} filas={[
            { que: 'Quién escucha', como: 'Cuántos, de qué edades y si se conocen. No es lo mismo un equipo de quince que una convención de trescientos.' },
            { que: 'Cuánto rato', como: 'Media hora en una cena es mucho. Si dudas, pide veinticinco minutos y que se queden con ganas.' },
            { que: 'De qué no', como: 'El despido de octubre, el divorcio del jefe. Dilo antes, por escrito y sin vergüenza.' },
            { que: 'Con qué suena', como: 'Un micro y un altavoz para toda la sala. El de la tele del restaurante no sirve.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántos sois" texto="Los humoristas que tienen libre esa noche te contestan con su precio." boton="Ver humoristas" href="/contratar-humorista" />
        </> },
        { id: 'pro', titulo: 'Soy humorista', Icon: Mic, color: '#0F766E', indice: [{ id: 'cache', label: 'Poner tu caché' }], contenido: <>
          <H2 id="cache">Poner tu caché</H2>
          <P>Mira en qué tercio de la lista estás y no te disculpes por el número. Quien está empezando se mueve en la parte de abajo, entre {HUMOR.pequeno.replace('-', ' y ')}. Con un espectáculo rodado y vídeos con público, la mitad de la tabla es tu sitio.</P>
          <P>Los ayuntamientos contratan mucho humor en marzo, en las fiestas de verano y en noviembre. Mándales el vídeo dos meses antes, con el precio puesto.</P>
          <Invitacion color="#0F766E" titulo="Que te vean actuar antes de llamarte" texto="Tus vídeos, tu tarifa y hasta dónde vas." boton="Crear mi perfil de humorista" href="/auth?mode=register&role=humorista" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un humorista por una actuación?', a: `La mitad de los ${CACHES_HUMOR.length} contratos públicos que hemos leído está entre ${HUMOR.rango.replace('-', ' y ')}, con IVA. El del medio costó ${HUMOR.mitad}.` },
        { q: '¿Cuánto cuesta un monologuista para una cena de empresa?', a: `Toma como referencia ${HUMOR.mitad} con IVA: es lo que pagó una universidad por un humorista en un congreso y lo que pagó Madrid por presentar una entrega de premios. En la cena de Navidad sube, porque todos piden la misma semana.` },
        { q: '¿Y un humorista famoso de la tele?', a: 'Mucho más. Salou pagó 14.520 euros con IVA por Carlos Latre en el pregón de 2025. Con un nombre conocido se habla con su representante, no con él.' },
        { q: '¿Personaliza el monólogo para mi empresa?', a: 'Suele meter cinco o seis bromas vuestras en un texto que ya funciona. Un monólogo nuevo entero es otro trabajo y se paga aparte.' },
        { q: '¿Cuánto dura una actuación?', a: 'En un teatro, una hora o más. En una cena, entre veinte y cuarenta minutos: la gente está sentada, ha bebido y quiere hablar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/humorista-cena-empresa-como-elegir">cómo elegir humorista para la cena</A> o mira <A href="/blog/que-contratar-cena-navidad-empresa-madrid">qué contratar para la cena de Navidad</A>.</>}
    >
      <H2 id="precio">Cuánto cobra un humorista</H2>
      <PreciosDj grande
        filas={[
          { que: 'Lo habitual, por una actuación', precio: HUMOR.rango },
          { que: 'La actuación del medio', precio: HUMOR.mitad },
          { que: 'Quien empieza o sala pequeña', precio: HUMOR.pequeno },
          { que: 'Monólogo en un acto en Madrid, 2025', precio: HUMOR.madridActo },
          { que: 'Presentar unos premios con humor en Madrid, 2021', precio: HUMOR.madridPremios },
        ]}
        fuentes={['humor', 'humorMadrid']}
      />
      <Cifra n={HUMOR.mitad} color={C}>De {CACHES_HUMOR.length} actuaciones, la mitad costó menos que esto y la otra mitad, más. Con IVA.</Cifra>
      <P>Son precios de ayuntamientos y universidades, no de fiestas privadas. Pero el humorista es el mismo, el viaje es el mismo y la noche también. <S>Es el mejor termómetro que hay, porque está firmado.</S></P>
      <H2 id="empresa">Para una cena de empresa</H2>
      <P>Fíjate en los actos con público de trabajo, no en las fiestas de agosto. Ahí el precio se mueve alrededor de la mitad de la tabla. Y elige bien el momento: después del plato principal y antes de las copas. Con los camareros cruzando, no se ríe nadie.</P>
      <FotoGrande foto={foto('humcob-3', 'Un cómico actúa de pie en un escenario, en blanco y negro', '50% 40%')} pie="Un foco y silencio: con eso, el mismo chiste vale el doble." />
      <H2 id="boda">Para una boda</H2>
      <P>Funciona en el cóctel o justo antes del baile, y corto. Quince minutos sobre vosotros dos valen más que una hora de repertorio. Pásale tres anécdotas y el nombre de quien se va a reír más fuerte.</P>
      <P>Si quieres que haga también de presentador, dilo desde el principio: son más horas y otro precio.</P>
      <H2 id="sube">Qué sube el precio</H2>
      <Lista color={C} filas={[
        { que: 'La fama', como: 'Es lo que más pesa, con mucha diferencia. Si vuestros invitados no lo conocen de la tele, no la pagues.' },
        { que: 'La fecha', como: 'Los jueves, viernes y sábados de diciembre. En enero el mismo cómico te hace otro precio.' },
        { que: 'El texto', como: 'Un guion escrito para vosotros lleva días. Unas cuantas bromas de la casa suelen ir dentro.' },
        { que: 'El viaje', como: 'Pide a alguien de tu zona o cuenta con el tren y el hotel.' },
      ]} />
    </GuiaRevista>
  );
}
