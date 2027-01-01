import { Brush, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import PintaLaRaya from '@/components/blog-guia/PintaLaRaya';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaNoviaInvitada, respuestaOficio } from '@/data/preciosOficios';

const FALLAS = 'https://www.visitvalencia.com/agenda-valencia/programa-de-fallas-2027';
const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=8416&k=val';

const path = '/blog/maquillaje-eventos-valencia';
const C = '#9F1239';

export default function BlogMaquillajeValencia() {
  return (
    <GuiaRevista
      path={path} titulo="Maquillaje para eventos en Valencia: precio 2027 y Fallas" h1="Maquilladora en Valencia: cuánto cuesta y cómo reservar en Fallas"
      metaDesc="Cuánto cuesta una maquilladora para una boda o un evento en Valencia en 2027, a qué hora pedirla en Fallas y qué aguanta con la humedad de julio."
      entradilla="En Valencia hay una hora en la que no se puede pintar una raya. Pruébalo y luego mira los precios."
      publicada="2026-05-27" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Maquillaje"
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Valencia' }]}
      foto={fotoCiudad('valencia')!} color={C}
      pieza={<PintaLaRaya articulo={path} />}
      indice={[{ id: 'pieza', label: 'La raya y la mascletà' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'fallas', label: 'Una mañana de Fallas' }, { id: 'humedad', label: 'Que aguante en julio' }, { id: 'sitio', label: 'Centro, playa o alquería' }]}
      pregunta="¿Buscas maquilladora o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco maquilladora', Icon: Sparkles, color: C, indice: [{ id: 'pedir', label: 'Qué contarle' }], contenido: <>
          <H2 id="pedir">Qué contarle el primer día</H2>
          <Lista color={C} filas={[
            { que: 'Cuántas sois', como: 'Una novia y tres invitadas no caben en la misma hora. Cuenta tres cuartos de hora por invitada y el doble para la novia.' },
            { que: 'A qué hora salís', como: 'No la hora de la ceremonia: la de cruzar la puerta. Desde ahí se cuenta hacia atrás.' },
            { que: 'Dónde', como: 'Una mesa junto a una ventana y un enchufe. Lo demás lo trae ella.' },
            { que: 'Una foto tuya', como: 'Sin filtros y con luz de día. Sirve más que diez fotos de famosas.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántas sois" texto="Las maquilladoras que tengan hueco te contestan con su precio." boton="Ver maquilladoras en Valencia" href="/contratar-maquillaje/valencia" />
        </> },
        { id: 'soy', titulo: 'Soy maquilladora', Icon: Brush, color: '#1D4ED8', indice: [{ id: 'marzo', label: 'Llenar marzo' }], contenido: <>
          <H2 id="marzo">Llenar marzo sin volverte loca</H2>
          <P>En Fallas te van a llamar todas para las mismas horas. Pon un precio para la madrugada y otro para el resto del día, y dilo desde el primer mensaje.</P>
          <P>Agrupa por barrios. Con calles cortadas, ir de Ruzafa a Campanar puede costarte la clienta siguiente. Si un casal te junta a cinco falleras en el mismo sitio, hazles precio: te ahorras cuatro viajes.</P>
          <Invitacion color="#1D4ED8" titulo="Que te encuentren antes de marzo" texto="Tus trabajos, tu tarifa y hasta dónde vas." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una maquilladora en Valencia?', a: respuestaOficio('maquillaje', 'Valencia') },
        { q: '¿Es más caro el maquillaje de novia que el de invitada?', a: respuestaNoviaInvitada },
        { q: '¿A qué hora hay que pedir cita para la ofrenda?', a: 'Empieza por la hora a la que sale tu comisión y resta dos horas y media: peinado, maquillaje, traje y el camino a pie. El peinado con los moños va antes que la cara.' },
        { q: '¿Qué maquillaje aguanta la humedad de Valencia?', a: 'Capas finas, productos en crema fijados con polvo y máscara resistente al agua. Lleva papel secante en el bolso: quita el brillo sin añadir más base.' },
        { q: '¿Puede venir a casa o al hotel?', a: 'Muchas trabajan a domicilio. Pregunta por el desplazamiento y dónde se aparca, sobre todo si estás en el centro histórico o en una alquería fuera de la ciudad.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía del maquillaje de novia</A> o mira <A href="/contratar-maquillaje/valencia">las maquilladoras de Valencia</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Valencia</H2>
      <PreciosOficio oficio="maquillaje" ciudad="Valencia" grande />
      <P>Algunos de esos salones son valencianos y otros de Madrid y Barcelona. <S>Compara siempre lo mismo: con prueba o sin prueba, en el salón o en tu casa.</S></P>
      <H2 id="fallas">Una mañana de Fallas</H2>
      <P>Del 1 al 19 de marzo hay mascletà cada día a las dos en la plaza del Ayuntamiento, según <A href={FALLAS}>el programa de 2027</A>. Si te maquillan por el centro, la cita se organiza alrededor de esa hora.</P>
      <Lista color={C} filas={[
        { que: 'Primero el pelo', como: 'Los moños y las peinetas llevan laca, y la laca mancha una cara ya pintada. Peluquería antes, siempre.' },
        { que: 'Antes de la una', como: 'A partir de ahí el centro se llena y no se cruza una calle. Que la maquilladora llegue con margen o que se quede a verla contigo.' },
        { que: 'Colores que hablen con el traje', como: 'Enséñale una foto de la seda. Un labial que compite con el espolín cansa en todas las fotos.' },
        { que: 'Para la ofrenda', como: 'Se llora. Máscara resistente al agua y nada de brillo debajo de los ojos.' },
      ]} />
      <FotoGrande foto={foto('maqval-2', 'Mesas de boda montadas en un patio con paredes de ladrillo y plantas', '50% 60%')} pie="Un patio es sombra a las seis y luz de lado a las ocho. Dile a qué hora son las fotos." />
      <H2 id="humedad">Que aguante en julio</H2>
      <P>En julio y agosto la máxima media ronda los 30 grados y la humedad no baja del 67 %, según <A href={CLIMA}>AEMET</A>. No es un calor seco: la cara brilla aunque estés quieta.</P>
      <P>Menos base, no más. Una capa fina que deje ver la piel se retoca; una gruesa se cuartea. Y pide que te deje hecha una bolsita con papel secante, el labial y un bastoncillo.</P>
      <H2 id="sitio">Centro, playa o alquería</H2>
      <Lista color={C} filas={[
        { que: 'En el centro', como: 'Busca un sitio donde vestirte a pie de la iglesia. Los coches no entran en muchas calles.' },
        { que: 'En la Malvarrosa', como: 'Viento de cara. Pelo recogido por delante y labial mate, que el brillo se pega al pelo.' },
        { que: 'En una alquería', como: 'Entre huertos hay mosquitos al caer la tarde. Ponte el repelente antes de que te maquillen, no después.' },
      ]} />
    </GuiaRevista>
  );
}
