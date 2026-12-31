import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, Cifra, FotoGrande, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import { ALHAMBRA } from '@/data/preciosFotografo';

const path = '/blog/fotografo-boda-granada';
const C = '#9F1239';

export default function BlogFotografoBodaGranada() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Granada" slug="granada" publicada="2026-06-08" color={C}
      titulo="Fotógrafo para bodas en Granada: precio y guía 2027" h1="Fotógrafo para bodas en Granada: precio, permisos y la hora buena"
      metaDesc="Cuánto cuesta un fotógrafo de boda en Granada, qué se paga por hacer fotos en la Alhambra, cómo se pide el permiso y a qué hora se pone el sol."
      entradilla="La Alhambra sale en las fotos de dos maneras: desde dentro, con permiso y pagando, o desde enfrente, gratis y rodeados de gente."
      foto={COMMONS.granadaRosa('La Alhambra teñida de rosa, con la sierra detrás', '45% 50%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Granada', lat: 37.18, lon: -3.6 }} color="#7F1D1D" foto={COMMONS.granadaSol('La Alhambra vista desde el mirador de San Nicolás, con nieve en la sierra', '50% 55%')}
        titulo="La Alhambra se enciende un rato" intro="Con el sol bajo, las murallas se ponen rojas. Con el sol alto son marrones. Mira a qué hora os pilla." escapada="al mirador" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'alhambra', label: 'Fotos en la Alhambra' }, { id: 'enfrente', label: 'Y desde enfrente' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué preguntarle' }], titulo: 'Di la fecha y dónde os casáis', texto: 'Ves su trabajo y su tarifa, y hablas directamente con quien va a ir.', contenido: <>
        <H2 id="elegir">Qué preguntarle</H2>
        <Lista color={C} filas={[
          { que: 'El permiso', como: 'Si queréis fotos dentro de la Alhambra, quién lo pide y cuándo. Hace falta un mes, así que no vale acordarse en la prueba del vestido.' },
          { que: 'Las cuestas', como: 'Cuánto tarda en llegar del Sacromonte al banquete un sábado por la tarde. Si ha trabajado allí, te lo dice sin pensar.' },
          { que: 'Una boda entera', como: 'Pide ver un reportaje completo, de los preparativos al baile. Veinte fotos sueltas con la Alhambra detrás las tiene cualquiera.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Que te encuentren en Granada', texto: 'Pon tus reportajes, tu tarifa y hasta dónde te desplazas.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Ten el seguro de responsabilidad civil al día: la Alhambra lo pide con la solicitud. Y pon el precio del permiso aparte en tu presupuesto, con su recibo. Así nadie piensa que es cosa tuya.</P>
        <P>Muchas parejas vienen de fuera y no conocen la ciudad. Un plano con tres sitios, a qué hora y cuánto se anda entre ellos te hace ganar más bodas que otra foto en el portfolio.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Granada?', a: 'No hay una media publicada solo para Granada. En España, unas diez horas de reportaje digital rondan los importes que damos en el artículo, con su fuente. El álbum, el segundo fotógrafo y el permiso de la Alhambra van aparte.' },
        { q: '¿Se pueden hacer fotos de boda en la Alhambra?', a: `Sí, con autorización del Patronato, que se pide con un mes de antelación. El precio público por un reportaje de boda es de ${ALHAMBRA.precio}. Fuera del horario de visita solo se hacen en cuatro zonas de jardines y paseos.` },
        { q: '¿Hace falta permiso para hacer fotos en el mirador de San Nicolás?', a: 'Es una plaza pública y las parejas van a diario. Si vas a montar focos o a cortar el paso, pregunta antes en el Ayuntamiento.' },
        { q: '¿Qué hora es la mejor para las fotos?', a: 'La última hora de sol. En junio se pone cerca de las diez menos veinte, y en diciembre antes de las seis. En la parte de arriba puedes ver la hora de cada mes.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">cuánto cuesta un fotógrafo de boda</A> o mira <A href="/blog/fotografo-boda-cordoba">cómo va en Córdoba</A>.</>}
    >
      <P>Casi todas las parejas que se casan aquí piden lo mismo: «una con la Alhambra». Se puede. Pero <S>dentro y fuera son dos fotos distintas, con dos precios y dos relojes</S>.</P>
      <H2 id="alhambra">Fotos en la Alhambra</H2>
      <Cifra n={ALHAMBRA.precio} color={C}>es el precio público por un reportaje de boda en la Alhambra, <A href={ALHAMBRA.url}>publicado en el BOJA de julio de 2025</A>. Esto lo cobra el Patronato, no el fotógrafo.</Cifra>
      <Lista color={C} filas={[
        { que: 'Cuándo se pide', como: <>Un mes antes, como poco. Lo dicen <A href={ALHAMBRA.normas}>las normas del Patronato</A>, que también piden seguro de responsabilidad civil.</> },
        { que: 'Con la visita cerrada', como: 'Solo en los Jardines Bajos del Generalife, el Paseo de los Nogales, los Jardines de San Francisco y los del Partal.' },
        { que: 'Con la visita abierta', como: 'En esos mismos sitios no se paga el precio público, aunque el fotógrafo tiene que ir acreditado. En los demás, todo el mundo entra con su entrada.' },
      ]} />
      <P>Los Palacios Nazaríes, vacíos y para vosotros solos, no están en esa lista. Si alguien os lo ofrece, que os enseñe el permiso.</P>
      <H2 id="enfrente">Y desde enfrente</H2>
      <P>Desde el Albaicín la Alhambra os cabe entera, con la sierra detrás. El mirador de San Nicolás es el famoso, y por la tarde está lleno. Bajando dos calles hay tapias y placetas con la misma vista y sin guitarras.</P>
      <FotoGrande foto={COMMONS.granadaDia('La Alhambra a pleno sol, con el bosque verde debajo')} pie="La misma muralla a mediodía. Bonita, pero la luz cae a plomo." />
      <P>Si preferís no compartir la foto con nadie, id a primera hora. Hay parejas que quedan otro día, con el traje puesto y sin invitados esperando.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Granada</H2>
      <Precio ciudad="Granada" color={C} extras={[
        { id: 'preboda', como: 'Aquí tiene sentido hacerla: probáis el sitio y la hora antes del día.' },
        { id: 'album', como: 'Pregunta cuántas páginas y quién elige las fotos.' },
        { id: 'segundo', como: 'Útil si os vestís cada uno en una punta de la ciudad.' },
      ]} />
    </ArticuloFotografo>
  );
}
