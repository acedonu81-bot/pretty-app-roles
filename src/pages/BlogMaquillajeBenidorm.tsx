import { Brush, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PonLasHorquillas from '@/components/blog-guia/PonLasHorquillas';
import PreciosOficio from '@/components/PreciosOficio';
import { respuestaNoviaInvitada, respuestaOficio } from '@/data/preciosOficios';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8025&k=val';

const path = '/blog/maquillaje-eventos-benidorm';
const C = '#0E5A6B';

export default function BlogMaquillajeBenidorm() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora en Benidorm: precio 2027, peinado y viento" h1="Maquilladora en Benidorm: cuánto cuesta y cómo aguanta el peinado"
      metaDesc="Cuánto cuesta el maquillaje para una boda o una fiesta en Benidorm en 2027, cómo sujetar el pelo si es en una azotea con viento y qué pedir en el hotel."
      entradilla="La fiesta es en un piso treinta con vistas. Arriba siempre sopla. Pon tú las horquillas."
      publicada="2026-06-25" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Maquillaje"
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Benidorm' }]}
      foto={fotoCiudad('benidorm')!} color={C}
      pieza={<PonLasHorquillas articulo={path} />}
      indice={[{ id: 'pieza', label: 'Abre la terraza' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'pelo', label: 'El pelo con viento' }, { id: 'hotel', label: 'En la habitación del hotel' }, { id: 'calor', label: 'Calor y sudor' }, { id: 'despedida', label: 'Si sois un grupo' }]}
      pregunta="¿Te maquillan o maquillas?"
      caminos={[
        { id: 'busco', titulo: 'Busco maquilladora', Icon: Sparkles, color: C, indice: [{ id: 'contar', label: 'Qué contarle' }], contenido: <>
          <H2 id="contar">Qué contarle</H2>
      <Lista color={C} filas={[
        { que: 'Dónde es la foto', como: 'Azotea, playa o salón. Cambia el peinado antes que el maquillaje.' },
        { que: 'Si hace también el pelo', como: 'Muchas hacen las dos cosas. Si son dos personas, que se pongan de acuerdo en el orden.' },
        { que: 'El número de habitación', como: 'Y a qué hora entra el sol. Con luz de ventana se ve lo que se hace.' },
        { que: 'Cuántas sois', como: 'Entre cuarenta minutos y una hora por persona. Cinco amigas son una mañana.' },
      ]} />
          <Invitacion color={C} titulo="Di el día y cuántas sois" texto="Te contestan con su precio las que puedan ir." boton="Ver maquilladoras en Benidorm" href="/contratar-maquillaje/benidorm" />
        </> },
        { id: 'soy', titulo: 'Soy maquilladora', Icon: Brush, color: '#9D174D', indice: [{ id: 'maleta', label: 'La maleta de Benidorm' }], contenido: <>
          <H2 id="maleta">La maleta de Benidorm</H2>
          <P>Horquillas de dos tamaños, laca fuerte y un peine de púa. Si solo maquillas, llévalas igual: te las van a pedir en el ascensor.</P>
          <P>Cobra el grupo por persona y pide una señal. Las despedidas cambian de número hasta la víspera, y a las once de la mañana alguna sigue durmiendo.</P>
          <Invitacion color={"#9D174D"} titulo="Que te encuentren antes de llegar" texto="La gente que viene de fuera busca con semanas. Tus trabajos y tu tarifa." boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra una maquilladora para eventos en Benidorm?', a: respuestaOficio('maquillaje', 'Benidorm') },
        { q: '¿Es más caro el maquillaje de novia que el de invitada?', a: respuestaNoviaInvitada },
        { q: '¿Qué peinado aguanta el viento de una azotea?', a: 'Un recogido bajo o una trenza, con horquillas repartidas. Las ondas sueltas duran lo que tardas en salir del ascensor. Si las quieres, lleva una goma bonita en el bolso.' },
        { q: '¿Va a mi hotel?', a: 'Muchas sí. Pregunta cuánto suma el viaje y avisa en recepción de que sube alguien con maleta.' },
        { q: '¿Con cuánto tiempo reservo?', a: 'Para un sábado de mayo a octubre, dos meses. Entre semana hay más sitio, y en Benidorm se celebra también entre semana.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía del maquillaje de novia</A> o mira <A href="/blog/maquillaje-eventos-torremolinos">cómo evitar el brillo en Torremolinos</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Benidorm</H2>
      <div className="mb-8"><PreciosOficio oficio="maquillaje" grande /></div>
      <P>De Benidorm no hay bastantes precios publicados, así que estos son de salones de ciudades grandes. <S>El peinado casi nunca va incluido: pregúntalo en el primer mensaje.</S></P>
      <H2 id="pelo">El pelo con viento</H2>
      <Lista color={C} filas={[
        { que: 'Repartir', como: 'Una horquilla en cada sitio que pesa. Seis bien puestas sujetan más que quince juntas en la nuca.' },
        { que: 'Cruzarlas', como: 'Dos en forma de equis no se mueven. Una sola se va resbalando.' },
        { que: 'El lado ondulado, hacia dentro', como: 'Casi todo el mundo las pone al revés. Las ondas son las que agarran.' },
        { que: 'Laca antes de clavar', como: 'En el mechón, no al final. Con el pelo recién lavado no agarra nada: mejor lavarlo el día antes.' },
      ]} />
      <P>El velo, con peineta y dos horquillas a cada lado. En una terraza alta hace de vela, y tira.</P>
      <FotoGrande foto={foto('maqbenid-2', 'La playa de Levante de Benidorm con las torres al fondo', '50% 50%')} pie="Abajo, brisa. En la planta treinta, otra cosa." />
      <H2 id="hotel">En la habitación del hotel</H2>
      <Lista color={C} filas={[
        { que: 'Una silla sin ruedas y una mesa', como: 'Pídelas en recepción. En la cama no se maquilla a nadie.' },
        { que: 'El aire, encendido una hora antes', como: 'La piel tiene que estar seca y fresca cuando empieza.' },
        { que: 'El ascensor', como: 'En temporada alta y a la hora de la playa tarda. Sal con margen y sin correr.' },
        { que: 'La ropa', como: 'Camisa abierta por delante. Una camiseta por la cabeza se lleva el trabajo de una hora.' },
      ]} />
      <H2 id="calor">Calor y sudor</H2>
      <P>En Alicante, la estación de <A href={CLIMA}>AEMET</A> que usamos de referencia, agosto llega a 30,8 grados de máxima media y no baja de 21 por la noche. Poca base, pestañas resistentes al agua y papel secante en el bolso.</P>
      <P>Mayo y octubre son otra historia: 24 y 25 grados. El maquillaje dura más y la maquilladora tiene más huecos.</P>
      <H2 id="despedida">Si sois un grupo</H2>
      <P>Haced una lista con horas y pegadla en la puerta. Primero quien menos prisa tiene, y quien se casa, la penúltima: así queda una persona de margen por si algo se retrasa.</P>
      <P>Pedid todas lo mismo de base y cambiad solo el labio o el ojo. Se tarda la mitad y en la foto quedáis de grupo, no de uniforme.</P>
    </GuiaRevista>
  );
}
