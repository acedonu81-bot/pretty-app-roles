import { Music, Sparkles } from 'lucide-react';
import GuiaRevista, { A, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import RepiteLosPasos from '@/components/blog-guia/RepiteLosPasos';
import PreciosDj from '@/components/PreciosDj';
import { foto } from '@/components/blog-guia/fotos';
import { BAILE } from '@/data/clasesDeBaile';

const path = '/blog/bailarines-para-eventos';
const C = '#6B21A8';

export default function BlogBailarinesParaEventos() {
  return (
    <GuiaRevista
      path={path} titulo="Bailarines para eventos: precio 2027 y qué contratar" h1="Bailarines para eventos: cuánto cuestan y qué formato elegir"
      metaDesc="Cuánto cuesta contratar bailarines para una boda o un evento en 2027, qué diferencia hay entre un número, un taller y animar la pista, y qué suelo necesitan."
      entradilla="Cuatro minutos de baile son dos semanas de ensayo. Eso es lo que se paga."
      publicada="2026-07-16" revisada={{ iso: '2027-01-01', texto: '1 de enero de 2027' }} tag="Baile"
      migas={[{ nombre: 'Bailarines', href: '/contratar-bailarin' }, { nombre: 'Para eventos' }]}
      foto={foto('bailev-1', 'Un grupo de bailarinas con vestuario actúa sobre un escenario', '50% 45%')} color={C}
      pieza={<RepiteLosPasos articulo={path} />}
      indice={[{ id: 'pieza', label: 'Repite los pasos' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'formatos', label: 'Número, taller o pista' }, { id: 'suelo', label: 'El suelo y el sitio' }, { id: 'musica', label: 'La música' }, { id: 'momento', label: 'Cuándo salen' }]}
      pregunta="¿Los buscas o bailas?"
      caminos={[
        { id: 'busco', titulo: 'Organizo un evento', Icon: Sparkles, color: C, indice: [{ id: 'decir', label: 'Qué decirles' }], contenido: <>
          <H2 id="decir">Qué decirles</H2>
      <Lista color={C} filas={[
        { que: 'Para qué los quieres', como: 'Que los miren, que enseñen o que llenen la pista. Son tres trabajos distintos.' },
        { que: 'Cuánto mide el sitio', como: 'Largo, ancho y alto. Con una lámpara baja no hay portés.' },
        { que: 'De qué es el suelo', como: 'Hierba, baldosa o moqueta. Cambia los zapatos y a veces el número.' },
        { que: 'Dónde se cambian', como: 'Una habitación con espejo y llave. El baño de invitados no vale.' },
      ]} />
          <Invitacion color={C} titulo="Di el día y qué tenéis en mente" texto="Ves a quién hay y le escribes tú." boton="Ver bailarines" href="/contratar-bailarin" />
        </> },
        { id: 'soy', titulo: 'Soy bailarín', Icon: Music, color: '#9A3412', indice: [{ id: 'tres', label: 'Ten tres cosas preparadas' }], contenido: <>
          <H2 id="tres">Ten tres cosas preparadas</H2>
          <P>Un número de cuatro minutos que salga en cualquier suelo. Un taller de media hora para gente que no ha bailado nunca. Y un vídeo de cada uno, grabado en una fiesta y no en la escuela.</P>
          <P>Pide fotos del sitio antes de dar precio. Y pon por escrito cuántas personas van, cuántos ensayos lleva y quién paga el vestuario.</P>
          <Invitacion color={"#9A3412"} titulo="Que te llamen de las fiestas" texto="Tu estilo, tu vídeo y tu zona." boton="Crear mi perfil" href="/auth?mode=register&role=bailarin" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta contratar bailarines para un evento?', a: `Depende de cuántos son y de si hay que ensayar algo nuevo. Como casos reales, un ayuntamiento pagó ${BAILE.gala.precio} por dos bailarinas de escuela en una gala, ${BAILE.fiesta.precio} por un número en una fiesta mayor y ${BAILE.taller.precio} por cada taller de bachata.` },
        { q: '¿Cuánto dura un número de baile?', a: 'Entre tres y cinco minutos por pieza. Dos o tres piezas con un cambio de ropa llenan un cuarto de hora, que es lo máximo para una cena.' },
        { q: '¿Qué funciona mejor en una boda?', a: 'Un taller corto antes del baile, si los invitados son marchosos. Un número sorpresa, si sois más de mirar. Las dos cosas seguidas cansan.' },
        { q: '¿Qué suelo necesitan?', a: 'Liso, seco y sin cables. Sobre hierba o gravilla hace falta una tarima. Preguntad las medidas: una pareja se apaña con cuatro por cuatro metros.' },
        { q: '¿Con cuánto tiempo se contratan?', a: 'Si traen un número hecho, un mes o dos. Si hay que montar algo para vosotros, tres meses, porque hay que juntar a todos para ensayar.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-bailarin-instructor-salsa-bachata">cuánto cobra un profesor de salsa o bachata</A> o con <A href="/blog/ideas-eventos-empresa-originales">ideas para eventos de empresa</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosDj grande filas={[
        { que: 'Dos bailarinas de escuela en una gala', precio: BAILE.gala.precio },
        { que: 'Una clase magistral de hora y media', precio: BAILE.magistral.precio },
        { que: 'Taller de bachata en una fiesta, por sesión', precio: BAILE.taller.precio },
        { que: 'Un número de baile en una fiesta mayor', precio: BAILE.fiesta.precio },
      ]} fuentes={['baile']}>
        <P>Son contratos reales, no medias. <S>Lo que sube el precio no son los minutos: son las personas, los ensayos y el viaje.</S></P>
      </PreciosDj>
      <H2 id="formatos">Número, taller o pista</H2>
      <Lista color={C} filas={[
        { que: 'Un número', como: 'Se apaga la sala, salen, bailan y se van. Cuatro minutos que se graban todos los móviles.' },
        { que: 'Un taller', como: 'Media hora y la gente baila algo que no sabía. Rompe el hielo mejor que el vino.' },
        { que: 'Animar la pista', como: 'Dos personas que bailan entre los invitados y tiran de los tímidos. No dan espectáculo: dan permiso.' },
        { que: 'Preparar a los novios', como: 'Cuatro o cinco clases antes de la boda. El día, ni se nota que hubo profesor.' },
      ]} />
      <FotoGrande foto={foto('bailev-2', 'Un grupo de danza india en un escenario con luz roja', '50% 45%')} pie="El vestuario también baila. Pregunta qué traen y dónde lo planchan." />
      <H2 id="suelo">El suelo y el sitio</H2>
      <P>Es lo que más números ha estropeado. Un mármol recién encerado parece una pista de hielo, y una alfombra frena cualquier giro.</P>
      <Lista color={C} filas={[
        { que: 'Mide', como: 'Cuatro por cuatro para una pareja. Ocho por seis para un grupo de cinco.' },
        { que: 'Mira arriba', como: 'Lámparas, vigas, guirnaldas. Alguien va a subir en brazos de alguien.' },
        { que: 'Despeja', como: 'Sin cables, sin copas en el borde y con un metro libre alrededor.' },
        { que: 'Deja que prueben', como: 'Diez minutos con la sala vacía y los zapatos puestos.' },
      ]} />
      <H2 id="musica">La música</H2>
      <P>Que manden la canción en un archivo, ya cortada, dos días antes. Y que el DJ la tenga guardada, no en internet. Un anuncio en mitad de una coreografía se recuerda muchos años.</P>
      <P>El principio y el final los marca quien pincha. Que hablen cinco minutos antes: cómo entran, con qué gesto arranca y qué suena cuando acaban los aplausos.</P>
      <H2 id="momento">Cuándo salen</H2>
      <P>En una cena, entre el plato principal y el postre. En una boda, para abrir el baile. En un acto de empresa, lo primero: con la gente fresca y antes de los discursos.</P>
      <P>Nunca a las dos de la mañana. A esa hora la pista es de los invitados, y quitársela para mirar es apagar la fiesta.</P>
    </GuiaRevista>
  );
}
