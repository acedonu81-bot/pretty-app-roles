import { IdCard, Search } from 'lucide-react';
import GuiaRevista, { A, Cifra, FotoGrande, H2, Invitacion, Lista, P, S } from '@/components/blog-guia/GuiaRevista';
import QueTeHanDicho from '@/components/blog-guia/QueTeHanDicho';
import PreciosDj from '@/components/PreciosDj';
import PreciosOficio from '@/components/PreciosOficio';
import { foto } from '@/components/blog-guia/fotos';
import { AZAFATA_ACTO, IFEMA_2027 } from '@/data/contratosGuias';
import { rangoPersonal, respuestaOficio } from '@/data/preciosOficios';

const path = '/blog/precio-azafatas-madrid';
const C = '#0369A1';

export default function BlogPrecioAzafatasMadrid() {
  return (
    <GuiaRevista
      path={path} titulo="Precio de azafatas en Madrid 2027: ferias, actos y street marketing" h1="Cuánto cuesta una azafata en Madrid"
      metaDesc="Precio de una azafata en Madrid en 2027 por hora, por jornada y para una feria en IFEMA, con contratos reales, y la cuenta de una campaña de street marketing."
      entradilla="El precio por horas, lo que costó de verdad un stand en ARCO y la cuenta de una campaña en la calle."
      publicada="2026-04-11" revisada={{ iso: '2026-12-31', texto: '31 de diciembre de 2026' }} tag="Staff"
      migas={[{ nombre: 'Azafatas', href: '/blog/precio-azafatas-eventos-espana' }, { nombre: 'Precio en Madrid' }]}
      foto={foto('azmad-1', 'Tres mujeres hablan junto a la mesa de acreditaciones de un congreso', '60% 40%')} color={C}
      pieza={<QueTeHanDicho articulo={path} />}
      indice={[{ id: 'pieza', label: '¿En qué te ha hablado?' }, { id: 'precio', label: 'Cuánto cuesta' }, { id: 'feria', label: 'Un stand en IFEMA' }, { id: 'calle', label: 'Street marketing' }, { id: 'fechas', label: 'Fechas de 2027' }]}
      pregunta="¿Buscas azafata o lo eres?"
      caminos={[
        { id: 'busco', titulo: 'Busco azafata', Icon: Search, color: C, indice: [{ id: 'pedir', label: 'Qué decir al pedirla' }], contenido: <>
          <H2 id="pedir">Qué decir al pedirla</H2>
          <P>Horario real, idioma y tarea. «Dos personas, de nueve a siete, una con inglés para enseñar el producto» se contesta en cinco minutos. «Azafatas para feria» necesita seis correos.</P>
          <P>Pregunta si el uniforme y la comida van dentro. Y di cuánto rato van a estar de pie: a las seis de la tarde se nota en la sonrisa.</P>
          <Invitacion color={C} titulo="Di el día y el pabellón" texto="Te contestan las que están libres, con su precio." boton="Ver azafatas en Madrid" href="/contratar-staff/madrid" />
        </> },
        { id: 'soy', titulo: 'Soy azafata', Icon: IdCard, color: '#9D174D', indice: [{ id: 'ferias', label: 'Trabajar en ferias' }], contenido: <>
          <H2 id="ferias">Trabajar en ferias</H2>
          <P>Las empresas buscan a la gente de FITUR en noviembre, no en enero. Ten la ficha lista antes, con una foto de busto, los idiomas con su nivel y las ferias en las que has estado.</P>
          <P>Si hablas un idioma poco común, ponlo el primero. Es lo que te van a buscar.</P>
          <Invitacion color="#9D174D" titulo="Que te encuentren para la próxima feria" texto="Un perfil con tus idiomas, tu tarifa y tus fechas." boton="Crear mi perfil de azafata" href="/auth?mode=register&role=staff" />
        </> },
      ]}
      faqs={[
        { q: '¿Cuánto cuesta una azafata en Madrid?', a: respuestaOficio('azafatas', 'Madrid') },
        { q: '¿Cuánto cuesta una campaña de street marketing en Madrid?', a: `Solo el equipo: cuatro personas, cuatro horas al día durante tres días, son 48 horas y salen por ${rangoPersonal(48)} con las tarifas de XPEAK. Aparte van el material, la ropa, el permiso si montas algo en la calle y una persona que coordine.` },
        { q: '¿Con cuánto tiempo hay que pedirla?', a: 'Para un acto suelto, dos o tres semanas. Para FITUR o para una feria grande, dos meses, y más si necesitas un idioma poco habitual.' },
        { q: '¿Es mejor una agencia o contratar directamente?', a: 'La agencia te cambia a la persona si se pone mala y lleva los contratos. Yendo directamente eliges tú a quién va y sale por menos. Con un stand de una o dos personas, directamente suele bastar.' },
        { q: '¿Cuántas azafatas hacen falta para un stand?', a: 'Una para un stand pequeño y dos si hay mucho paso, para que puedan comer por turnos. Un stand con una sola persona está vacío media hora al mediodía, que es cuando más gente pasea.' },
      ]}
      sigue={<>Sigue con <A href="/blog/precio-azafatas-eventos-espana">los precios en toda España</A> o mira <A href="/blog/personal-de-imagen-ferias-y-congresos">qué hace el personal de imagen en una feria</A>.</>}
    >
      <H2 id="precio">Cuánto cuesta</H2>
      <PreciosOficio oficio="azafatas" ciudad="Madrid" grande />
      <P>Con agencia sube, porque dentro van la nómina, el seguro y su margen. Para hacerte una idea, <S>una azafata para un acto corto le ha costado a la administración {AZAFATA_ACTO.rango}</S>:</P>
      <PreciosDj grande filas={[{ que: 'Una azafata, un acto, con agencia e IVA', precio: AZAFATA_ACTO.rango }]} fuentes={['azafataActo']} />
      <H2 id="feria">Un stand en IFEMA</H2>
      <Cifra n={AZAFATA_ACTO.arco} color={C}>Lo que pagó el Instituto de Cultura de Barcelona por la azafata de su stand en ARCO 2026, en Madrid. <A href={AZAFATA_ACTO.urlArco}>El contrato es público</A> y lleva el IVA.</Cifra>
      <P>En una feria pagas jornadas largas y varios días seguidos. Pregunta por el precio de la feria entera, no el de un día: casi todo el mundo lo ajusta.</P>
      <Lista color={C} filas={[
        { que: 'El día de antes', como: 'Que pase por el stand cuando estéis montando. Media hora con el producto en la mano vale más que un PDF.' },
        { que: 'El pase', como: 'Pídelo a su nombre con tiempo. Sin acreditación se queda en la puerta y tú estás dentro solo.' },
        { que: 'Los contactos', como: 'Acordad cómo se apuntan: escáner, tarjetas o una hoja. Decide antes a quién hay que llamar al momento y a quién escribir el lunes.' },
      ]} />
      <FotoGrande foto={foto('azmad-3', 'Unas manos ordenan las acreditaciones con sus cintas sobre una mesa', '50% 55%')} pie="Por orden alfabético y con la cinta recogida. Se tarda una hora y evita media de cola." />
      <H2 id="calle">Una campaña de street marketing</H2>
      <PreciosDj grande
        filas={[
          { que: 'Dos personas, una tarde de 4 horas', precio: rangoPersonal(8) },
          { que: 'Cuatro personas, una tarde', precio: rangoPersonal(16) },
          { que: 'Cuatro personas, tres tardes', precio: rangoPersonal(48) },
        ]}
        fuentes={['personal']}
      />
      <P>Es el coste del equipo. Suma la ropa, lo que se reparte y a alguien que esté pendiente. Si vas a poner una mesa, una carpa o cualquier cosa en la acera, pide permiso al ayuntamiento con semanas de margen.</P>
      <P>Una pareja en la puerta correcta funciona mejor que ocho personas repartidas. Salida del Metro, hora de comer y un motivo para pararse.</P>
      <H2 id="fechas">Fechas de 2027 que llenan Madrid</H2>
      <Lista color={C} filas={[
        { que: '20-24 enero', como: 'FITUR, en IFEMA. Todo el mundo pide idiomas los mismos cinco días.' },
        { que: 'Primavera', como: 'ARCOmadrid, Salón Gourmets y MOTORTEC, entre otras. Mira la fecha en la web de cada feria antes de reservar.' },
        { que: '10-12 septiembre', como: 'Gran Premio de España de Fórmula 1 en MADRING, al lado de IFEMA. Hoteles y personal, con meses de antelación.' },
        { que: 'Otoño', como: 'Fruit Attraction y los congresos médicos, que piden mucho inglés.' },
      ]} />
      <P>El calendario es el que <A href={IFEMA_2027}>publicó IFEMA el 23 de diciembre de 2026</A>.</P>
    </GuiaRevista>
  );
}
