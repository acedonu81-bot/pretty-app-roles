import { Brush, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import LaPrimeraBrocha from '@/components/blog-guia/LaPrimeraBrocha';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaNoviaInvitada, respuestaOficio } from '@/data/preciosOficios';

const path = '/blog/maquillaje-eventos-ibiza';
const C = '#0E7490';

export default function BlogMaquillajeIbiza() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora en Ibiza para bodas y eventos: precio y horarios 2027" h1="Maquilladora en Ibiza: cuánto cuesta y a qué hora citarla para llegar al atardecer"
      metaDesc="Cuánto cuesta una maquilladora en Ibiza para bodas y eventos en 2027 y a qué hora citarla según el mes, la puesta de sol y cuántas personas se maquillan."
      entradilla="En junio el sol cae al mar pasadas las nueve. Todo lo demás, hasta la primera brocha, se cuenta hacia atrás desde ahí."
      publicada="2026-06-29" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Maquillaje"
      migas={[{ nombre: 'Contratar maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Ibiza' }]}
      foto={fotoCiudad('ibiza')!} color={C}
      pieza={<LaPrimeraBrocha articulo={path} />}
      indice={[{ id: 'pieza', label: 'La primera brocha' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'luz', label: 'La cara a esa hora' }, { id: 'isla', label: 'Lo que tiene la isla' }]}
      pregunta="¿Te maquillan o maquillas?"
      caminos={[
        { id: 'novia', titulo: 'Busco maquilladora', Icon: Heart, color: C, indice: [{ id: 'fuera', label: 'Si vienes de fuera' }], contenido: <>
          <H2 id="fuera">Si vienes de fuera</H2>
          <Lista color={C} filas={[
            { que: 'La prueba', como: 'Hazla el viaje en el que venís a ver el sitio. Si no hay viaje, dos días antes de la boda, no la víspera.' },
            { que: 'El idioma', como: 'Llévale tres fotos: una que sí, una que no y una tuya de un día que te vieras guapa. Se entiende en cualquier lengua.' },
            { que: 'El sol de antes', como: 'La marca del biquini no se tapa con base. Crema alta toda la semana y tirantes parecidos a los del vestido.' },
            { que: 'La villa', como: 'Pregunta si llega un coche hasta la puerta y mándale la ubicación, no la dirección. Los caminos de tierra no salen en el navegador.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y la zona de la isla" texto="Las maquilladoras que pueden ir te contestan con su precio." boton="Ver maquilladoras en Ibiza" href="/contratar-maquillaje/ibiza" />
        </> },
        { id: 'pro', titulo: 'Soy maquilladora', Icon: Brush, color: '#9D174D', indice: [{ id: 'temporada', label: 'La temporada en la isla' }], contenido: <>
          <H2 id="temporada">La temporada en la isla</H2>
          <P>De mayo a octubre se juntan bodas, villas, barcos y clubes. No todo paga igual ni a la misma hora: las bodas acaban a media tarde y una sala te quiere de noche. Con dos o tres clubes fijos y las bodas de los sábados se hace una temporada.</P>
          <P>Si vienes de fuera, cuenta el alojamiento antes de decir que sí. En verano se lleva buena parte de lo que ganas.</P>
          <Invitacion color="#9D174D" titulo="Que te vean antes de mayo" texto="Tus fotos, tu tarifa y si te mueves por toda la isla." boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cobra una maquilladora en Ibiza?', a: respuestaOficio('maquillaje', 'Ibiza') },
        { q: '¿A qué hora se pone el sol en Ibiza?', a: 'A mediados de junio, sobre las nueve y veinte. A mediados de septiembre, sobre las ocho. A mediados de octubre, poco después de las siete.' },
        { q: '¿Cuánto se tarda en maquillar a una novia?', a: 'Una hora y cuarto, más o menos, y unos cuarenta minutos por cada persona más. Con cuatro o más personas compensa que vengan dos maquilladoras.' },
        { q: '¿Cuesta lo mismo novia que invitada?', a: respuestaNoviaInvitada },
        { q: '¿Hay maquilladoras para fiestas y clubes?', a: 'Sí. Purpurina, pintura de cara y maquillaje de baile se pagan por horas, no por persona. Di cuánta gente esperas y a qué hora empieza la cola.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía de maquillaje de novia</A> o mira <A href="/blog/precio-catering-ibiza">el catering en Ibiza</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Ibiza</H2>
      <PreciosOficio oficio="maquillaje" grande />
      <P>Son precios de Madrid, Barcelona y Valencia, porque de la isla no hay bastantes publicados. <S>En agosto espera más, por el alojamiento y porque todo el mundo se casa a la vez.</S> En mayo y octubre se habla mejor.</P>
      <H2 id="luz">La cara a esa hora</H2>
      <P>Durante la última hora la luz se vuelve naranja. Favorece a todo el mundo, pero se come los colores. Un labio rosa pálido desaparece, y uno coral parece rojo.</P>
      <Lista color={C} filas={[
        { que: 'Dos tonos más', como: 'Labios y colorete, dos puntos por encima de lo que te pondrías para la oficina. En el espejo de la villa parece mucho. En la cala, no.' },
        { que: 'Sin purpurina', como: 'Con el sol de frente, cada brillo es un punto blanco en la foto. Guárdala para la fiesta.' },
        { que: 'La prueba, a las ocho', como: 'Si haces prueba, que sea a la misma hora que la boda y fuera de casa. Es la única forma de verlo.' },
      ]} />
      <FotoGrande foto={foto('maqibz-2', 'Una mujer se aparta el pelo junto al mar con la luz naranja de la tarde', '50% 25%')} pie="Así cambia la piel en la última hora de sol." />
      <H2 id="isla">Lo que tiene la isla</H2>
      <P>Viento por la tarde en las calas del oeste, que son justo las del atardecer. Arena que salta. Y coches parados en agosto entre Sant Antoni y Cala Conta. Suma media hora al trayecto y pide a la maquilladora que se quede hasta la ceremonia: un retoque en la arena vale más que todo el fijador del mundo.</P>
    </GuiaRevista>
  );
}
