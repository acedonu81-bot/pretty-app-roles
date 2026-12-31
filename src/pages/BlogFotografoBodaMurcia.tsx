import ArticuloFotografo from '@/components/blog-fotografos/ArticuloFotografo';
import LuzDeTuBoda from '@/components/blog-fotografos/LuzDeTuBoda';
import Precio from '@/components/blog-fotografos/Precio';
import { COMMONS } from '@/components/blog-fotografos/fotos';
import { A, H2, Lista, P, S } from '@/components/blog-guia/GuiaRevista';

const path = '/blog/fotografo-boda-murcia';
const C = '#A16207';

export default function BlogFotografoBodaMurcia() {
  return (
    <ArticuloFotografo
      path={path} ciudad="Murcia" slug="murcia" publicada="2026-06-08" color={C}
      titulo="Fotógrafo para bodas en Murcia: precio y guía 2027" h1="Fotógrafo para bodas en Murcia: precio, huerta y Mar Menor"
      metaDesc="Precio medio de un fotógrafo de boda en Murcia con su fuente, dónde ver ponerse el sol sobre el Mar Menor y cómo apañarse con el sol de mediodía."
      entradilla="En La Manga hay dos mares. Por la mañana el sol sale de uno y por la tarde se esconde en el otro."
      foto={COMMONS.murcia('La fachada barroca de la catedral de Murcia', '50% 35%')}
      pieza={<LuzDeTuBoda articulo={path} sitio={{ nombre: 'Murcia', lat: 37.98, lon: -1.13 }} color="#713F12" foto={COMMONS.cartagena('El teatro romano de Cartagena, de piedra dorada', '50% 60%')} mes={4}
        titulo="La piedra se dora sola" intro="La catedral de Murcia y el teatro de Cartagena son de color arena. Al final de la tarde no hace falta retocar nada." escapada="a la plaza" />}
      indice={[{ id: 'pieza', label: 'La hora de la luz' }, { id: 'sol', label: 'Sobra sol' }, { id: 'sitios', label: 'Ciudad, huerta o mar' }, { id: 'precio', label: 'Cuánto cuesta' }]}
      busco={{ indice: [{ id: 'elegir', label: 'Qué preguntarle' }], titulo: 'Cuéntale si es huerta o playa', texto: 'Mira su trabajo y su tarifa y escríbele con la fecha y el pueblo.', contenido: <>
        <H2 id="elegir">Qué preguntarle</H2>
        <Lista color={C} filas={[
          { que: 'Dónde ha trabajado', como: 'Una finca de la huerta y un salón de Cartagena no tienen la misma luz. Pide ver una boda de cada.' },
          { que: 'Los traslados', como: 'De Murcia a La Manga hay una hora larga en verano. Pregunta si va dentro.' },
          { que: 'La familia', como: 'Aquí las bodas son grandes. Hazle una lista de grupos y nombra a un primo con voz para reunirlos.' },
        ]} /></> }}
      soy={{ indice: [{ id: 'fotografo', label: 'Si trabajas aquí' }], titulo: 'Pon tu nombre donde te buscan', texto: 'Con tus reportajes, tu tarifa y tu zona de la Región.', contenido: <>
        <H2 id="fotografo">Si trabajas aquí</H2>
        <P>Lleva un difusor grande y a alguien que lo sujete. Con el sol de Murcia te arregla más fotos que una cámara nueva, y a los novios les encanta ver que has venido preparado.</P>
        <P>Muchas parejas viven fuera y vuelven a casarse al pueblo. Escribe en tu perfil los pueblos a los que vas: buscan por ahí.</P></> }}
      faqs={[
        { q: '¿Cuánto cuesta un fotógrafo de boda en Murcia?', a: 'La media que publicó boda.es en octubre de 2026 está en el artículo, un poco por debajo de la española. Lo que más la mueve son las horas y si llevas álbum.' },
        { q: '¿Dónde se ve ponerse el sol sobre el agua?', a: 'En La Manga, mirando al Mar Menor. Desde la orilla de Los Alcázares o San Javier el sol se esconde por tierra, a tu espalda, y lo que se ve bonito es el color del agua.' },
        { q: '¿Se pueden hacer fotos en el teatro romano de Cartagena?', a: 'Se visita con entrada. Para una sesión con novios, pregunta al museo con tiempo, porque es un monumento con horario y con visitas.' },
        { q: '¿Qué meses son mejores para casarse?', a: 'Para las fotos, abril, mayo, octubre y noviembre: luz suave y se puede estar en la calle. En julio y agosto conviene dejarlo todo para última hora.' },
      ]}
      sigue={<>Sigue con <A href="/blog/fotografo-boda">qué se paga aparte</A> o mira <A href="/blog/fotografo-boda-alicante">las bodas en Alicante</A>.</>}
    >
      <P>En otros sitios el fotógrafo reza para que no llueva. En Murcia reza para que pase una nube. <S>El cielo limpio es lo peor para hacer un retrato</S>, y aquí está limpio casi siempre.</P>
      <H2 id="sol">Sobra sol</H2>
      <Lista color={C} filas={[
        { que: 'Con sol alto', como: 'Sombras en los ojos y en la nariz. Buscad un soportal, un limonero o la cara de un edificio que dé al norte.' },
        { que: 'Contra el sol', como: 'De espaldas a él, con la cara en sombra. El pelo brilla y nadie guiña los ojos.' },
        { que: 'Con difusor', como: 'Una tela blanca encima. Hace de nube, cabe en el maletero y se nota muchísimo.' },
      ]} />
      <H2 id="sitios">Ciudad, huerta o mar</H2>
      <P><b>En la ciudad</b>, la plaza del Cardenal Belluga y las calles de alrededor. Es peatonal, está todo a cinco minutos y la catedral llena el fondo entero.</P>
      <P><b>En la huerta</b>, limoneros, palmeras y acequias. Si la boda es en una finca, el fotógrafo tiene lo mejor al lado: no os subáis a un coche.</P>
      <P><b>En el Mar Menor</b>, el agua está quieta y los balnearios de madera parten la foto en dos. Para ver el sol caer dentro del agua tenéis que estar en La Manga, mirando hacia tierra.</P>
      <P><b>En Cartagena</b>, el teatro romano y la calle Mayor. Con cruceros en el puerto se llena, así que mirad si ese día atraca alguno.</P>
      <H2 id="precio">Cuánto cuesta un fotógrafo de boda en Murcia</H2>
      <Precio ciudad="Murcia" provincia="Murcia" color={C} extras={[
        { id: 'segundo', como: 'Con doscientos invitados, casi obligatorio.' },
        { id: 'album', como: 'Y copias para las abuelas, que no van a abrir una galería en el móvil.' },
        { id: 'video', como: 'Pide ver uno entero antes de decidir.' },
      ]} />
    </ArticuloFotografo>
  );
}
