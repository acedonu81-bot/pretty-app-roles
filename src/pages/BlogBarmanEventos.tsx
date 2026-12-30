import { GlassWater, Martini } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import AgitaTu from '@/components/blog-guia/AgitaTu';
import { foto } from '@/components/blog-guia/fotos';
import { CONVENIO, URL_CONVENIO } from '@/data/convenioDiscoteca';

const path = '/blog/contratar-barman-evento-privado';
const C = '#0F766E';
/** Coctelero de Barcelona que publica su tarifa. Las dos páginas, leídas el 30 dic 2026. */
const TARIFA = 'https://www.gonzalobedoya.com/entendiendo-el-costo-de-contratar-un-bartender-una-guia-para-organizadores-de-eventos/';
const DOMICILIO = 'https://www.gonzalobedoya.com/cocteleria-a-domicilio/';

export default function BlogBarmanEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Barman evento privado: precio 2027" h1="Contratar barman para evento privado: precios y qué incluye en España (2027)"
      metaDesc="Cuánto cuesta contratar un barman para una fiesta privada, con tarifas publicadas: de 30 a 45 € la hora. Qué trae, cuántos hacen falta y cuándo basta un camarero."
      entradilla="Un cóctel son quince segundos de brazo. Cuarenta cócteles son una cola. Agita uno y te decimos cuánta gente necesitas en la barra."
      publicada="2026-05-04" migas={[{ nombre: 'Camareros', href: '/contratar-camareros' }, { nombre: 'Barman para eventos' }]}
      foto={foto('barman-1', 'Un barman agita una coctelera detrás de la barra', '35% 30%')} color={C}
      pieza={<AgitaTu articulo={path} />}
      indice={[{ id: 'pieza', label: 'Agítalo tú' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'incluye', label: 'Qué trae y qué pones tú' }, { id: 'cuantos', label: 'Cuántos hacen falta' }]}
      pregunta="¿Montas la fiesta o la barra?"
      caminos={[
        { id: 'fiesta', titulo: 'Doy la fiesta', Icon: GlassWater, color: C, indice: [{ id: 'cola', label: 'Cómo no hacer cola en tu casa' }, { id: 'camarero', label: 'Cuándo te basta un camarero' }], contenido: <>
          <H2 id="cola">Cómo no hacer cola en tu casa</H2>
          <Lista color={C} filas={[
            { que: 'Tres cócteles', como: 'Una carta corta. Uno con alcohol fuerte, uno fresco y uno sin alcohol. Con doce, la gente lee en vez de beber.' },
            { que: 'Una jarra lista', como: 'Que el primero de la noche ya esté hecho y frío. Todo el mundo llega a la vez y con sed.' },
            { que: 'La barra, al fondo', como: 'Si la pones en la entrada, la entrada se atasca. Al fondo, la gente se reparte por la casa.' },
            { que: 'Hielo de más', como: 'Es lo primero que se acaba y lo único que no se arregla a la una de la mañana.' },
            { que: 'Un grifo cerca', como: 'Y un enchufe. Pregúntale qué necesita antes de decidir dónde va.' },
          ]} />
          <H2 id="camarero">Cuándo te basta un camarero</H2>
          <P>Si vais a beber cerveza, vino y alguna copa, no necesitas a alguien que haga cócteles. Un camarero de barra sirve más rápido y cuesta menos. En <A href="/blog/cuanto-cobra-un-camarero-de-eventos">cuánto cobra un camarero de eventos</A> tienes la cuenta por horas.</P>
          <Invitacion color={C} titulo="Dinos el día y cuántos sois" texto="Mira quién trabaja en tu zona y pregúntale directamente." boton="Ver camareros y barra" href="/contratar-camareros" />
        </> },
        { id: 'barra', titulo: 'Soy barman', Icon: Martini, color: '#9A3412', indice: [{ id: 'presupuesto', label: 'Un presupuesto que se entiende' }], contenido: <>
          <H2 id="presupuesto">Un presupuesto que se entiende</H2>
          <P>Quien te escribe no sabe cuánto hielo hace falta para cuarenta. Tú sí. Mándale una lista con dos columnas: lo que traes y lo que pone en casa. Con marcas, litros y kilos. Esa hoja quita más dudas que cinco fotos de copas.</P>
          <P>Pon a qué hora llegas, a qué hora sirves la última y cuánto tardas en recoger. Y enseña un vídeo tuyo con gente delante, con el ruido y las prisas. Hacer un negroni bonito en silencio lo hace mucha gente.</P>
          <P>Si te contrata una discoteca es otra cosa. Ahí el convenio marca un mínimo de {CONVENIO.cocteleria.dia} brutos por día suelto para quien hace coctelería (<A href={URL_CONVENIO}>tablas de 2026, BOE</A>).</P>
          <Invitacion color="#9A3412" titulo="Que te vean trabajar" boton="Crear mi perfil" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta contratar un barman para un evento privado?', a: 'Un coctelero de Barcelona que publica su tarifa cobra entre 30 y 45 € la hora como profesional y sitúa una fiesta privada con servicio completo entre 300 y 600 €. Las fiestas pequeñas, de 10 a 20 personas y 3 o 4 horas, empiezan en 250 €. Es una sola tarifa: pide dos o tres presupuestos en tu ciudad.' },
        { q: '¿El barman trae el equipo y los productos?', a: 'Depende de lo que contrates. Unos traen barra, coctelera, vasos, hielo y bebida, y otros solo van a trabajar con lo que tú pongas. Si la bebida la compras tú, el precio baja. Pide por escrito qué trae y qué tienes que tener en casa.' },
        { q: '¿Qué diferencia hay entre barman y camarero de barra?', a: 'El barman prepara cócteles: mide, agita, cuela y decora. El camarero de barra sirve cerveza, vino, refrescos y copas. Para una barra libre normal basta un camarero; si quieres cócteles hechos al momento, necesitas un barman.' },
        { q: '¿Cuántos barmans necesito para mi evento?', a: 'Como punto de partida, uno por cada 40 o 50 personas en una barra libre de copas y uno por cada 25 o 30 si hay cócteles hechos al momento, porque cada uno tarda más. Si sois más de 100, añade a alguien que reponga hielo y recoja vasos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/cuantos-camareros-necesito-para-mi-boda">cuántos camareros necesitas</A> o con <A href="/contratar-dj">la música de la fiesta</A>.</>} tag="Camareros"
    >
      <Cifra n="30 a 45 €/h" color={C}>es lo que cobra un coctelero profesional según <A href={TARIFA}>la tarifa que publica uno de Barcelona</A>. Leída el 30 de diciembre de 2026.</Cifra>
      <P>Lo raro de contratar un barman es que pagas por horas y lo que compras son minutos. <S>Los que tarda en llegar tu copa.</S> Por eso, antes del precio, mira cuántos vais a ser y qué vais a pedir.</P>
      <H2 id="precio">Cuánto cuesta un barman</H2>
      <P>Muy pocos publican lo que cobran. Hemos encontrado una tarifa completa, la de Gonzalo Bedoya, y es la que ponemos. Úsala para hacerte una idea y pide otras dos en tu ciudad.</P>
      <Lista color={C} filas={[
        { que: 'Por horas', como: 'De 20 a 30 € si empieza, de 30 a 45 € con experiencia y de 45 a 60 € si hace malabares con las botellas o coctelería de laboratorio. Solo la persona, sin bebida.' },
        { que: 'Fiesta pequeña', como: <>Desde 250 €, para 10 o 20 personas y tres o cuatro horas. Sale en su página de <A href={DOMICILIO}>cócteles a domicilio</A>.</> },
        { que: 'Fiesta privada', como: 'De 300 a 600 € con el servicio completo.' },
        { que: 'Boda', como: 'De 500 a 1.500 €, según horas, invitados y carta.' },
        { que: 'Fin de semana', como: 'Puede subir entre un 15 y un 25 %.' },
      ]} />
      <P>Todo lo que no lleva enlace sale de <A href={TARIFA}>su guía de precios</A>. Los que cobran por invitado suelen llevar la bebida dentro, así que no compares una cosa con la otra sin preguntar.</P>
      <FotoGrande foto={foto('camarero-3', 'Una mano mide el licor con un medidor de metal sobre una copa')} pie="Medir parece una manía. Es lo que hace que el tuyo sepa igual que el de tu amigo." />
      <H2 id="incluye">Qué trae y qué pones tú</H2>
      <Lista color={C} filas={[
        { que: 'Sus manos', como: 'Llega, monta, sirve y recoge. La bebida, el hielo y los vasos son cosa tuya.' },
        { que: 'Manos y barra', como: 'Trae el mueble, la coctelera, los medidores y a veces los vasos. Tú compras las botellas con su lista.' },
        { que: 'Todo', como: 'También las botellas, la fruta y el hielo. Es lo más caro y lo que menos se te olvida.' },
      ]} />
      <P>Si la bebida la pones tú, el precio del servicio baja entre un 30 y un 50 %, según la misma guía. Lo que te ahorras te toca cargarlo desde el supermercado, y acertar con las cantidades.</P>
      <H2 id="cuantos">Cuántos hacen falta</H2>
      <P>Con copas normales, una persona por cada 40 o 50 invitados. Con cócteles hechos al momento, una por cada 25 o 30. Son proporciones para empezar a hablar. La hora mala es la primera, cuando todos piden a la vez, y ahí se nota si falta alguien.</P>
      <P>Si sois más de cien, pide también a alguien que traiga hielo y se lleve los vasos sucios. Un barman fregando es un barman que no sirve.</P>
    </GuiaRevista>
  );
}
