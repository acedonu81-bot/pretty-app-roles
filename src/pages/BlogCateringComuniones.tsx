import { Cake, ChefHat } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import SeisMesasPuestas from '@/components/blog-guia/SeisMesasPuestas';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { MENU_COMUNION } from '@/data/menusComunion';
import { COMUNION, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { euros } from '@/data/tarifasDj';

const CUBIERTO = parseInt(COMUNION.cubierto);
const para = (n: number) => `${euros(n * CUBIERTO)} €`;

const path = '/blog/catering-comuniones-precio-persona';
const C = '#166534';

export default function BlogCateringComuniones() {
  return (
    <GuiaRevista
      path={path} titulo="Menú de comunión: precio por persona en 2027 y la cuenta para 50" h1="Catering y menú de comunión: precio por persona y la cuenta hecha"
      metaDesc="Precio medio de un menú de comunión en 2027, por persona y para 50, con los menús de seis sitios reales, el infantil y lo que se paga aparte."
      entradilla="Seis menús de comunión que se pueden reservar hoy, con su precio de mayor y de niño. Pon cuántos sois y mira la cuenta."
      publicada="2026-05-07" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Catering"
      migas={[{ nombre: 'Comuniones', href: '/blog/comuniones-guia-completa' }, { nombre: 'Menú y catering' }]}
      foto={foto('comucat-1', 'Mesa larga con flores moradas junto al agua, puesta para comer', '50% 65%')} color={C}
      pieza={<SeisMesasPuestas articulo={path} />}
      indice={[{ id: 'pieza', label: 'Seis sitios, una cuenta' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'cincuenta', label: 'Para 50 personas' }, { id: 'aparte', label: 'Lo que va aparte' }, { id: 'menos', label: 'Gastar menos' }]}
      pregunta="¿Celebras o cocinas?"
      caminos={[
        { id: 'familia', titulo: 'Preparo una comunión', Icon: Cake, color: C, indice: [{ id: 'donde', label: 'Restaurante, casa o jardín' }], contenido: <>
          <H2 id="donde">Restaurante, casa o jardín</H2>
          <Lista color={C} filas={[
            { que: 'Restaurante', como: 'Llegas, comes y te vas. Pregunta a qué hora hay que dejar la mesa: en mayo muchos dan dos turnos.' },
            { que: 'Catering en casa', como: 'Sin reloj y con los niños en su terreno. Pregunta si traen mesas, vajilla y a alguien que recoja, o el domingo lo acabas fregando tú.' },
            { que: 'Jardín alquilado', como: 'Lo más bonito y lo que más se complica. Necesitas sombra, baño y un plan para la lluvia.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántos sois" texto="Los caterings que tienen libre esa fecha te contestan con su precio." boton="Ver caterings" href="/contratar-catering" />
        </> },
        { id: 'pro', titulo: 'Soy catering', Icon: ChefHat, color: '#9D174D', indice: [{ id: 'mayo', label: 'Llenar mayo' }], contenido: <>
          <H2 id="mayo">Llenar mayo</H2>
          <P>Las familias comparan por persona, así que da el precio por persona. Y pon al lado el del menú infantil, porque es lo segundo que preguntan y casi nadie lo publica.</P>
          <P>Una frase que vende sola: a qué hora llegas, a qué hora te vas y que lo dejas recogido.</P>
          <Invitacion color="#9D174D" titulo="Enseña tu menú y tu precio" texto="Un perfil con tus fotos, lo que cobras y hasta dónde vas." boton="Crear mi perfil de catering" href="/auth?mode=register&role=catering" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuál es el precio medio de un menú de comunión?', a: `${COMUNION.cubierto} por persona en 2026, según la Asociación Española de Consumidores, con precios que van de ${COMUNION.cubiertoRango.replace('-', ' a ')}. En los seis sitios que hemos mirado, el menú de mayor cuesta de ${MENU_COMUNION.adulto.replace('-', ' a ')}.` },
        { q: '¿Cuánto cuesta un catering de comunión para 50 personas?', a: `Unos ${para(50)}, a ${COMUNION.cubierto} el cubierto. Con doce niños en menú infantil baja: en los seis sitios que comparamos arriba sale bastante menos.` },
        { q: '¿Cuánto cuesta el menú infantil?', a: `De ${MENU_COMUNION.nino.replace('-', ' a ')} por niño en los seis sitios comparados. Suele valer hasta los 10 o 12 años: pregunta el corte de edad.` },
        { q: '¿Va la tarta incluida?', a: 'A veces. En unos menús la tarta de comunión es el postre y en otros se paga aparte. Pregunta también si puedes llevar la tuya y si te cobran por servirla.' },
        { q: '¿Cuándo hay que reservar?', a: 'En cuanto sepas el día de la parroquia, que suele ser en otoño. Los domingos de mayo son pocos y los quiere todo el mundo.' },
      ]}
      sigue={<>Sigue con <A href="/blog/comuniones-guia-completa">la guía de comuniones</A> o mira <A href="/blog/animadores-comunion-precio">cuánto cuesta un animador</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta por persona</H2>
      <PreciosDj grande
        filas={[
          { que: 'Cubierto medio en España, 2026', precio: COMUNION.cubierto },
          { que: 'Menú de mayor, en los seis sitios', precio: MENU_COMUNION.adulto },
          { que: 'Menú infantil, en los seis sitios', precio: MENU_COMUNION.nino },
        ]}
        fuentes={['comunion', 'menusComunion']}
      />
      <P>Los folletos suelen salir en otoño con los precios del año siguiente. <S>Si te dan los de 2026, pregunta si se los respetan a una comunión de 2027.</S></P>
      <Cifra n={para(50)} color={C}>Comer 50 personas a {COMUNION.cubierto}, el precio medio. Para 30 son {para(30)} y para 80, {para(80)}.</Cifra>
      <H2 id="cincuenta">Para 50 personas, haz esto primero</H2>
      <P>Separa la lista en tres: mayores, niños que comen menú infantil y bebés que no pagan. Con doce niños de cincuenta, la cuenta cambia varios cientos de euros.</P>
      <P>Después mira el mínimo. Muchos sitios piden veinte o veinticinco comensales para darte un salón, y si no llegas pagas la diferencia o compartes sala. Está en la letra pequeña del folleto.</P>
      <FotoGrande foto={foto('comucat-3', 'Mesa de dulces con un mantel de cuadros y detalles para los invitados', '50% 55%')} pie="Los detalles para los invitados se ponen aquí y la mesa ya está decorada." />
      <H2 id="aparte">Lo que va aparte</H2>
      <PreciosDj grande
        filas={[
          { que: 'Animación para los niños', precio: COMUNION.animacion },
          { que: 'Mago', precio: COMUNION.mago },
          { que: 'Mesa de dulces', precio: COMUNION.mesaDulce },
          { que: 'Disco móvil, 4 horas', precio: rangoDiscoMovil(4) },
        ]}
        fuentes={['disco']}
      />
      <P>Y las copas. En los folletos se cobran una a una o por horas, y es la línea que más sorprende al final. Decide antes si las pagas tú o cada uno la suya.</P>
      <H2 id="menos">Gastar menos sin que se note</H2>
      <Lista color={C} filas={[
        { que: 'El sábado', como: 'Los domingos a mediodía los quiere todo el mundo. Un sábado tienes más sitios y más margen para hablar del precio.' },
        { que: 'Menos entrantes', como: 'Tres buenos en el centro de la mesa alimentan más que seis de compromiso. Pide que te cambien dos por uno mejor.' },
        { que: 'Merienda', como: 'Comunión a las doce, comida de familia en casa y fiesta por la tarde con todos. Los niños se quedan con la segunda parte.' },
        { que: 'Tres presupuestos', como: 'Mismo día, mismas personas y mismo menú. Si cambias algo, ya no estás comparando.' },
      ]} />
    </GuiaRevista>
  );
}
