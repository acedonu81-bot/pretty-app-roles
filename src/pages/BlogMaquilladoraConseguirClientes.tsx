import { Sprout, TrendingUp } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TusTresFotos from '@/components/blog-guia/TusTresFotos';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { MAQUILLAJE, respuestaMaquillaje } from '@/data/preciosOficios';

const path = '/blog/maquilladora-conseguir-clientes';
const C = '#86198F';

export default function BlogMaquilladoraConseguirClientes() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora: cómo conseguir clientas para bodas en 2027" h1="Maquilladora: cómo conseguir clientas sin bajar el precio"
      metaDesc="Cómo conseguir clientas si eres maquilladora: qué tres fotos poner primero, cuánto cobrar, qué contestar al primer mensaje y quién te puede recomendar."
      entradilla="Una novia decide en tres fotos si te escribe o pasa a la siguiente. Elige las tuyas."
      publicada="2026-06-02" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Maquillaje"
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Conseguir clientas' }]}
      foto={foto('mclien-1', 'Una maquilladora retoca con una brocha a una novia sentada junto a la ventana', '50% 30%')} color={C}
      pieza={<TusTresFotos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Tus tres fotos' }, { id: 'precio', label: 'Cuánto cobrar' }, { id: 'mensaje', label: 'El primer mensaje' }, { id: 'recomiendan', label: 'Quién te recomienda' }, { id: 'meses', label: 'Los meses flojos' }, { id: 'fotos', label: 'Hacer las fotos' }]}
      pregunta="¿Empiezas o ya tienes clientas?"
      caminos={[
        { id: 'empiezo', titulo: 'Estoy empezando', Icon: Sprout, color: C, indice: [{ id: 'primeras', label: 'Las diez primeras' }], contenido: <>
          <H2 id="primeras">Las diez primeras</H2>
          <Lista color={C} filas={[
            { que: 'Maquilla a gente que no sea modelo', como: 'Tu vecina de cincuenta y cinco, tu prima con rojeces, una amiga con gafas. Son las caras que te van a llegar.' },
            { que: 'Pide permiso para las fotos', como: 'Por escrito, aunque sea tu hermana. Así las puedes enseñar sin sustos.' },
            { que: 'Empieza por invitadas', como: 'Menos nervios que una novia y salen del salón a una boda llena de posibles clientas.' },
            { que: 'Lleva el reloj', como: 'Apunta cuánto tardas de verdad. Hasta que no lo sepas, no puedes decir cuántas caben en una mañana.' },
          ]} />
          <Invitacion color={C} titulo="Pon tus tres fotos donde las buscan" texto="Tus trabajos, tu tarifa y hasta dónde vas." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
        { id: 'tengo', titulo: 'Ya tengo clientas', Icon: TrendingUp, color: '#9A3412', indice: [{ id: 'mas', label: 'Ganar más por boda' }], contenido: <>
          <H2 id="mas">Ganar más en la misma boda</H2>
          <P>Ya estás allí, con la maleta abierta. Ofrece a la madre y a dos amigas antes de que lo pidan, con precio cerrado para el grupo. Son tres maquillajes sin otro viaje.</P>
          <P>Añade el retoque: quedarte hasta después de las fotos, o volver antes del baile. Hay quien lo paga encantada, y nadie lo pide si no sabe que existe.</P>
          <Invitacion color="#9A3412" titulo="Enseña las bodas que ya has hecho" texto="Una página con tus trabajos y lo que opinan de ti." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cómo consigo mis primeras clientas como maquilladora?', a: 'Con caras normales bien fotografiadas y tres personas que te recomienden: una peluquera, una tienda de vestidos y una fotógrafa. Son las que hablan con novias antes que tú.' },
        { q: '¿Cuánto cobra una maquilladora por una novia?', a: respuestaMaquillaje },
        { q: '¿Cobro la prueba?', a: 'Sí. Es una hora larga de trabajo, producto y a veces viaje. Hay quien la descuenta si luego cierran la boda. Lo importante es decirlo antes de que venga.' },
        { q: '¿Cuánto pido de señal?', a: 'Lo suficiente para que no te dejen plantada en junio. Un tercio es razonable. Manda un recibo y escribe qué pasa si cambian la fecha.' },
        { q: '¿Tengo que darme de alta como autónoma?', a: 'Si cobras por maquillar de forma habitual, sí. Habla con una gestoría antes de la temporada: te dirá qué alta necesitas y qué puedes descontar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía del maquillaje de novia</A>, que es lo que leen ellas, o mira <A href="/blog/fotografo-como-conseguir-clientes">cómo lo hacen los fotógrafos</A>.</>}
    >
      <H2 id="precio">Cuánto cobrar</H2>
      <div className="mb-8"><PreciosDj grande
        filas={[
          { que: 'Novia, sin prueba', precio: MAQUILLAJE.novia },
          { que: 'Prueba', precio: MAQUILLAJE.prueba },
          { que: 'Invitada o madrina', precio: MAQUILLAJE.invitada },
        ]}
        fuentes={['fresha']}
      /></div>
      <P>Eso es lo que cobran salones con la clienta sentada en su silla. Tú vas a su casa: suma el viaje, el aparcamiento y la hora de montar y recoger. <S>Si cobras lo mismo que un salón, estás poniendo dinero.</S></P>
      <H2 id="mensaje">El primer mensaje</H2>
      <P>«Hola, ¿cuánto cobras?» no es una falta de educación. Es que ha escrito a seis. La primera que contesta con una cifra y una pregunta suele quedarse la boda.</P>
      <Lista color={C} filas={[
        { que: 'Da el precio', como: '«Novia con prueba, tanto. Invitadas, tanto cada una. El viaje a tu zona va dentro». Sin «depende».' },
        { que: 'Haz una sola pregunta', como: 'El día. Si lo tienes ocupado, os ahorráis las dos media hora.' },
        { que: 'Manda una foto', como: 'Una, de una novia que se le parezca. Veinte no las va a mirar.' },
        { que: 'Si no contesta', como: 'Un mensaje más a los tres días y ya. Insistir no llena la agenda.' },
      ]} />
      <FotoGrande foto={foto('mclien-2', 'Brochas, frascos y paletas de maquillaje ordenados sobre una mesa', '50% 50%')} pie="Ordenada queda preciosa. Pero enséñala la cuarta, no la primera." />
      <H2 id="recomiendan">Quién te recomienda</H2>
      <Lista color={C} filas={[
        { que: 'La peluquera', como: 'La que más. Ve a novias todos los sábados y muchas no maquillan. Propónle ir juntas.' },
        { que: 'La tienda de vestidos', como: 'Habla con ellas un año antes de la boda. Déjales fotos impresas, no tarjetas.' },
        { que: 'La fotógrafa', como: 'Si le pones la cara fácil, te nombra. Pregúntale qué brillos le molestan.' },
        { que: 'La novia de la semana pasada', como: 'Escríbele el lunes, cuando todavía está contenta. Pídele dos líneas de opinión, no cinco estrellas.' },
      ]} />
      <H2 id="meses">Los meses flojos</H2>
      <P>De noviembre a marzo casi no hay bodas, pero hay cenas de empresa, sesiones de fotos, comuniones por cerrar y gente que quiere aprender a pintarse sola. Una clase de dos horas para cuatro amigas llena una tarde de enero.</P>
      <P>Y es cuando se hacen las pruebas del verano. Si en febrero no apareces en ningún sitio, en junio tampoco.</P>
      <H2 id="fotos">Hacer las fotos</H2>
      <Lista color={C} filas={[
        { que: 'Con ventana', como: 'De lado y sin flash. El móvil de ahora sobra.' },
        { que: 'Una de cerca', como: 'Que se vea la piel. Sin filtros: se notan, y la novia piensa que escondes algo.' },
        { que: 'Una a las cinco horas', como: 'Es la que no tiene nadie. Demuestra que aguanta mejor que cualquier frase.' },
        { que: 'Edades distintas', como: 'La madre también elige maquilladora. Si solo ve chicas de veinte, no se ve ella.' },
      ]} />
    </GuiaRevista>
  );
}
