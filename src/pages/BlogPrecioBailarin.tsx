import { Footprints, Star } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import EncuentraElUno from '@/components/blog-guia/EncuentraElUno';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { BAILE } from '@/data/clasesDeBaile';

const path = '/blog/precio-bailarin-instructor-salsa-bachata';
const C = '#C2410C';

export default function BlogPrecioBailarin() {
  return (
    <GuiaRevista
      path={path} titulo="Precio de un profesor de salsa o bachata y de un bailarín, 2027" h1="Profesor de salsa y bachata o bailarín para un evento: precios de 2027"
      metaDesc="Cuánto cuesta una clase de salsa o bachata, un taller para una fiesta y una actuación de baile en 2027, con contratos y escuelas que publican su precio."
      entradilla="Cuánto se paga por aprender, por animar una fiesta y por mirar. Y lo primero de todo: encontrar el uno."
      publicada="2026-07-11" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Bailarines"
      migas={[{ nombre: 'Bailarines', href: '/contratar-bailarin' }, { nombre: 'Precios' }]}
      foto={foto('salsab-1', 'Una pareja baila en una sala de luz naranja, ella inclinada hacia atrás', '50% 62%')} color={C}
      pieza={<EncuentraElUno articulo={path} />}
      indice={[{ id: 'pieza', label: 'Encuentra el uno' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'taller', label: 'Un taller en tu fiesta' }, { id: 'boda', label: 'El baile de los novios' }, { id: 'primera', label: 'Tu primera clase' }]}
      pregunta="¿Quieres aprender o enseñas?"
      caminos={[
        { id: 'busco', titulo: 'Busco profesor o bailarín', Icon: Footprints, color: C, indice: [{ id: 'pedir', label: 'Qué contarle' }], contenido: <>
          <H2 id="pedir">Qué contarle</H2>
          <Lista color={C} filas={[
            { que: 'Para qué es', como: 'Aprender, animar una fiesta o ver un número son tres trabajos distintos y tienen tres precios.' },
            { que: 'Cuánta gente y qué nivel', como: 'Con treinta que no han bailado nunca, el profesor viene con micro y con alguien que le ayude.' },
            { que: 'El suelo', como: 'Césped, moqueta o adoquín cambian los zapatos y lo que se puede hacer. Manda una foto.' },
            { que: 'Quién pone la música', como: 'Si hay DJ, que le pase las canciones antes y a la velocidad que él ensaya.' },
          ]} />
          <Invitacion color={C} titulo="Di qué día y para qué" texto="Quien tenga la fecha libre te contesta con su precio." boton="Pedir precio" href="/pedir" />
        </> },
        { id: 'enseno', titulo: 'Doy clases o bailo', Icon: Star, color: '#6D28D9', indice: [{ id: 'tarifa', label: 'Poner tu tarifa' }], contenido: <>
          <H2 id="tarifa">Tres tarifas, no una</H2>
          <P>Pon una para la clase por horas, otra para el taller en una fiesta y otra para la actuación. En la fiesta hay viaje, espera y montaje, aunque bailes media hora. Si solo publicas el precio de la clase, te van a pedir el taller a ese precio.</P>
          <P>Cuelga un vídeo tuyo dando clase, no solo bailando. Quien contrata un taller quiere ver que la gente se ríe y aprende.</P>
          <Invitacion color="#6D28D9" titulo="Que te encuentren" texto="Tus vídeos, tus tarifas y tu ciudad." boton="Crear mi perfil" href="/auth?mode=register" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una clase de salsa o bachata?', a: `En grupo, diez clases cuestan ${BAILE.trimestre.replace('-', ' a ')} en dos escuelas de Barcelona. Un profesor por horas le sale a un ayuntamiento por unos ${BAILE.hora.precio} la hora, con IVA. Una clase privada de prueba para dos, de media hora, cuesta ${BAILE.pruebaPareja}.` },
        { q: '¿Cuánto cuesta un taller de baile para una fiesta?', a: `Un ayuntamiento de la Costa Brava pagó ${BAILE.taller.precio} por cada taller de bachata al aire libre en 2026, con IVA. Una clase magistral de hora y media con un bailarín conocido salió por ${BAILE.magistral.precio}.` },
        { q: '¿Cuántas clases hacen falta para el baile de boda?', a: 'Con cuatro o cinco de una hora llegáis a un baile sencillo de dos minutos. Empezad dos meses antes: lo que cuesta no es aprenderlo, es que salga sin mirar los pies.' },
        { q: '¿Hace falta ir en pareja?', a: 'No. En las clases de grupo se cambia de pareja cada pocos minutos. Pregunta en la escuela, porque algunas cuadran el número de personas antes de empezar.' },
        { q: '¿Qué es más fácil, salsa o bachata?', a: 'La bachata: es más lenta y el paso básico son tres a un lado y tres al otro. En la salsa lo difícil es entrar en el uno, y para eso está la pieza de arriba.' },
      ]}
      sigue={<>Sigue con <A href="/blog/musica-para-bodas-guia">la guía de música para bodas</A> o mira <A href="/contratar-bailarin">bailarines y profesores</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande
        filas={[
          { que: 'Diez clases en grupo, en una escuela', precio: BAILE.trimestre },
          { que: 'Un profesor de bachata, por hora', precio: BAILE.hora.precio },
          { que: 'Taller de bachata en una fiesta, por sesión', precio: BAILE.taller.precio },
          { que: 'Clase magistral de hora y media', precio: BAILE.magistral.precio },
          { que: 'Dos bailarinas de escuela en una gala', precio: BAILE.gala.precio },
          { que: 'Número de baile en una fiesta mayor', precio: BAILE.fiesta.precio },
        ]}
        fuentes={['baile']}
      />
      <P>Son casos concretos, no medias. <S>La misma persona cobra más por una tarde de fiesta que por una hora de clase</S>, y es lógico: ese día no da otra.</P>
      <H2 id="taller">Un taller en tu fiesta</H2>
      <Lista color={C} filas={[
        { que: 'Cuándo', como: 'Al final del cóctel o justo antes del baile. Después de cenar, con el estómago lleno, cuesta el doble.' },
        { que: 'Cuánto', como: 'Media hora. Da para un paso básico, una vuelta y mucha risa. Más se hace clase.' },
        { que: 'Cómo acaba', como: 'Con una canción entera para usar lo aprendido. Que el DJ la tenga lista y enganche con la siguiente.' },
      ]} />
      <FotoGrande foto={foto('salsab-3', 'Un profesor enseña un paso a un grupo en una sala con grandes ventanas', '55% 60%')} pie="El profesor delante y de espaldas: así se copia el paso sin girarlo en la cabeza." />
      <H2 id="boda">El baile de los novios</H2>
      <P>Elegid la canción antes que el profesor y llevadla ya cortada a dos minutos. Ensayad con los zapatos del día y, la última semana, con algo que haga de cola del vestido.</P>
      <P>No hace falta un número de circo. Entrar bien, una vuelta en el estribillo y un final claro hacen más que doce pasos a medias.</P>
      <H2 id="primera">Tu primera clase</H2>
      <P>Zapatos con suela lisa que deje girar, ropa cómoda y una botella de agua. Las zapatillas de correr agarran el suelo y te castigan las rodillas.</P>
      <P>El primer día no se aprende a bailar, se aprende a contar. Si sales sabiendo dónde está el uno, ha ido bien.</P>
    </GuiaRevista>
  );
}
