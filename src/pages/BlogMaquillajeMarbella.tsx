import { Brush, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import TuBaseEnAgosto from '@/components/blog-guia/TuBaseEnAgosto';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { MARBELLA, respuestaMarbella } from '@/data/preciosOficios';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=6155A&k=and';

const path = '/blog/maquillaje-eventos-marbella';
const C = '#7C3A1D';

export default function BlogMaquillajeMarbella() {
  return (
    <GuiaRevista
      path={path} titulo="Maquillaje para eventos en Marbella: precio 2027 y la prueba" h1="Maquilladora en Marbella: cuánto cuesta y por qué la prueba de junio engaña"
      metaDesc="Cuánto cuesta una maquilladora en Marbella en 2027, con precios de salones de la zona, cómo acertar el tono si vas a tomar el sol y qué aguanta el calor."
      entradilla="La base que te queda perfecta en la prueba puede no servir el día de la boda. Compruébalo en este cuello."
      publicada="2026-04-26" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Maquillaje"
      migas={[{ nombre: 'Maquillaje', href: '/contratar-maquillaje' }, { nombre: 'Marbella' }]}
      foto={fotoCiudad('marbella')!} color={C}
      pieza={<TuBaseEnAgosto articulo={path} />}
      indice={[{ id: 'pieza', label: 'Encuentra tu base' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'tono', label: 'Acertar con el tono' }, { id: 'calor', label: 'Que aguante el calor' }, { id: 'sitio', label: 'Hotel, villa o playa' }, { id: 'fuera', label: 'Si vienes de fuera' }]}
      pregunta="¿Buscas maquilladora o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco maquilladora', Icon: Sparkles, color: C, indice: [{ id: 'pedir', label: 'Qué contarle' }], contenido: <>
          <H2 id="pedir">Qué contarle el primer día</H2>
          <Lista color={C} filas={[
            { que: 'Si vas a tomar el sol', como: 'Dilo sin vergüenza. Llevará dos o tres tonos y los mezclará esa mañana.' },
            { que: 'Cuántas sois', como: 'Con más de cuatro hace falta otra persona o empezar a las nueve.' },
            { que: 'Dónde te vistes', como: 'Nombre del hotel o de la urbanización, y cómo se entra. En muchas hay que dar la matrícula en la puerta.' },
            { que: 'A qué hora son las fotos', como: 'Con sol alto el brillo se ve más; al atardecer, menos. Cambia el acabado.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y cuántas sois" texto="Las maquilladoras que tengan hueco te contestan con su precio." boton="Ver maquilladoras" href="/contratar-maquillaje" />
        </> },
        { id: 'soy', titulo: 'Soy maquilladora', Icon: Brush, color: '#1D4ED8', indice: [{ id: 'verano', label: 'El verano en la costa' }], contenido: <>
          <H2 id="verano">El verano en la costa</H2>
          <P>Haz la prueba cuando toque, pero apunta el tono como provisional y díselo. La semana de la boda pídele una foto del escote con luz de día. Llegas con la mezcla pensada y no con una sorpresa.</P>
          <P>Cobra el desplazamiento por zonas y dilo antes. De Estepona a Mijas en agosto, a las once de la mañana, no se tarda lo que dice el mapa.</P>
          <Invitacion color="#1D4ED8" titulo="Que te encuentren antes del verano" texto="Tus trabajos, tu tarifa y los idiomas que hablas." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una maquilladora en Marbella?', a: respuestaMarbella },
        { q: '¿Cuándo hago la prueba si me caso en agosto?', a: 'Entre uno y dos meses antes, para decidir ojos, labios y estilo. El tono de la base se ajusta esa misma semana o esa mañana, cuando ya se sabe lo morena que estás.' },
        { q: '¿Cuándo debo dejar de tomar el sol?', a: 'Una semana antes, como poco, y siempre con protección. La piel quemada se pela y no hay base que lo tape. Las marcas del bikini también salen en las fotos.' },
        { q: '¿Qué maquillaje aguanta el calor de Marbella?', a: 'Poca base, en capas finas, fijada con polvo solo donde brilla. Máscara resistente al agua y papel secante en el bolso.' },
        { q: '¿Puede venir al hotel o a la villa?', a: 'Muchas lo hacen. Pregunta cuánto suma el desplazamiento y pide en recepción una mesa alta junto a una ventana.' },
      ]}
      sigue={<>Sigue con <A href="/blog/maquillaje-nupcial-precio-guia">la guía del maquillaje de novia</A> o mira <A href="/blog/maquillaje-eventos-ibiza">cómo se hace en Ibiza</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta en Marbella</H2>
      <div className="mb-8"><PreciosDj grande
        filas={[
          { que: 'Novia, en el salón', precio: MARBELLA.novia },
          { que: 'Prueba de novia', precio: MARBELLA.prueba },
          { que: 'Dama de honor', precio: MARBELLA.invitada },
        ]}
        fuentes={['freshaMarbella']}
      /></div>
      <P>Son precios de ir tú al salón. <S>Si va ella a tu hotel, pide el total con viaje y aparcamiento antes de decir que sí.</S></P>
      <H2 id="tono">Acertar con el tono</H2>
      <Lista color={C} filas={[
        { que: 'Se prueba en el cuello', como: 'En la mano no: suele ser más oscura que la cara. Y en la cara engaña, porque hay rojeces.' },
        { que: 'Junto a una ventana', como: 'Las luces del baño del hotel son amarillas. Lo que ahí iba bien, en la calle es naranja.' },
        { que: 'Esperando diez minutos', como: 'Algunas bases oscurecen al secarse. Póntela, tómate un café y vuelve a mirar.' },
        { que: 'El cuerpo también', como: 'Si la cara está más clara que los hombros, no se aclaran los hombros: se sube la cara.' },
      ]} />
      <FotoGrande foto={foto('marbella-2', 'Paleta de maquillaje con muchos tonos de crudo, rosa y marrón', '50% 50%')} pie="Por eso llevan tantos. El tuyo casi nunca es uno: son dos mezclados." />
      <H2 id="calor">Que aguante el calor</H2>
      <P>En el aeropuerto de Málaga, a media hora larga, la máxima media es de 30,8 grados en agosto, según <A href={CLIMA}>AEMET</A>. En una ceremonia a las seis, sentada al sol, se nota más.</P>
      <P>Maquíllate con el aire acondicionado puesto y quédate diez minutos dentro antes de salir. Si sales sudando de la silla, no se fija nada.</P>
      <H2 id="sitio">Hotel, villa o playa</H2>
      <Lista color={C} filas={[
        { que: 'En un hotel', como: 'Pide la habitación desde las nueve. Si entras a las tres, no da tiempo.' },
        { que: 'En una villa', como: 'Una habitación con puerta para ti. En el salón estarán montando flores y preguntándote cosas.' },
        { que: 'En un club de playa', como: 'Viento y arena. Nada de labial pegajoso y el pelo sujeto por delante.' },
        { que: 'En el casco antiguo', como: 'Calles a pie. Calcula los últimos diez minutos andando, con tacones y cuesta.' },
      ]} />
      <H2 id="fuera">Si vienes de fuera</H2>
      <P>Haz la primera conversación por vídeo, con luz de día y sin maquillar. Manda dos fotos de bodas que te gusten y una que no: la que no te gusta dice más.</P>
      <P>Si llegas dos días antes, haz la prueba entonces. Es justo de tiempo, pero la piel ya es la de la boda y no hay que adivinar nada.</P>
    </GuiaRevista>
  );
}
