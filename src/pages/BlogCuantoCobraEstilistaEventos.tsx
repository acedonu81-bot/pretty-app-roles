import { Scissors, Shirt } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import CambiaLaCorbata from '@/components/blog-guia/CambiaLaCorbata';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { ASESORIA, COMPRAS, SESION } from '@/data/estilistas';

const path = '/blog/cuanto-cobra-un-estilista-de-eventos';
const C = '#134E4A';

export default function BlogCuantoCobraEstilistaEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Cuánto cobra un estilista de eventos en 2027" h1="Cuánto cobra un estilista de eventos"
      metaDesc="Lo que cuesta un estilista en 2027: ir de compras contigo, una asesoría completa, vestir una sesión de fotos y qué subir o bajar del presupuesto."
      entradilla="Un estilista te ahorra tres tardes de probador. Mira lo que hace un solo cambio y luego vamos a los precios."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Vestuario"
      migas={[{ nombre: 'Vestuario', href: '/directorio/vestuario' }, { nombre: 'Cuánto cobra un estilista' }]}
      foto={foto('estil-1', 'Una estilista le prueba unas gafas de sol a una mujer junto a un perchero lleno de ropa de colores', '60% 40%')} color={C}
      pieza={<CambiaLaCorbata articulo={path} />}
      indice={[{ id: 'pieza', label: 'Cambia la corbata' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'incluye', label: 'Qué incluye' }, { id: 'sube', label: 'Qué sube el precio' }, { id: 'sola', label: 'Si lo haces sin ayuda' }]}
      pregunta="¿Buscas estilista o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco estilista', Icon: Shirt, color: C, indice: [{ id: 'pedir', label: 'Qué contarle' }], contenido: <>
          <H2 id="pedir">Qué contarle el primer día</H2>
          <Lista color={C} filas={[
            { que: 'El presupuesto de la ropa', como: 'Aparte de lo que cobra. Si tienes 200 euros para todo, dilo: se trabaja de otra forma, pero se trabaja.' },
            { que: 'Lo que dice la invitación', como: 'Hora, sitio y si pone algo de etiqueta. Mándale una foto.' },
            { que: 'Lo que no te pones nunca', como: 'Tacones, manga corta, un color. Te ahorras media tarde.' },
            { que: 'Tres prendas que te encantan', como: 'De tu armario. Ahí ve tu talla, tu corte y cómo te gusta verte.' },
          ]} />
          <Invitacion color={C} titulo="Cuenta qué necesitas vestir" texto="El día, el sitio y para cuántas personas." boton="Ver vestuario y estilismo" href="/directorio/vestuario" />
        </> },
        { id: 'soy', titulo: 'Soy estilista', Icon: Scissors, color: '#9D174D', indice: [{ id: 'tarifa', label: 'Poner tu tarifa' }], contenido: <>
          <H2 id="tarifa">Poner tu tarifa</H2>
          <P>Cuenta todas las horas: la llamada, mirar tiendas antes, el día de compras y las devoluciones. Cuatro horas con la clienta suelen ser ocho de trabajo.</P>
          <P>Cobra por servicio cerrado, no por hora. «Dos horas de tiendas» asusta menos que una tarifa por hora sin final. Y deja claro quién devuelve lo que no se queda.</P>
          <Invitacion color="#9D174D" titulo="Enseña cómo vistes a la gente" texto="Tus trabajos, lo que ofreces y tu zona." boton="Crear mi perfil de estilista" href="/auth?mode=register&role=vestuario" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra un estilista por ir de compras?', a: `Entre ${COMPRAS} por una tarde o un par de horas, según lo que publican en su web tres asesoras de Madrid y Barcelona. La ropa se paga aparte.` },
        { q: '¿Cuánto cuesta vestir una sesión de fotos?', a: `Dos entidades públicas de Cataluña pagaron ${SESION} por el estilismo de una sesión en 2025, con IVA. Si hay varios looks o varias personas, sube.` },
        { q: '¿Qué diferencia hay entre estilista y personal shopper?', a: 'El personal shopper compra contigo o por ti. El estilista piensa el conjunto entero: ropa, zapatos, pelo y complementos, y a veces está el día del evento para que todo siga en su sitio.' },
        { q: '¿Con cuánta antelación se contrata?', a: 'Para una boda, dos o tres meses, por si hay que arreglar algo. Para una sesión o una gala, dos semanas bastan si la talla es estándar.' },
        { q: '¿Se puede hacer por videollamada?', a: `Sí, y sale más barato: una asesoría en línea ronda los ${ASESORIA.online} €. Va bien para decidir colores y montar una lista de compra. Para arreglos, mejor en persona.` },
      ]}
      sigue={<>Sigue con <A href="/blog/estilista-de-boda-que-incluye">qué incluye una estilista de boda</A> o con <A href="/blog/como-trabajar-de-estilista-en-bodas-y-eventos">cómo trabajar de estilista</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un estilista</H2>
      <PreciosDj grande fuentes={['estilista']} filas={[
        { que: 'Ir de compras contigo, unas dos horas', precio: COMPRAS },
        { que: 'Asesoría completa, en su estudio', precio: `${ASESORIA.estudio} €` },
        { que: 'Asesoría completa, en tu casa', precio: `${ASESORIA.domicilio} €` },
        { que: 'Revisar tu armario, 3 horas', precio: `${ASESORIA.armario} €` },
        { que: 'Asesoría por internet', precio: `${ASESORIA.online} €` },
        { que: 'Vestir una sesión de fotos', precio: SESION },
      ]}>
        <P>La ropa nunca va incluida. <S>Pregunta también cuántas vueltas a la tienda entran en el precio: la segunda suele cobrarse.</S></P>
      </PreciosDj>
      <H2 id="incluye">Qué incluye</H2>
      <Lista color={C} filas={[
        { que: 'Una charla antes', como: 'Media hora para saber dónde vas, qué te gusta y cuánto quieres gastar.' },
        { que: 'Una primera selección', como: 'Llega al probador con las tiendas pensadas. Tú te pruebas, no buscas.' },
        { que: 'Los complementos', como: 'Zapatos, bolso, corbata, medias. Lo que siempre se deja para el último día.' },
        { que: 'Los arreglos', como: 'Te dice qué hay que meter o subir. La modista se paga aparte.' },
        { que: 'El día del evento', como: 'Solo si lo contratas. Plancha, alfileres y alguien que vea si se te ha torcido el cuello.' },
      ]} />
      <FotoGrande foto={foto('estil-2', 'Un sastre ajusta el chaleco de un cliente en su taller, junto a un maniquí con traje', '50% 45%')} pie="Un arreglo de veinte euros cambia más que una chaqueta de doscientos." />
      <H2 id="sube">Qué sube el precio</H2>
      <Lista color={C} filas={[
        { que: 'Más gente', como: 'Vestir a una familia entera para una boda no es multiplicar: hay que hacer que combinen entre ellos.' },
        { que: 'El fin de semana', como: 'Algunos cobran un suplemento los sábados. Entre semana, además, las tiendas están vacías.' },
        { que: 'Las prisas', como: 'Con menos de dos semanas no da tiempo a pedir tallas ni a arreglar. Se compra lo que hay.' },
        { que: 'Traer ropa prestada', como: 'Para fotos o vídeo se pide a marcas y tiendas. Recoger y devolver también son horas.' },
      ]} />
      <H2 id="sola">Si lo haces sin ayuda</H2>
      <P>Haz tres fotos de cuerpo entero, con la misma luz y a tres metros. Míralas al día siguiente. En el espejo ves detalles; en la foto ves el conjunto, que es lo que van a ver los demás.</P>
      <P>Y elige primero los zapatos. Con los pies doliendo no hay traje que aguante hasta el baile.</P>
    </GuiaRevista>
  );
}
