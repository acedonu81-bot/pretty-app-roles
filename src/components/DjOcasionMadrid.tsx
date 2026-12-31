import PortadaFiesta from '@/components/PortadaFiesta';
// Páginas de DJ por ocasión para organizadores (25 nov 2026): /boda/contratar-dj,
// /evento-empresa/contratar-dj, /fiesta-privada/contratar-dj y /cumpleanos/contratar-dj.
//
// Antes eran la plantilla común de OccasionLanding: 485 palabras casi iguales entre
// ocasiones, sin un solo DJ en el HTML que ve Google, y sin enlaces que llevaran a
// ellas. Google las indexó en agosto y no volvió (Search Console, 25 nov: 0 o 1
// impresión en 90 días), mientras "dj para bodas" y "precio dj boda" sumaban unas
// 1.000 impresiones que contestaba la guía genérica en posición 15 a 70.
//
// Ahora siguen el modelo de /contratar-dj/madrid: los DJs reales de Madrid con su
// precio por hora y el precio de la ocasión calculado con sus tarifas (nada
// inventado: sin 5 tarifas válidas no se da cifra). El texto es propio de cada
// ocasión. Solo Madrid porque es donde hay oferta: 34 DJs, 22 con tarifa (25 nov).
//
// Desde el 22 dic 2026 la de BODA es de toda España: siendo de Madrid competía con
// /contratar-dj/madrid por "dj para bodas madrid" (posición 83 frente a 22) y se quedaba
// a medias en "dj para bodas". La boda en Madrid se explica ahora en /contratar-dj/madrid.
//
// El prerender (scripts/prerender-content.mjs) inyecta los DJs de Madrid en estas
// rutas y prerender-meta.mjs lleva los mismos títulos: si se toca aquí, allí también.
import { lazy, Suspense, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Zap, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import FooterPublic from '@/components/FooterPublic';
import { ProfGrid, useCityProfessionals, type Prof } from '@/pages/CityLanding';
import { useDjsNacional } from '@/components/DjNacionalBloques';
import { ciudadesConOferta } from '@/lib/ciudadesConOferta';
import { GUIAS_DJ_BODA } from '@/data/guiasCiudad';
import { estadisticasPrecio, precioValido, usePrecioReal, type EstadPrecio } from '@/lib/precioReal';
import { TARIFAS } from '@/data/tarifasDj';
import { fijarDestacadosDj } from '@/lib/podio';

import ParticularRequestModal from '@/components/ParticularRequestModalLazy';
import { irAlFormulario } from '@/lib/formularioEnPagina';
import BarraPedirMovil from '@/components/BarraPedirMovil';
import { Marca, Subrayado, TarjetaEjemplo } from '@/components/CumpleVivo';

// Estilos que piden las fiestas particulares (cumpleaños, bodas, comuniones): los DJs
// que los ponen van primero. Antes salían en orden al azar DJs de club (afro house a
// 150 €/h) delante de los de comercial y remember (auditoría de Ads, 5 dic 2026).
const ESTILOS_FIESTA = /comercial|top 40|hits|remember|pachanga|reggaet|latino|salsa|bachata|pop|80|90|disco/i;
// Solo los 3 primeros estilos, que son los que se ven en la tarjeta.
const encajaFiesta = (estilos?: string[] | null) => (estilos ?? []).slice(0, 3).filter(e => ESTILOS_FIESTA.test(e)).length;
// En la página se ven estos; el resto, en /contratar-dj/madrid. Con 24 tarjetas el
// segundo botón de pedir quedaba a 12.600 px en el móvil.
const DJS_VISIBLES = 6;


// Primero los que tienen precio y estilos: es lo que vino a ver quien contrata. Luego
// el orden comercial (Alvany 1.ª, Luceral 5.º y los de mejores fotos, ver lib/podio.ts)
// y solo se enseñan DJS_VISIBLES. El prerender pasa la lista y esto la ordena igual en
// el servidor y en el navegador.
export function elegirDjs<T extends { id: string; precioHora?: number | null; estilos?: string[] | null }>(profs: T[]): T[] {
  const completo = (p: T) => Number(precioValido(p.precioHora) && !!p.estilos?.length);
  const ordenados = [...profs].sort((a, b) => completo(b) - completo(a) || encajaFiesta(b.estilos) - encajaFiesta(a.estilos));
  return fijarDestacadosDj(ordenados, p => p.id, { alvanyPrimera: true }).slice(0, DJS_VISIBLES);
}

type Faq = { q: string; a: string };
export type DjOcasion = {
  slug: string;              // segmento de la URL
  titulo: string;            // <title> sin " | XPEAK"
  desc: string;
  h1: string;
  intro: string;
  horas: number;             // horas de música habituales para el cálculo
  etiquetaHoras: string;     // "6 horas de fiesta"
  tipoEvento: string;        // valor del formulario de solicitud
  cta: string;
  preguntar: { t: string; d: string }[];
  momentos: { t: string; d: string }[];
  tituloMomentos: string;
  faqs: (precio: string | null) => Faq[];
};

const cifra = (precio: string | null, conPrecio: string, sinPrecio: string) => (precio ? conPrecio : sinPrecio);

export const DJ_OCASIONES: Record<string, DjOcasion> = {
  boda: {
    slug: 'boda',
    titulo: 'DJ para bodas: precios reales, fotos y DJs por ciudad',
    desc: 'DJs para bodas en España con su precio por hora, estilos y fotos. Mira cuánto cuesta un DJ de boda y pide presupuesto a los que tienen tu fecha libre.',
    h1: 'DJ para bodas en España',
    intro: 'Elige el DJ de tu boda viendo antes lo que importa: su precio por hora, los estilos que pincha y sus fotos. Di la fecha y dónde os casáis y te contestan los DJs que pueden ir.',
    horas: 6,
    etiquetaHoras: '6 horas de fiesta',
    tipoEvento: 'Boda',
    cta: 'Pide DJ para tu boda',
    preguntar: [
      { t: 'Qué momentos cubre', d: 'Solo la fiesta o también la ceremonia, el cóctel y la entrada al banquete. Cada momento suma horas y a veces un segundo equipo de sonido.' },
      { t: 'Si lleva equipo propio', d: 'Altavoces, mesa, luces para la pista y micrófono inalámbrico para los discursos. Si la finca ya tiene sonido, el precio baja.' },
      { t: 'Cómo prepara la música', d: 'Pregunta si hace una reunión previa, si acepta una lista de canciones imprescindibles y otra de prohibidas, y cómo maneja las peticiones de los invitados.' },
      { t: 'Horario y horas extra', d: 'Cuánto cobra por cada hora de más y hasta qué hora permite música la finca. Muchas tienen límite de ruido o de horario.' },
      { t: 'Desplazamiento', d: 'Si la finca está lejos de donde vive el DJ, pregunta si el desplazamiento va aparte y cuánto tiempo necesita para montar.' },
    ],
    tituloMomentos: 'La música de una boda, momento a momento',
    momentos: [
      { t: 'Ceremonia', d: 'Entrada, firmas y salida. Suele ir con micrófono para quien oficia y música tranquila.' },
      { t: 'Cóctel', d: 'Música de fondo para hablar, sin volumen alto. Una hora u hora y media.' },
      { t: 'Banquete', d: 'Entrada de los novios, discursos y música suave durante la comida.' },
      { t: 'Primer baile y fiesta', d: 'El momento fuerte: entre 4 y 6 horas de pista. Es lo que más pesa en el precio.' },
    ],
    faqs: (precio) => [
      { q: '¿Cuánto cuesta un DJ para una boda?', a: cifra(precio, `Con las tarifas que publican los DJs de XPEAK, 6 horas de fiesta salen por ${precio}. Si además pone la música de la ceremonia y el cóctel, suma esas horas y, a veces, un segundo equipo.`, 'Depende de las horas, del equipo que lleve y de los momentos que cubra. En cada perfil ves su tarifa por hora antes de pedir nada.') },
      { q: '¿Con cuánta antelación hay que reservar el DJ de la boda?', a: 'Para sábados de mayo a octubre, entre 6 y 12 meses: los DJs con más bodas llenan esas fechas pronto. Entre semana o en invierno suele haber hueco con menos margen.' },
      { q: '¿El DJ de la boda lleva su propio equipo?', a: 'La mayoría lleva altavoces, mesa y luces básicas para la pista. Confirma si incluye micrófono inalámbrico para los discursos y si la finca obliga a usar su equipo.' },
      { q: '¿Puedo darle una lista de canciones?', a: 'Sí, y es lo normal. Dale las imprescindibles (entrada, primer baile, tarta) y las que no quieres oír. Un buen DJ de boda lee la pista y mezcla el resto.' },
      { q: '¿Cómo contrato un DJ para mi boda con XPEAK?', a: 'Pulsa «Pide DJ para tu boda», di la fecha y dónde es y déjanos tu email. Se lo mandamos a los DJs de la zona que encajan y, cuando uno dice que sí, habláis por el chat de XPEAK.' },
    ],
  },
  'evento-empresa': {
    slug: 'evento-empresa',
    titulo: 'DJ para eventos de empresa en Madrid: precios y disponibilidad',
    desc: 'DJs para cenas de empresa, afterworks, presentaciones y fiestas de Navidad en Madrid, con su precio por hora. Pide presupuesto con factura.',
    h1: 'DJ para eventos de empresa en Madrid',
    intro: 'Cenas de Navidad, afterworks, inauguraciones y presentaciones de producto. Compara DJs de Madrid por su precio por hora y su estilo, y pide presupuesto para la fecha de tu evento.',
    horas: 4,
    etiquetaHoras: '4 horas de música',
    tipoEvento: '',
    cta: 'Pide DJ para tu evento',
    preguntar: [
      { t: 'Factura', d: 'Pide que facture como autónomo o empresa. En un evento corporativo es lo primero que te van a pedir en administración.' },
      { t: 'El tono del evento', d: 'No es lo mismo música de fondo en una presentación que una fiesta de Navidad con pista. Explícalo bien para que traiga el equipo adecuado.' },
      { t: 'Montaje con el local', d: 'Confirma con el local o el hotel a qué hora puede montar, dónde hay enchufes y si hay límite de volumen.' },
      { t: 'Micrófono', d: 'Si hay discursos, sorteos o entrega de premios, pide micrófono inalámbrico y que alguien lo pruebe antes.' },
    ],
    tituloMomentos: 'Tipos de evento de empresa',
    momentos: [
      { t: 'Cena de Navidad', d: 'Música suave durante la cena y pista después. Diciembre se llena pronto: reserva con margen.' },
      { t: 'Afterwork', d: 'Dos o tres horas, ambiente para hablar que sube al final. Suele ser entre semana.' },
      { t: 'Presentación o inauguración', d: 'Música de fondo cuidada, a veces con entrada y momentos marcados. Pide algo sobrio.' },
      { t: 'Fiesta de aniversario o team building', d: 'Pista como en una fiesta privada, con más peso en el micrófono para el equipo.' },
    ],
    faqs: (precio) => [
      { q: '¿Cuánto cuesta un DJ para un evento de empresa en Madrid?', a: cifra(precio, `Con las tarifas que publican los DJs de Madrid en XPEAK, 4 horas de música salen por ${precio}. Un afterwork corto cuesta menos y una cena de Navidad larga, más.`, 'Depende de las horas, del equipo y del tipo de evento. Cada DJ publica su tarifa por hora en su perfil.') },
      { q: '¿El DJ emite factura?', a: 'Pregúntalo antes de cerrar. Muchos DJs facturan como autónomos con IVA y, si aplica, retención de IRPF. Si tu empresa necesita factura, ponlo en la solicitud.' },
      { q: '¿Con cuánta antelación hay que reservar para la cena de Navidad?', a: 'Para viernes y jueves de diciembre, cuanto antes: muchas empresas cierran fecha en octubre. Para el resto del año suelen bastar dos o tres semanas.' },
      { q: '¿Puede poner música de fondo y después hacer fiesta?', a: 'Sí, es lo más habitual en cenas de empresa. Explícalo al pedir presupuesto para que lleve equipo que sirva para las dos cosas.' },
      { q: '¿Cómo pido DJ para mi empresa con XPEAK?', a: 'Pulsa «Pide DJ para tu evento», di la fecha, el lugar y qué necesitas. Se lo mandamos a los DJs de Madrid que encajan y habláis por el chat de XPEAK.' },
    ],
  },
  'fiesta-privada': {
    slug: 'fiesta-privada',
    titulo: 'DJ para fiestas privadas en Madrid: precios y disponibilidad',
    desc: 'DJs para fiestas privadas en Madrid: en casa, en finca, en un ático o en un local. Mira su precio por hora y estilos y pide presupuesto.',
    h1: 'DJ para fiestas privadas en Madrid',
    intro: 'Fiestas en casa, en finca, en un ático o en un local alquilado. Elige DJ de Madrid por su precio por hora y por la música que pincha, y pide presupuesto para tu fecha.',
    horas: 4,
    etiquetaHoras: '4 horas de fiesta',
    tipoEvento: 'Fiesta privada',
    cta: 'Pide DJ para tu fiesta',
    preguntar: [
      { t: 'El espacio', d: 'Cuéntale el tamaño, si es interior o exterior y cuánta gente va. Con eso sabe qué potencia de sonido llevar.' },
      { t: 'Vecinos y horario', d: 'En casa o en un ático, mira el límite de ruido. Hay DJs con equipo compacto para espacios pequeños.' },
      { t: 'Enchufes y montaje', d: 'Necesita un enchufe cerca y espacio para la mesa. En exterior, pregunta qué pasa si llueve.' },
      { t: 'Estilo de música', d: 'Dile qué os gusta y qué no. Si hay invitados de edades muy distintas, que lo sepa.' },
    ],
    tituloMomentos: 'Fiestas privadas más habituales',
    momentos: [
      { t: 'En casa o en un ático', d: 'Equipo compacto, volumen controlado y 3 o 4 horas.' },
      { t: 'En finca o chalet', d: 'Más potencia, luces y, a menudo, más horas. Pregunta por el desplazamiento.' },
      { t: 'En un local alquilado', d: 'Confirma si el local tiene sonido propio: si lo tiene, el DJ puede ir solo con su mesa.' },
      { t: 'Despedidas y aniversarios', d: 'Fiestas con un momento central. Pide micrófono si va a haber sorpresas o discursos.' },
    ],
    faqs: (precio) => [
      { q: '¿Cuánto cuesta un DJ para una fiesta privada en Madrid?', a: cifra(precio, `Con las tarifas que publican los DJs de Madrid en XPEAK, 4 horas de fiesta salen por ${precio}. El equipo y el desplazamiento son lo que más mueve el precio.`, 'Depende de las horas, del equipo que lleve y de dónde sea la fiesta. Cada DJ publica su tarifa por hora en su perfil.') },
      { q: '¿Necesito tener equipo de sonido?', a: 'No. La mayoría de los DJs lleva el suyo. Solo necesitas un enchufe cerca y espacio para montar.' },
      { q: '¿Se puede contratar un DJ para una fiesta en casa?', a: 'Sí. Hay DJs con equipo compacto pensado para pisos y áticos. Ten en cuenta el horario de ruido de tu comunidad.' },
      { q: '¿Con cuánta antelación hay que reservar?', a: 'Para un sábado, dos o tres semanas suelen bastar. En verano y en diciembre, mejor con más margen.' },
      { q: '¿Cómo pido DJ para mi fiesta con XPEAK?', a: 'Pulsa «Pide DJ para tu fiesta», di la fecha y dónde es y déjanos tu email. Se lo mandamos a los DJs de Madrid que encajan y habláis por el chat de XPEAK.' },
    ],
  },
  cumpleanos: {
    slug: 'cumpleanos',
    titulo: 'DJ para cumpleaños en Madrid: precios y disponibilidad',
    desc: 'DJs para cumpleaños en Madrid: 18 años, 30, 40, 50 o fiesta familiar. Mira su precio por hora y estilos y pide presupuesto para tu fecha.',
    h1: 'DJ para cumpleaños en Madrid',
    intro: 'Un 18, un 30, un 40 o un cumpleaños familiar. Compara DJs de Madrid por su precio por hora y por la música que pinchan, y pide presupuesto para tu fiesta.',
    horas: 3,
    etiquetaHoras: '3 horas de fiesta',
    tipoEvento: 'Cumpleaños',
    cta: 'Pide DJ para tu cumpleaños',
    preguntar: [
      { t: 'La edad de los invitados', d: 'No se pincha igual en un 18 que en un 50. Cuéntale quién va para que acierte con la música.' },
      { t: 'Momentos especiales', d: 'Tarta, sorpresa, vídeo o discurso. Pide que lleve micrófono si hace falta.' },
      { t: 'Dónde es', d: 'En casa, en un local o en una finca cambia el equipo que necesita. Díselo al pedir presupuesto.' },
      { t: 'Horas', d: 'Suelen ser 3 o 4. Pregunta cuánto cobra por hora extra por si la fiesta se alarga.' },
    ],
    tituloMomentos: 'Cumpleaños más habituales',
    momentos: [
      { t: 'Fiesta de 18 años', d: 'Música actual y mucha pista. Pregunta si conoce lo que se escucha ahora.' },
      { t: '30, 40 y 50', d: 'Mezcla de la música de la época de quien cumple con éxitos de siempre.' },
      { t: 'Cumpleaños familiar', d: 'Invitados de todas las edades: hace falta un DJ que sepa leer la pista.' },
      { t: 'Sorpresa', d: 'Coordina con el DJ la entrada de quien cumple y el momento de la tarta.' },
    ],
    faqs: (precio) => [
      { q: '¿Cuánto cuesta un DJ para un cumpleaños en Madrid?', a: cifra(precio, `Con las tarifas que publican los DJs de Madrid en XPEAK, 3 horas de fiesta salen por ${precio}. Si es en una finca o con luces especiales, sube.`, 'Depende de las horas y del equipo. Cada DJ publica su tarifa por hora en su perfil.') },
      { q: '¿Cuántas horas de DJ hacen falta para un cumpleaños?', a: 'Lo habitual son 3 o 4 horas. Para un 18 o una fiesta grande, a veces 5.' },
      { q: '¿El DJ lleva luces?', a: 'Muchos llevan luces básicas para la pista. Si quieres algo más (humo, láser, pantalla), pídelo aparte.' },
      { q: '¿Con cuánta antelación hay que reservar?', a: 'Dos o tres semanas suelen bastar. Para sábados de temporada alta, mejor antes.' },
      { q: '¿Cómo pido DJ para un cumpleaños con XPEAK?', a: 'Pulsa «Pide DJ para tu cumpleaños», di la fecha y dónde es y déjanos tu email. Se lo mandamos a los DJs de Madrid que encajan y habláis por el chat de XPEAK.' },
    ],
  },
  comunion: {
    slug: 'comunion',
    titulo: 'DJ y discomóvil para comuniones en Madrid: precios y disponibilidad',
    desc: 'DJs y discomóviles para comuniones en Madrid con su precio por hora, estilos y fotos. Mira cuánto cuesta y pide presupuesto para la fecha de la comunión.',
    h1: 'DJ y discomóvil para comuniones en Madrid',
    intro: 'Música para la comida y fiesta para los niños, con juegos y canciones que conocen. Compara DJs de Madrid por su precio por hora y pide presupuesto para la fecha de la comunión.',
    horas: 4,
    etiquetaHoras: '4 horas de música',
    tipoEvento: 'Comunión',
    cta: 'Pide DJ para la comunión',
    preguntar: [
      { t: 'Si hace animación para niños', d: 'En una comunión la pista es de los niños: juegos, bailes conocidos y concursos. Pregunta si lo hace él o si hay que contratar un animador aparte.' },
      { t: 'Música para la comida', d: 'Durante la comida, música suave para que los mayores puedan hablar. Que lo tenga claro antes de empezar.' },
      { t: 'Equipo y luces', d: 'Altavoces, micrófono y luces para la pista. Si el restaurante tiene sonido propio, puede salir más barato.' },
      { t: 'Horario del restaurante', d: 'Muchos restaurantes y salones dan un horario cerrado para la fiesta. Confírmalo con el local antes de cerrar las horas con el DJ.' },
    ],
    tituloMomentos: 'La música de una comunión',
    momentos: [
      { t: 'Llegada y aperitivo', d: 'Música de fondo mientras llegan los invitados.' },
      { t: 'Comida', d: 'Volumen bajo, para que la familia pueda hablar.' },
      { t: 'Tarta y regalos', d: 'Un momento marcado: micrófono y la canción que elija el niño o la niña.' },
      { t: 'Fiesta para los niños', d: 'Juegos, bailes y canciones que conocen. Suele ser la parte más larga.' },
    ],
    faqs: (precio) => [
      { q: '¿Cuánto cuesta un DJ para una comunión en Madrid?', a: cifra(precio, `Con las tarifas que publican los DJs de Madrid en XPEAK, 4 horas de música salen por ${precio}. Si añade animación para los niños o luces especiales, sube.`, 'Depende de las horas, del equipo y de si incluye animación para los niños. Cada DJ publica su tarifa por hora en su perfil.') },
      { q: '¿Qué diferencia hay entre DJ y discomóvil para una comunión?', a: 'La discomóvil suele llevar más luces y efectos y, a veces, animación. Un DJ se centra en la música. Para una comunión con muchos niños, pregunta qué incluye cada uno.' },
      { q: '¿Con cuánta antelación hay que reservar?', a: 'La temporada de comuniones (mayo y junio) se llena pronto: reserva con 2 a 4 meses de antelación, sobre todo para sábados.' },
      { q: '¿El DJ hace juegos para los niños?', a: 'Muchos sí: concursos, bailes y juegos de grupo. Pregúntalo antes, porque no todos lo hacen y a veces se cobra como animación aparte.' },
      { q: '¿Cómo pido DJ para la comunión con XPEAK?', a: 'Pulsa «Pide DJ para la comunión», di la fecha y dónde es y déjanos tu email. Se lo mandamos a los DJs de Madrid que encajan y habláis por el chat de XPEAK.' },
    ],
  },
};

export const esDjOcasion = (ocasion: string, rol: string) => rol === 'dj' && !!DJ_OCASIONES[ocasion];

// Ciudades con página propia de DJ por ocasión (17 dic 2026, decisión del usuario:
// "Madrid y Barcelona"). Madrid tiene las cinco ocasiones; Barcelona solo las de
// particulares, que es donde está la demanda (giro del 4 dic). Si se añade una
// ciudad u ocasión aquí, hay que añadirla también en App.tsx, prerender-meta.mjs,
// prerender-content.mjs y update-sitemap.mjs.
export type CiudadOcasion = 'Madrid' | 'Barcelona';
// La de boda no es de una ciudad (ver cabecera).
const esNacional = (ocasion: string) => ocasion === 'boda';
export const OCASIONES_BARCELONA = ['cumpleanos', 'fiesta-privada'];
export const rutaDjOcasion = (ocasion: string, ciudad: CiudadOcasion = 'Madrid') =>
  ciudad === 'Madrid' ? `/${ocasion}/contratar-dj` : `/${ocasion}/contratar-dj/${ciudad.toLowerCase()}`;

// Los textos de DJ_OCASIONES están escritos para Madrid: para otra ciudad se cambia
// el nombre en cada cadena (las preguntas de precio y las FAQ incluidas).
function adaptarCiudad(o: DjOcasion, ciudad: CiudadOcasion): DjOcasion {
  const c = (t: string) => t.replace(/Madrid/g, ciudad);
  return {
    ...o,
    titulo: c(o.titulo), desc: c(o.desc), h1: c(o.h1), intro: c(o.intro), etiquetaHoras: c(o.etiquetaHoras),
    cta: c(o.cta), tituloMomentos: c(o.tituloMomentos),
    preguntar: o.preguntar.map(x => ({ t: c(x.t), d: c(x.d) })),
    momentos: o.momentos.map(x => ({ t: c(x.t), d: c(x.d) })),
    faqs: (precio) => o.faqs(precio).map(f => ({ q: c(f.q), a: c(f.a) })),
  };
}

const caja = { background: '#FFFDF7', border: '1px solid rgba(122,98,22,0.16)' };


const COMPLEMENTOS_CUMPLE = [
  { slug: 'animador', texto: 'Animador para el cumpleaños' },
  { slug: 'mago', texto: 'Mago para el cumpleaños' },
  { slug: 'catering', texto: 'Catering para el cumpleaños' },
  { slug: 'fotografo', texto: 'Fotógrafo para el cumpleaños' },
];

export default function DjOcasionMadrid({ ocasion, ciudad = 'Madrid' }: { ocasion: string; ciudad?: CiudadOcasion }) {
  return esNacional(ocasion) ? <DjBodaNacional /> : <DjOcasionCiudad ocasion={ocasion} ciudad={ciudad} />;
}

const TARIFAS_NACIONAL: EstadPrecio = {
  n: TARIFAS.djs, min: TARIFAS.min, max: TARIFAS.max, p25: TARIFAS.p25, p75: TARIFAS.p75, tipico: TARIFAS.mediana,
};

function DjBodaNacional() {
  const { profs } = useDjsNacional(true);
  // En el prerender la llamada no corre: el HTML lleva las mismas tarifas que el blog y llms.txt.
  const st = usePrecioReal(['dj']) ?? TARIFAS_NACIONAL;
  return <PaginaOcasion o={DJ_OCASIONES.boda} ciudad={null} profs={profs} st={st} />;
}

function DjOcasionCiudad({ ocasion, ciudad }: { ocasion: string; ciudad: CiudadOcasion }) {
  const o = ciudad === 'Madrid' ? DJ_OCASIONES[ocasion] : adaptarCiudad(DJ_OCASIONES[ocasion], ciudad);
  const { profs, loaded } = useCityProfessionals(ciudad, 'dj');
  // Las tarifas salen de la función tarifas_publicas (sin cuentas propias ni demo).
  // En el prerender esa llamada no corre, así que el HTML lleva la cuenta hecha con
  // las tarifas de los mismos perfiles que se pintan; en el navegador manda la de la BD.
  const stBd = usePrecioReal(['dj'], loaded ? profs.map(p => p.id) : []);
  const st = stBd ?? estadisticasPrecio(profs.map(p => p.precioHora));
  return <PaginaOcasion o={o} ciudad={ciudad} profs={profs} st={st} />;
}

function BodaPorCiudad() {
  const chip = 'px-4 py-2.5 rounded-xl text-sm font-bold';
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h2 className="text-xl sm:text-2xl font-black mb-2">DJ para bodas en tu ciudad</h2>
      <p className="text-sm mb-5" style={{ color: '#4b5563' }}>Ciudades donde ya hay DJs de XPEAK, con sus fotos y su tarifa.</p>
      <div className="flex flex-wrap gap-2 mb-8">
        {ciudadesConOferta('dj').map(c => (
          <a key={c.slug} href={`/contratar-dj/${c.slug}`} className={chip} style={{ ...caja, color: '#111' }}>DJ en {c.name}</a>
        ))}
      </div>
      <h3 className="text-base sm:text-lg font-black mb-2">Cuánto cuesta en cada ciudad</h3>
      <p className="text-sm mb-4" style={{ color: '#4b5563' }}>Guías de precio de un DJ de boda, ciudad por ciudad.</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {GUIAS_DJ_BODA.map(([slug, nombre]) => (
          <a key={slug} href={`/blog/dj-bodas-${slug}`} className="inline-block py-1.5 font-bold" style={{ color: '#8B6A00' }}>{nombre}</a>
        ))}
      </div>
    </section>
  );
}

// ciudad null = toda España (solo la de boda).
function PaginaOcasion({ o, ciudad, profs, st }: { o: DjOcasion; ciudad: CiudadOcasion | null; profs: Prof[]; st: EstadPrecio | null }) {
  const [pedir, setPedir] = useState(false);
  const pedirAqui = () => { if (!irAlFormulario()) setPedir(true); };
  const donde = ciudad ?? 'España';
  const listado = ciudad ? `/contratar-dj/${ciudad.toLowerCase()}` : '/contratar-dj';
  const precio = st ? `${st.p25 * o.horas}-${st.p75 * o.horas} €` : null;
  const faqs = o.faqs(precio);
  const djs = elegirDjs(profs);
  const canonical = `https://xpeak.es${rutaDjOcasion(o.slug, ciudad ?? undefined)}`;
  const titulo = `${o.titulo} | XPEAK`;
  const otras = Object.values(DJ_OCASIONES).filter(x => x.slug !== o.slug && (ciudad !== 'Barcelona' || OCASIONES_BARCELONA.includes(x.slug)));
  const otraCiudad: CiudadOcasion | null = !ciudad ? null : ciudad === 'Madrid' ? (OCASIONES_BARCELONA.includes(o.slug) ? 'Barcelona' : null) : 'Madrid';

  const service = {
    '@context': 'https://schema.org', '@type': 'Service', name: o.h1,
    provider: { '@type': 'Organization', name: 'XPEAK', url: 'https://xpeak.es' },
    areaServed: { '@type': ciudad ? 'City' : 'Country', name: donde },
    description: o.desc, url: canonical, serviceType: o.h1,
    ...(st ? { offers: { '@type': 'AggregateOffer', priceCurrency: 'EUR', lowPrice: st.min, highPrice: st.max, offerCount: st.n, unitText: 'hora' } } : {}),
  };
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  const migas = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://xpeak.es' },
      { '@type': 'ListItem', position: 2, name: 'Contratar DJ', item: 'https://xpeak.es/contratar-dj' },
      { '@type': 'ListItem', position: 3, name: o.h1, item: canonical },
    ],
  };

  const migasVisibles = (
    <p className={`text-xs font-bold ${o.slug === 'cumpleanos' ? 'mt-6' : 'max-w-5xl mx-auto px-4 sm:px-6'}`} style={{ color: '#666' }}>
      <a href="/">XPEAK</a> › <a href="/contratar-dj">Contratar DJ</a> › {ciudad && <><a href={listado}>{ciudad}</a> › </>}<span>{o.h1.replace(` en ${donde}`, '')}</span>
    </p>
  );

  return (
    <>
      <Helmet>
        <title>{titulo}</title>
        <meta name="robots" content="index, follow" />
        <meta name="description" content={o.desc} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={o.titulo} />
        <meta property="og:description" content={o.desc} />
        <meta property="og:url" content={canonical} />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://xpeak.es/og-image.jpg" />
        <meta property="og:site_name" content="XPEAK" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(service)}</script>
        <script type="application/ld+json">{JSON.stringify(faqLd)}</script>
        <script type="application/ld+json">{JSON.stringify(migas)}</script>
      </Helmet>

      <div className="min-h-screen pb-24 sm:pb-0" style={{ background: '#FFFFFF', color: '#111' }}>
        <nav className="flex items-center justify-between px-4 sm:px-6 py-4 max-w-5xl mx-auto">
          <a href="/" className="text-lg font-black tracking-tight" style={{ color: '#8B6A00' }}>XPEAK</a>
          <div className="flex items-center gap-3 sm:gap-4">
            <a href="/blog" className="text-xs font-bold hidden sm:block" style={{ color: '#374151' }}>Blog</a>
            <a href={listado} className="text-xs font-bold hidden sm:block" style={{ color: '#374151' }}>{ciudad ? `DJs de ${ciudad}` : 'Todos los DJs'}</a>
            <button type="button" onClick={pedirAqui} className="px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-bold" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              Pedir DJ
            </button>
          </div>
        </nav>

        {o.slug === 'cumpleanos' ? (
          <>
            <PortadaFiesta>Tu cumple en {ciudad}, <Subrayado>con DJ</Subrayado></PortadaFiesta>
            <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 -mt-5 pb-8">
              <ParticularRequestModal enLinea onClose={() => {}} inicial={{ service: 'DJ', location: ciudad ?? undefined, eventType: o.tipoEvento }} />
              <div className="mt-6">
                <TarjetaEjemplo total={st ? st.tipico * o.horas : null} horas={o.horas} />
              </div>
              <p className="text-base sm:text-lg mb-2 max-w-3xl leading-relaxed" style={{ color: '#374151' }}>
                Un 18, un 30, un 40 o un cumpleaños familiar. Compara DJs de {ciudad} por su <Marca>precio por hora</Marca> y por la <Marca>música que pinchan</Marca>, y pide presupuesto para tu fiesta.
              </p>
              <a href="#djs" className="inline-flex items-center gap-2 mt-3 px-6 py-3 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>
                Ver DJs y precios <ArrowRight size={14} />
              </a>
              {migasVisibles}
            </section>
          </>
        ) : (
          <>
            {migasVisibles}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-4 leading-tight">{o.h1}</h1>
              <p className="text-base sm:text-lg mb-7 max-w-3xl leading-relaxed" style={{ color: '#374151' }}>{o.intro}</p>
              <ParticularRequestModal enLinea onClose={() => {}} inicial={{ service: 'DJ', location: ciudad ?? undefined, eventType: o.tipoEvento }} />
              <a href="#djs" className="inline-flex items-center gap-2 mt-4 px-6 py-3 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>
                Ver DJs y precios <ArrowRight size={14} />
              </a>
            </section>
          </>
        )}

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-3">Cuánto cuesta un {o.h1.replace(` en ${donde}`, '')} en {donde}</h2>
          {st ? (
            <>
              <p className="text-sm sm:text-base mb-5 leading-relaxed max-w-3xl" style={{ color: '#374151' }}>
                Calculado con las tarifas reales de los {st.n} DJs {ciudad && `de ${ciudad} `}que publican su precio en XPEAK. Se actualiza solo cuando un DJ cambia la suya.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                {[
                  { l: 'La mitad cobra', v: `${st.p25}-${st.p75} €/h` },
                  { l: 'Precio más habitual', v: `${st.tipico} €/h` },
                  { l: o.etiquetaHoras, v: precio! },
                ].map(x => (
                  <div key={x.l} className="p-5 rounded-xl" style={caja}>
                    <p className="text-xs uppercase tracking-widest font-bold mb-1" style={{ color: '#6b7280' }}>{x.l}</p>
                    <p className="text-2xl font-black" style={{ color: '#8B6A00' }}>{x.v}</p>
                  </div>
                ))}
              </div>
              <p className="text-sm leading-relaxed max-w-3xl" style={{ color: '#4b5563' }}>
                Van de {st.min} € a {st.max} € la hora. Lo que más cambia el precio: las horas, si lleva equipo propio, el desplazamiento y la experiencia.{' '}
                {ciudad ? 'Para comparar con el resto de España, mira' : 'Si quieres ver más tablas, mira'} <a href="/blog/cuanto-cobra-un-dj-en-espana" style={{ color: '#8B6A00', fontWeight: 700 }}>cuánto cobra un DJ</a>.
              </p>
            </>
          ) : (
            <p className="text-sm sm:text-base leading-relaxed max-w-3xl" style={{ color: '#374151' }}>
              Cada DJ publica su tarifa por hora en su perfil. El precio final depende de las horas, del equipo y del desplazamiento.
            </p>
          )}
        </section>

        <section id="djs" className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-2">{ciudad ? `DJs de ${ciudad} con su precio` : 'DJs para tu boda, con su precio'}</h2>
          <p className="text-sm mb-6" style={{ color: '#4b5563' }}>Toca un DJ para ver sus sets, fotos y reseñas. Habláis por el chat de XPEAK.</p>
          {djs.length > 0 ? <ProfGrid profs={djs} detalle /> : <p className="text-sm" style={{ color: '#6b7280' }}>Cargando DJs…</p>}
          <div className="text-center mt-6">
            <a href={ciudad ? listado : '/directorio/dj'} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>
              Ver los {profs.length} DJs {ciudad && `de ${ciudad} `}<ArrowRight size={14} />
            </a>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-6">Qué preguntar antes de contratar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {o.preguntar.map(x => (
              <div key={x.t} className="p-5 rounded-xl" style={caja}>
                <h3 className="text-base font-black mb-2 flex items-center gap-2"><CheckCircle size={15} style={{ color: '#8B6A00' }} /> {x.t}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>{x.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-6">{o.tituloMomentos}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {o.momentos.map(x => (
              <div key={x.t} className="p-5 rounded-xl" style={caja}>
                <h3 className="text-base font-black mb-2 flex items-center gap-2"><Clock size={15} style={{ color: '#8B6A00' }} /> {x.t}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>{x.d}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-7">
            <button type="button" onClick={pedirAqui} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-black text-sm" style={{ background: 'linear-gradient(90deg,#D4AF37,#B8941E)', color: '#000' }}>
              <Zap size={15} /> {o.cta}
            </button>
          </div>
        </section>

        {!ciudad && <BodaPorCiudad />}

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <h2 className="text-xl sm:text-2xl font-black mb-6">Preguntas frecuentes</h2>
          <div className="space-y-4">
            {faqs.map(f => (
              <div key={f.q} className="p-5 rounded-xl" style={caja}>
                <h3 className="text-sm sm:text-base font-bold mb-2">{f.q}</h3>
                <p className="text-sm leading-relaxed" style={{ color: '#4b5563' }}>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
          <h2 className="text-xl sm:text-2xl font-black mb-5">También te puede servir</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* En cumpleaños, lo que completa la fiesta; no el DJ de boda ni el de empresa. */}
            {o.slug === 'cumpleanos' ? COMPLEMENTOS_CUMPLE.map(x => (
              <a key={x.slug} href={`/cumpleanos/contratar-${x.slug}`} className="p-4 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>{x.texto} →</a>
            )) : otras.map(x => (
              <a key={x.slug} href={rutaDjOcasion(x.slug, ciudad ?? undefined)} className="p-4 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>{x.h1} →</a>
            ))}
            {otraCiudad && <a href={rutaDjOcasion(o.slug, otraCiudad)} className="p-4 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>{o.h1.replace(` en ${donde}`, '')} en {otraCiudad} →</a>}
            <a href="/blog/cuanto-cobra-un-dj-en-espana" className="p-4 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>Cuánto cobra un DJ en España →</a>
            {o.slug !== 'cumpleanos' && <a href="/plantilla-contrato-dj" className="p-4 rounded-xl font-bold text-sm" style={{ ...caja, color: '#111' }}>Plantilla de contrato con un DJ →</a>}
          </div>
        </section>

        <FooterPublic />
      </div>

      {!pedir && <BarraPedirMovil texto={o.cta} onPedir={pedirAqui} />}

      {pedir && (
        <Suspense fallback={null}>
          <ParticularRequestModal onClose={() => setPedir(false)} inicial={{ service: 'DJ', location: ciudad ?? undefined, eventType: o.tipoEvento }} />
        </Suspense>
      )}
    </>
  );
}
