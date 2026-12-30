import { ChefHat, UtensilsCrossed } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuienComeQue from '@/components/blog-guia/QuienComeQue';
import { foto } from '@/components/blog-guia/fotos';

const path = '/blog/como-conseguir-eventos-catering';
const C = '#166534';
const HIGIENE = 'https://www.caib.es/sites/seguretatalimentaria/es/manipulador_daliments_-43796/';
const ALERGENOS = 'https://www.boe.es/buscar/doc.php?id=DOUE-L-2011-82311';
const SIN_ENVASAR = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-2293';
const w = (t: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(t)}`;
const CREDITOS = [
  { plato: 'croquetas', autor: 'Juan Fernández', url: w('Croquetas_-_JuanJaén.jpg'), licencia: 'CC BY-SA 2.0' },
  { plato: 'gazpacho', autor: 'Juan Emilio Prades Bel', url: w('Aperitivo_de_Gazpacho.jpg'), licencia: 'CC BY-SA 4.0' },
  { plato: 'tortilla', autor: 'Kolforn', url: w('-2020-01-31_Potato,_Bacom_and_onion_Tortilla,_Trimingham.JPG'), licencia: 'CC BY-SA 4.0' },
  { plato: 'pulpo', autor: 'José Antonio Gil Martínez', url: w('Festa_da_Istoria_2011_(6089203513).jpg'), licencia: 'CC BY 2.0' },
  { plato: 'gambas', autor: 'Francesc Fort', url: w("Binhui_-_gambes_a_l'ajillo.jpg"), licencia: 'CC BY-SA 4.0' },
  { plato: 'ensaladilla', autor: 'nesimo', url: w('Bol_de_ensaladilla_rusa.jpg'), licencia: 'CC BY-SA 2.0' },
  { plato: 'boquerones', autor: 'Juan Emilio Prades Bel', url: w('Aperitivo_de_boquerones_en_vinagre_con_papas_fritas_(Jaén).jpg'), licencia: 'CC BY 4.0' },
  { plato: 'tarta de Santiago', autor: 'Katrin Gilger', url: w('Tarta_de_Santiago_(4467497071).jpg'), licencia: 'CC BY-SA 2.0' },
];

export default function BlogConseguirEventosCatering() {
  return (
    <GuiaRevista
      path={path} titulo="Cómo conseguir más eventos con tu catering" h1="Cómo conseguir más eventos con tu catering"
      metaDesc="Guía para empresas de catering en España: la formación obligatoria del personal, cómo presentar tus menús y cómo conseguir bodas, comuniones y eventos de empresa."
      entradilla="Quien organiza una boda te pregunta primero el precio por persona. Lo que de verdad le quita el sueño es otra cosa: que su sobrina celíaca no se quede mirando el plato. Contéstale a eso y ya no comparan solo el precio."
      publicada="2026-10-26" migas={[{ nombre: 'Catering', href: '/directorio/catering' }, { nombre: 'Conseguir eventos' }]}
      foto={foto('catering-1', 'Cocineros emplatando varios platos a la vez antes del servicio')} color={C}
      pieza={<QuienComeQue articulo={path} creditos={CREDITOS} />}
      indice={[{ id: 'pieza', label: 'Ocho platos, seis alergias' }, { id: 'alergenos', label: 'Los 14 alérgenos' }, { id: 'menu', label: 'Un menú que se pueda comparar' }, { id: 'prueba', label: 'La degustación' }]}
      pregunta="¿Tienes un catering o buscas uno?"
      caminos={[
        { id: 'tengo', titulo: 'Tengo un catering', Icon: ChefHat, color: C, indice: [{ id: 'puertas', label: 'Puertas a las que llamar' }, { id: 'papeles', label: 'Papeles que conviene tener a mano' }], contenido: <>
          <H2 id="puertas">Puertas a las que llamar</H2>
          <Lista color={C} filas={[
            { que: 'Fincas', como: 'Muchas trabajan con una lista corta de caterings. Pide entrar, ofrece cocinar un día para su equipo y pregunta qué les falló con el último.' },
            { que: 'Empresas', como: 'El desayuno de una reunión es pequeño, pero lo pide la misma persona que organiza la cena de Navidad.' },
            { que: 'Colegios', como: 'Graduaciones y fiestas de fin de curso, con padres que tienen comuniones y cumpleaños por delante.' },
            { que: 'Tanatorios y congresos', como: 'Poco vistosos y constantes. Llenan de lunes a jueves.' },
          ]} />
          <H2 id="papeles">Papeles que conviene tener a mano</H2>
          <P>El registro sanitario de tu actividad, la formación en higiene de todo el equipo y las fichas de alérgenos de cada plato. El carné de manipulador <A href={HIGIENE}>ya no existe</A>, pero la formación sigue siendo obligatoria por el Reglamento europeo 852/2004, y responde la empresa. También la de los extras de fin de semana.</P>
          <P>Lleva una copia en la furgoneta. Que el cliente vea la carpeta también vende.</P>
          <Invitacion color={C} titulo="Menús, zona y alergias" texto="Pon tus formatos, hasta dónde vas y cómo resuelves las alergias." boton="Crear mi perfil de catering" href="/auth?mode=register&role=catering" />
        </> },
        { id: 'busco', titulo: 'Busco catering', Icon: UtensilsCrossed, color: '#9A3412', indice: [{ id: 'comparar', label: 'Cómo comparar dos presupuestos' }], contenido: <>
          <H2 id="comparar">Cómo comparar dos presupuestos</H2>
          <Lista color="#9A3412" filas={[
            { que: 'El personal', como: 'Cuántos camareros y hasta qué hora. Es lo que más cambia de uno a otro y lo que menos se mira.' },
            { que: 'La bebida', como: 'Si va por horas o por botella, y qué pasa cuando se acaba el tiempo.' },
            { que: 'El menaje', como: 'Platos, copas, manteles y sillas. Pregunta si están dentro.' },
            { que: 'Las alergias', como: 'Pasa la lista por escrito y pide que te contesten por escrito.' },
          ]} />
          <P>Los precios por persona están en <A href="/blog/catering-boda-precio-por-persona">catering para boda</A>.</P>
          <Invitacion color="#9A3412" titulo="Pide a varios de una vez" texto="Guárdalos con el botón «+» y mándales tu fecha y tus invitados con un solo formulario." boton="Ver caterings" href="/directorio/catering" />
        </> },
      ]}
      faqs={[
        { q: '¿Sigue existiendo el carné de manipulador de alimentos?', a: 'No como tal. Lo que es obligatorio es la formación en higiene alimentaria del personal, según el Reglamento (CE) 852/2004, y la empresa es responsable de que su personal la tenga.' },
        { q: '¿Un catering tiene que informar de los alérgenos?', a: 'Sí. El Reglamento (UE) 1169/2011 obliga a informar de 14 alérgenos y el Real Decreto 126/2015 lo aplica en España a la comida que se sirve sin envasar, también en caterings y restaurantes.' },
        { q: '¿Qué eventos contratan más catering?', a: 'Bodas, comuniones, eventos y cenas de empresa y celebraciones privadas en espacios sin cocina propia.' },
        { q: '¿Cómo consigo más eventos con mi catering?', a: 'Presenta menús claros, enseña fotos de eventos reales, resuelve las alergias por escrito y crea tu perfil donde los organizadores buscan catering por ciudad, como XPEAK.' },
      ]}
      sigue={<>Sigue con <A href="/blog/catering-para-eventos-de-empresa">catering para eventos de empresa</A> o con <A href="/blog/catering-boda-precio-por-persona">el precio por persona en una boda</A>.</>} tag="Catering"
    >
      <P>Todos los presupuestos dicen «producto de temporada» y «trato cercano». Ninguno dice qué va a comer Marta. <S>El primero que lo escribe se lleva la visita.</S></P>
      <H2 id="alergenos">Los 14 alérgenos, y cómo venderlos bien</H2>
      <Cifra n="14" color={C}>Alérgenos que hay que declarar en cualquier comida que sirvas, según el <A href={ALERGENOS}>Reglamento europeo 1169/2011</A>. En España, el <A href={SIN_ENVASAR}>Real Decreto 126/2015</A> lo concreta para la comida sin envasar.</Cifra>
      <P>Gluten, crustáceos, huevo, pescado, cacahuete, soja, leche, frutos de cáscara, apio, mostaza, sésamo, sulfitos, altramuces y moluscos. Haz una tabla con tus platos a un lado y los catorce arriba. Una hoja. Mándala con el presupuesto y no cuando te la pidan.</P>
      <P>Después da un paso más: en vez de un menú especial, haz que el cóctel sea casi entero para todos. Es más fácil para la cocina y nadie se siente el raro de la mesa.</P>
      <FotoGrande foto={foto('catering-2', 'Bandeja de aperitivos y bebidas sobre una mesa de madera')} pie="Un cartel pequeño junto a cada bandeja ahorra cien preguntas a los camareros." />
      <H2 id="menu">Un menú que se pueda comparar</H2>
      <P>Tres opciones, no doce. Cóctel, sentado y mixto. En cada una, lo mismo y en el mismo orden: qué se come, qué se bebe, durante cuánto tiempo, cuántos camareros y qué no está incluido. Lo que no incluye tiene que verse tanto como lo que sí. Nadie perdona descubrir el pan en la factura.</P>
      <H2 id="prueba">La degustación</H2>
      <P>Es una visita de venta con comida, así que no la hagas en la cocina a las cuatro de la tarde. Mesa puesta, los mismos platos y copas del día y el camarero que va a ir. Decid allí mismo qué se cambia y mándalo por escrito esa noche, con la fecha guardada hasta el viernes.</P>
    </GuiaRevista>
  );
}
