import { Brush, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QuitaElBrillo from '@/components/blog-guia/QuitaElBrillo';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { MARBELLA, respuestaMarbella } from '@/data/preciosOficios';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=6155A&k=and';

const path = '/blog/maquillaje-eventos-torremolinos';
const C = '#9D174D';

export default function BlogMaquillajeTorremolinos() {
  return (
    <GuiaRevista
      path={path} titulo="Maquilladora en Torremolinos: precio 2027 y qué pedirle" h1="Maquilladora en Torremolinos: cuánto cuesta y cómo evitar el brillo"
      metaDesc="Cuánto cuesta una maquilladora para bodas y eventos en Torremolinos en 2027, con precios de salones de la costa, y qué llevar para no brillar en las fotos."
      entradilla="Con treinta grados, el brillo vuelve solo. Mira cuánto trabajo da en veinte segundos."
      publicada="2026-06-19" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Maquillaje"
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Torremolinos' }]}
      foto={fotoCiudad('torremolinos')!} color={C}
      pieza={<QuitaElBrillo articulo={path} />}
      indice={[{ id: 'pieza', label: 'Quita el brillo' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'bolso', label: 'Qué llevar en el bolso' }, { id: 'sitio', label: 'Hotel, playa o centro' }, { id: 'hora', label: 'A qué hora empezar' }, { id: 'fiesta', label: 'Si es para una fiesta' }]}
      pregunta="¿Buscas maquilladora o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco maquilladora', Icon: Sparkles, color: C, indice: [{ id: 'pedir', label: 'Qué contarle' }], contenido: <>
          <H2 id="pedir">Qué contarle el primer día</H2>
          <Lista color={C} filas={[
            { que: 'Dónde brillas tú', como: 'Casi siempre frente y nariz. Si es toda la cara, usará otra base y menos cantidad.' },
            { que: 'Cuántas horas tiene que durar', como: 'No es lo mismo una comida que una boda que acaba a las cuatro.' },
            { que: 'En qué hotel estás', como: 'Y en qué planta. Con la maleta de trabajo, el aparcamiento importa.' },
            { que: 'Si usas lentillas o te pican los ojos', como: 'Se evita la purpurina suelta y se cambia el lápiz de dentro.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántas sois" texto="Las maquilladoras que tengan hueco te contestan con su precio." boton="Ver maquilladoras" href="/contratar-maquillaje" />
        </> },
        { id: 'soy', titulo: 'Soy maquilladora', Icon: Brush, color: '#0E5A6B', indice: [{ id: 'hotel', label: 'Trabajar en hoteles' }], contenido: <>
          <H2 id="hotel">Trabajar en hoteles</H2>
          <P>Llama a recepción dos días antes con el nombre de la habitación. Te ahorras diez minutos de «no me consta» con la maleta en la mano y la novia esperando.</P>
          <P>Lleva tu luz y un alargador. Las habitaciones de costa tienen cortina gruesa y el enchufe detrás de la cama. Y deja la mesa más limpia de lo que estaba: te volverán a llamar del hotel.</P>
          <Invitacion color="#0E5A6B" titulo="Que te encuentren en la costa" texto="Tus trabajos, tu tarifa y los idiomas que hablas." boton="Crear mi perfil" href="/auth?mode=register&role=makeup" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una maquilladora en Torremolinos?', a: respuestaMarbella },
        { q: '¿Cómo evito que me brille la cara en una boda de playa?', a: 'Poca base, polvo solo donde brilla y papel secante cada hora. Primero se seca y después, si hace falta, un toque de polvo. Al revés se hacen grumos.' },
        { q: '¿Con cuánto tiempo reservo?', a: 'Para un sábado de junio a septiembre, dos o tres meses. Si quieres prueba, cuenta otra cita unas semanas antes.' },
        { q: '¿Puede venir al hotel?', a: 'Muchas van. Pregunta cuánto suma y pide en recepción que os dejen subir el carrito y una mesa junto a la ventana.' },
        { q: '¿Sirve el maquillaje resistente al agua?', a: 'En pestañas y cejas, sí. En toda la cara no hace falta: pesa más y cuesta quitarlo. Con sudor, lo que funciona es poner menos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía del maquillaje de novia</A> o mira <A href="/blog/maquillaje-eventos-marbella">por qué la prueba engaña en Marbella</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Torremolinos</H2>
      <div className="mb-8"><PreciosDj grande
        filas={[
          { que: 'Novia, en el salón', precio: MARBELLA.novia },
          { que: 'Prueba de novia', precio: MARBELLA.prueba },
          { que: 'Dama de honor', precio: MARBELLA.invitada },
        ]}
        fuentes={['freshaMarbella']}
      /></div>
      <P>De Torremolinos no hay bastantes precios publicados, así que estos son de salones de Fuengirola y Marbella, costa abajo. <S>Son precios de ir tú: si va ella al hotel, pide el total.</S></P>
      <H2 id="bolso">Qué llevar en el bolso</H2>
      <Lista color={C} filas={[
        { que: 'Papel secante', como: 'Quita el brillo sin llevarse la base. Se apoya y se levanta, no se arrastra.' },
        { que: 'Polvo sin color', como: 'Pequeño y con borla. Solo frente y nariz, una o dos veces en toda la noche.' },
        { que: 'El labial que te han puesto', como: 'Pídele un poco en un botecito. Es lo primero que se va, con el aperitivo.' },
        { que: 'Dos bastoncillos', como: 'Para la máscara que se ha corrido después del discurso de tu hermana.' },
      ]} />
      <FotoGrande foto={foto('maqtor-2', 'Playa de La Carihuela en Torremolinos con palmeras y gente paseando', '50% 55%')} pie="La Carihuela. Aquí el brillo te lo da el sol y también la brisa, que humedece la piel." />
      <H2 id="sitio">Hotel, playa o centro</H2>
      <Lista color={C} filas={[
        { que: 'En el hotel', como: 'El aire acondicionado encendido desde antes de empezar. Con la piel caliente no se fija nada.' },
        { que: 'En un chiringuito', como: 'Pelo sujeto y nada pegajoso en los labios. La arena se queda donde haya brillo.' },
        { que: 'En el centro', como: 'Calle peatonal y cuesta hasta la playa. Maquíllate arriba y baja en coche.' },
      ]} />
      <H2 id="hora">A qué hora empezar</H2>
      <P>Cuenta hacia atrás desde las fotos, no desde la ceremonia. Una novia, una hora y media. Cada invitada, unos cuarenta minutos. Y veinte de margen, que siempre se usan.</P>
      <P>En el aeropuerto, aquí al lado, la máxima media de agosto es de 30,8 grados y la de junio de 28,1, según <A href={CLIMA}>AEMET</A>. Con una boda a las seis, maquillarse a las cuatro y quedarse dentro hasta salir es lo que mejor aguanta.</P>
      <H2 id="fiesta">Si es para una fiesta</H2>
      <Lista color={C} filas={[
        { que: 'Despedida', como: 'Algo rápido y para varias. Pide media hora por persona y un solo estilo con cambios de color.' },
        { que: 'Orgullo y fiestas de verano', como: 'Aquí se celebra a lo grande. Purpurina cosmética, no de manualidades, que raya los ojos.' },
        { que: 'Una cena de empresa', como: 'Base ligera y un labio. Se nota que te has arreglado y no que te han maquillado.' },
      ]} />
    </GuiaRevista>
  );
}
