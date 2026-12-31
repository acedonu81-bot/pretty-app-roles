import { Brush, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import NoviaDeTarraco from '@/components/blog-guia/NoviaDeTarraco';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaNoviaInvitada, respuestaOficio } from '@/data/preciosOficios';

const path = '/blog/maquillaje-eventos-tarragona';
const C = '#7C2D12';

export default function BlogMaquillajeTarragona() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora para bodas y banquetes en Tarragona: precio 2027" h1="Maquilladora para bodas y banquetes en Tarragona: cuánto cuesta y cómo acertar"
      metaDesc="Cuánto cuesta una maquilladora para una boda en Tarragona en 2027, qué cambia en la playa o en la Part Alta y cómo se maquillaba una novia romana."
      entradilla="Aquí se maquillan novias desde que la ciudad se llamaba Tárraco. Ha cambiado el velo. Los nervios de la mañana, no."
      publicada="2026-03-26" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Maquillaje"
      migas={[{ nombre: 'Contratar maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Tarragona' }]}
      foto={fotoCiudad('tarragona')!} color={C}
      pieza={<NoviaDeTarraco articulo={path} />}
      indice={[{ id: 'pieza', label: 'La novia de Tárraco' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sitio', label: 'Playa, masía o Part Alta' }, { id: 'banquete', label: 'Si vas de invitada' }]}
      pregunta="¿Te maquillan o maquillas?"
      caminos={[
        { id: 'novia', titulo: 'Busco maquilladora', Icon: Heart, color: C, indice: [{ id: 'manana', label: 'La mañana de la boda' }], contenido: <>
          <H2 id="manana">La mañana de la boda</H2>
          <Lista color={C} filas={[
            { que: 'Primero, tu madre', como: 'Y la suya. La novia va la penúltima, para llegar fresca, y queda alguien detrás por si hay que correr.' },
            { que: 'Una ventana', como: 'Elige la habitación con más luz natural, aunque sea la más pequeña. Con la lámpara del hotel no se ven los colores.' },
            { que: 'Camisa con botones', como: 'Nada que se quite por la cabeza. Parece una tontería hasta que lo haces.' },
            { que: 'Un neceser', como: 'Que te deje el labial, un papel para los brillos y dos bastoncillos. Con eso llegas al baile.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y dónde te vistes" texto="Las maquilladoras que pueden ir te contestan con su precio." boton="Ver maquilladoras en Tarragona" href="/contratar-maquillaje/tarragona" />
        </> },
        { id: 'pro', titulo: 'Soy maquilladora', Icon: Brush, color: '#0E7490', indice: [{ id: 'costa', label: 'Trabajar en la costa' }], contenido: <>
          <H2 id="costa">Trabajar en la costa</H2>
          <P>De mayo a septiembre mandan las bodas, y muchas son de parejas de fuera que se casan en Salou, Cambrils o Altafulla. Te escriben con meses y no pueden venir a una prueba. Ten pensado cómo la haces a distancia: una videollamada con luz de día y fotos sin filtro ayudan mucho.</P>
          <P>El resto del año hay empresas y congresos. Suelen ser a primera hora y entre semana, y no te quitan ningún sábado.</P>
          <Invitacion color="#0E7490" titulo="Que te encuentren antes de llegar" texto="Tus fotos, tu tarifa y los pueblos a los que vas, en un solo sitio." boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una maquilladora para una boda en Tarragona?', a: respuestaOficio('maquillaje', 'Tarragona') },
        { q: '¿Cuesta lo mismo maquillar a la novia que a una invitada?', a: respuestaNoviaInvitada },
        { q: '¿Va la maquilladora al hotel o a la masía?', a: 'Sí, es lo más habitual en las bodas. Pregunta cuánto suma el viaje y si pone un mínimo de personas para desplazarse.' },
        { q: '¿Qué maquillaje aguanta mejor una boda en la playa?', a: 'Poca base, bien fijada, y todo lo de los ojos resistente al agua. Con humedad, cuantas más capas, antes se mueve.' },
        { q: '¿Cuándo hay que reservar?', a: 'Para un sábado de junio a septiembre, en cuanto tengas sitio. Fuera de temporada suele bastar con un mes.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía de maquillaje de novia</A> o mira <A href="/blog/maquillaje-eventos-barcelona">los precios en Barcelona</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Tarragona</H2>
      <PreciosOficio oficio="maquillaje" grande />
      <P>No hay bastantes salones de Tarragona con el precio publicado para dar una cifra de aquí, y no vamos a inventarla. <S>Tómala como el metro con el que medir los presupuestos que te lleguen.</S></P>
      <H2 id="sitio">Playa, masía o Part Alta</H2>
      <Lista color={C} filas={[
        { que: 'En la playa', como: 'Salou, Altafulla, Cambrils. El problema no es el calor, es la humedad y el viento: el pelo se pega al labial. Mejor un tono mate y el pelo recogido delante.' },
        { que: 'En una masía', como: 'Priorat o Baix Camp. Hay sombra y hace menos bochorno, pero estás a cuarenta minutos de cualquier farmacia. Que la maquilladora traiga pestañas de repuesto.' },
        { que: 'En la Part Alta', como: 'Calles de piedra y coches que no pasan. Vístete cerca. Y si las fotos son en el anfiteatro, a mediodía la luz marca todas las sombras: díselo a quien te maquilla.' },
      ]} />
      <FotoGrande foto={foto('maqtar-2', 'Una novia con bata blanca mientras la peinan y la maquillan a la vez', '50% 35%')} pie="Peinado y maquillaje a la vez: se gana una hora." />
      <H2 id="banquete">Si vas de invitada al banquete</H2>
      <P>Un banquete largo son siete u ocho horas con la misma cara. Pide que te carguen los ojos o los labios, pero no las dos cosas: los labios se van con el primer plato y hay que repasarlos.</P>
      <P>Si vais tres o cuatro de la familia, juntaos en una casa. Sale mejor por persona y os reís más.</P>
    </GuiaRevista>
  );
}
