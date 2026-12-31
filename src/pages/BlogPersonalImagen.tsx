import { Building2, UserRound } from 'lucide-react';
import GuiaRevista, { A, Cifra, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QueSeParen from '@/components/blog-guia/QueSeParen';
import { foto } from '@/components/blog-guia/fotos';
import { STAFF } from '@/data/preciosDjFuentes';
import { MINIMO_JORNADA, rangoPersonal, respuestaAzafatas } from '@/data/preciosOficios';

/* Sin precios de promotoras, modelos ni presentadoras: los que había no tenían
   fuente (31 dic 2026). Solo la tarifa de XPEAK y el salario mínimo. */
const path = '/blog/personal-de-imagen-ferias-y-congresos';
const C = '#1D4ED8';

export default function BlogPersonalImagen() {
  return (
    <GuiaRevista
      path={path} titulo="Personal de imagen para ferias y congresos: precios 2027" h1="Personal de imagen para ferias y congresos: precios en España (2027)"
      metaDesc="Azafatas y promotoras para ferias y congresos en 2027: cuánto cuesta una jornada, cuántas personas necesita tu stand y qué darles antes de que abran las puertas."
      entradilla="El stand ha costado un dineral. Y quien decide si alguien se para delante es la persona que has contratado el martes por correo."
      publicada="2026-05-23" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }}
      migas={[{ nombre: 'Azafatas', href: '/contratar-azafata' }, { nombre: 'Ferias y congresos' }]}
      foto={foto('imagen-1', 'Mostrador de un expositor en una feria de turismo de Madrid, con visitantes haciendo cola', '50% 85%')} color={C}
      pieza={<QueSeParen articulo={path} />}
      indice={[{ id: 'pieza', label: 'Que se paren' }, { id: 'cuesta', label: 'Cuánto cuesta una jornada' }, { id: 'cuantas', label: 'Cuántas personas hacen falta' }, { id: 'quien', label: 'A quién necesitas' }]}
      pregunta="¿Montas el stand o trabajas en él?"
      caminos={[
        { id: 'empresa', titulo: 'Monto el stand', Icon: Building2, color: C, indice: [{ id: 'hoja', label: 'La hoja que hay que darles' }], contenido: <>
          <H2 id="hoja">La hoja que hay que darles</H2>
          <P>Una cara, la víspera. No el dossier de la empresa, que no lo va a leer nadie en el metro.</P>
          <Lista color={C} filas={[
            { que: 'Qué vendéis', como: 'En una frase que entendería tu cuñado. Si no te sale, el problema del stand no es la azafata.' },
            { que: 'A quién buscáis', como: '«Compradores de hostelería», no «todo el mundo». Así sabe a quién soltar rápido.' },
            { que: 'Las cinco preguntas', como: 'Las que os hacen siempre, con su respuesta. Precio incluido, o qué decir si no se puede decir.' },
            { que: 'A quién avisar', como: 'Nombre y teléfono de quien cierra. Que no se quede con un cliente bueno en la mano buscando a alguien.' },
            { que: 'Los descansos', como: 'Escritos. Ocho horas de pie con zapatos nuevos no las aguanta nadie sonriendo.' },
          ]} />
          <Invitacion color={C} titulo="Di la feria y los días" texto="Te escriben las que están libres esas fechas y cerca del recinto." boton="Ver azafatas" href="/contratar-azafata" />
        </> },
        { id: 'trabajo', titulo: 'Trabajo en él', Icon: UserRound, color: '#0F766E', indice: [{ id: 'pide', label: 'Lo que debes preguntar tú' }], contenido: <>
          <H2 id="pide">Lo que debes preguntar tú</H2>
          <P>Cuánto es la jornada de verdad, con el montaje y la formación dentro. Si la ropa la ponen ellos. Si hay contrato y alta, que tiene que haberla. Y quién paga el transporte cuando el recinto está donde acaba el metro.</P>
          <P>En tu perfil, los idiomas primero y con la verdad. «Inglés medio» en un congreso médico se nota a los dos minutos. Pon también qué ferias has hecho: la segunda vez ya sabes dónde está el baño, y eso vale más de lo que parece.</P>
          <Invitacion color="#0F766E" titulo="Que te encuentren antes de la próxima feria" boton="Crear mi perfil" href="/auth?mode=register&role=azafata" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una azafata para una feria?', a: `${respuestaAzafatas}` },
        { q: '¿Qué es el personal de imagen para eventos?', a: 'Es quien recibe y habla con la gente en nombre de tu marca: azafatas, promotoras, modelos y presentadoras en ferias, congresos, lanzamientos y actos de empresa.' },
        { q: '¿Cuántas azafatas necesito para una feria?', a: 'Dos como mínimo, aunque el stand sea pequeño, para que una pueda comer o ir al baño. A partir de ahí depende de la gente que pase: si hay ratos con tres visitantes esperando, falta una.' },
        { q: '¿La ropa la pone la empresa o la azafata?', a: 'Lo que acordéis. Si quieres los colores de la marca, ponla tú y pide las tallas con dos semanas. Si basta con ir de negro, dilo tal cual y di también qué zapatos.' },
        { q: '¿Con cuánta antelación hay que contratar?', a: 'Para las ferias grandes, un mes o mes y medio, porque todos buscan los mismos días. Para un acto pequeño de empresa suele bastar con una o dos semanas.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-azafatas-madrid">cuánto cuestan las azafatas en Madrid</A> o con <A href="/blog/como-contratar-personal-para-un-evento">cómo contratar personal para un evento</A>.</>} tag="Staff"
    >
      <P>Con «personal de imagen» se pide de todo: desde alguien que entregue acreditaciones a alguien que <S>pare a un desconocido y le interese</S>. Son trabajos distintos y no los hace bien la misma persona.</P>
      <H2 id="cuesta">Cuánto cuesta una jornada</H2>
      <Cifra n={rangoPersonal(8)} color={C}>cuesta una persona 8 horas, con la tarifa de las {STAFF.n} personas de sala y azafatas que la publican en XPEAK. Son pocas: tómalo como orientación.</Cifra>
      <P>Si la contratas tú con nómina, el mínimo legal en 2027 es de <A href={MINIMO_JORNADA.url}>{MINIMO_JORNADA.a2027} por jornada</A>, más la Seguridad Social. Si vas con agencia, súmale su margen y que te lo enseñe aparte. Los precios de agencia no están publicados en ningún sitio, así que pide dos y compara.</P>
      <H2 id="cuantas">Cuántas personas hacen falta</H2>
      <P>Dos, aunque el stand sea de nueve metros. Con una sola, a la hora de comer no hay nadie, y a la hora de comer es cuando pasea el que ha terminado sus reuniones.</P>
      <P>¿Más? Quédate media hora mirando el primer día. Si hay gente que espera y se va, falta una persona. Si dos hablan entre ellas, sobra.</P>
      <H2 id="quien">A quién necesitas</H2>
      <Lista color={C} filas={[
        { que: 'Recibir', como: 'Una azafata de congreso. Acreditaciones, orientar, idiomas. Que no pierda la calma con cuarenta personas a la vez.' },
        { que: 'Parar gente', como: 'Una promotora. Que le guste hablar y que encaje bien un «no».' },
        { que: 'Enseñar', como: 'Alguien tuyo. El producto lo explica mejor quien lo conoce; ella le trae a la gente.' },
        { que: 'Presentar', como: 'Una presentadora, si hay escenario. Pídele un vídeo hablando, no el book.' },
      ]} />
    </GuiaRevista>
  );
}
