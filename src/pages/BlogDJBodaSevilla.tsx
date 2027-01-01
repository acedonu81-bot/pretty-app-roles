import { Headphones, Heart } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import NoLaCortes from '@/components/blog-guia/NoLaCortes';
import PreciosBodaCiudad from '@/components/PreciosBodaCiudad';
import { foto } from '@/components/blog-guia/fotos';
import { fotoCiudad } from '@/data/fotosCiudad';
import { respuestaPrecioBoda } from '@/data/preciosBodaCiudad';

const CLIMA = 'https://www.aemet.es/es/serviciosclimaticos/datosclimatologicos/valoresclimatologicos?l=5783&k=and';

const path = '/blog/dj-bodas-sevilla';
const C = '#9A3412';

export default function BlogDJBodaSevilla() {
  return (
    <GuiaRevista
      path={path} titulo="DJ para bodas en Sevilla: precio 2027 y cuándo van las sevillanas" h1="DJ para bodas en Sevilla: cuánto cuesta y cuándo van las sevillanas"
      metaDesc="Cuánto cuesta un DJ para una boda en Sevilla en 2027, cuándo poner las sevillanas sin vaciar la pista y a qué hora se puede bailar en una hacienda."
      entradilla="Un DJ de fuera pone sevillanas. Uno que sabe, las deja acabar. Prueba tú."
      publicada="2026-06-02" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="DJ"
      migas={[{ nombre: 'Contratar DJ', href: '/contratar-dj' }, { nombre: 'Bodas en Sevilla' }]}
      foto={fotoCiudad('sevilla')!} color={C}
      pieza={<NoLaCortes articulo={path} />}
      indice={[{ id: 'pieza', label: 'No la cortes' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'sevillanas', label: 'Cuándo van las sevillanas' }, { id: 'calor', label: 'La hora del baile' }, { id: 'sitio', label: 'Hacienda, centro o Aljarafe' }]}
      pregunta="¿Os casáis o pinchas?"
      caminos={[
        { id: 'pareja', titulo: 'Nos casamos', Icon: Heart, color: C, indice: [{ id: 'pregunta', label: 'Qué preguntarle al DJ' }], contenido: <>
          <H2 id="pregunta">Qué preguntarle al DJ</H2>
          <Lista color={C} filas={[
            { que: 'Qué sevillanas pondría', como: 'Si te nombra tres sin pensar, va bien. Si te dice «las típicas», pídele una lista.' },
            { que: 'Qué hace cuando se vacía la pista', como: 'La respuesta buena es una canción, no una explicación.' },
            { que: 'Si trae sonido para el cóctel', como: 'En una hacienda el patio y el salón están lejos. Hace falta un segundo equipo, aunque sea pequeño.' },
            { que: 'Cómo se turna con el coro o el grupo', como: 'Si contratáis flamenco en directo, que hablen entre ellos antes. Lo peor es un hueco de diez minutos cambiando cables.' },
          ]} />
          <Invitacion color={C} titulo="Di el día y el sitio" texto="Escuchas cómo pinchan, ves su precio y eliges." boton="Ver DJs en Sevilla" href="/contratar-dj/sevilla" />
        </> },
        { id: 'dj', titulo: 'Soy DJ', Icon: Headphones, color: '#1E3A8A', indice: [{ id: 'cambio', label: 'De las palmas al bombo' }], contenido: <>
          <H2 id="cambio">De las palmas al bombo</H2>
          <P>Las sevillanas van en tres y casi todo lo demás en cuatro, así que no se pueden mezclar por el ritmo. No lo intentes: usa el remate. Corte seco, medio segundo de silencio y entra el siguiente con un principio que se reconozca.</P>
          <P>Lleva tandas de cuatro preparadas, de la primera a la cuarta. Quien baila las espera en ese orden.</P>
          <Invitacion color="#1E3A8A" titulo="Que te escriban las parejas de Sevilla" texto="Tu tarifa, tus sesiones y hasta dónde vas." boton="Crear mi perfil de DJ" href="/auth?mode=register&role=dj" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta un DJ para una boda en Sevilla?', a: respuestaPrecioBoda('sevilla') },
        { q: '¿Cuándo se ponen las sevillanas en una boda?', a: 'Al principio del baile o al final del cóctel, cuando los mayores siguen en pie. Una tanda de cuatro basta. Si la pista pide más, se pone otra más tarde.' },
        { q: '¿A qué hora empieza el baile en verano?', a: 'Con una máxima media de 36 grados en julio, no antes de las doce de la noche. Ceremonia hacia las ocho y media, cóctel con la última luz y cena larga.' },
        { q: '¿Conviene contratar flamenco en directo además del DJ?', a: 'Queda muy bien en el cóctel, con media hora o tres cuartos. Para el baile, DJ. Que el grupo te diga si trae su sonido o usa el del DJ.' },
        { q: '¿Qué fechas se llenan antes?', a: 'Mayo, septiembre y octubre, que son las que mejor tiempo tienen. Evita los días de Feria y de Semana Santa: ni hotel, ni taxi, ni músicos.' },
      ]}
      sigue={<>Sigue con <A href="/blog/10-errores-contratar-dj-boda">los diez errores al contratar DJ</A> o mira <A href="/blog/dj-bodas-cordoba">las bodas en Córdoba</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta un DJ de boda en Sevilla</H2>
      <PreciosBodaCiudad ciudad="sevilla" grande>
        <P>Son tarifas de DJs andaluces, no solo de Sevilla. <S>Lo que más mueve la cuenta son las horas</S>, y aquí las bodas son largas.</P>
      </PreciosBodaCiudad>
      <H2 id="sevillanas">Cuándo van las sevillanas</H2>
      <Lista color={C} filas={[
        { que: 'Al salir de la iglesia', como: 'Si hay coro rociero, el DJ no toca nada. Es su momento.' },
        { que: 'Al final del cóctel', como: 'La gente ya ha bebido algo y todavía no se ha sentado. Una tanda y se corre la voz.' },
        { que: 'Para abrir el baile', como: 'Después del vuestro. Saca a la pista a tres generaciones a la vez, y eso no lo hace otra música.' },
        { que: 'De madrugada', como: 'Solo si las piden. A esa hora ya mandan las rumbas.' },
      ]} />
      <FotoGrande foto={foto('djsev-2', 'Una mujer con una flor roja en el pelo y traje negro de flamenca en la plaza de España', '50% 22%')} pie="Si va alguien vestido así a tu boda, ya sabes qué canción toca." />
      <H2 id="calor">La hora del baile</H2>
      <P>En julio y agosto la máxima media pasa de 35 grados, según <A href={CLIMA}>AEMET</A>. En mayo se queda en 27 y en octubre en 26. Por eso en primavera se baila al atardecer y en verano, de madrugada.</P>
      <P>Pide sombra para la mesa del DJ desde que monta. El equipo aguanta peor el sol que los invitados.</P>
      <H2 id="sitio">Hacienda, centro o Aljarafe</H2>
      <Lista color={C} filas={[
        { que: 'Hacienda', como: 'Hacia Carmona, Utrera o Dos Hermanas. Patio grande y salón aparte. Cuenta dos equipos de sonido y un autobús de vuelta.' },
        { que: 'Centro', como: 'Casas palacio con vecinos pared con pared. Pregunta la hora a la que se cierra el patio, que no es la misma que la del salón.' },
        { que: 'Aljarafe', como: 'Cerca y con aire por la noche. Mira hacia dónde apuntan los altavoces: hay urbanizaciones al lado.' },
      ]} />
    </GuiaRevista>
  );
}
