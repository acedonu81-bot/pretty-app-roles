import { HUMOR } from '@/data/cachesHumor';
import { BAILE } from '@/data/clasesDeBaile';
import { CONVENIO, rrppConvenio } from '@/data/convenioDiscoteca';
import { DOSCIENTOS_GRAMOS, SOLO_FURGONETA, TRUCK_ASTURIAS } from '@/data/foodTruck';
import { FOTOMATON } from '@/data/fotomaton';
import { CUCHUFLETA, MUSICALES } from '@/data/preciosAnimadores';
import { CEREMONIA_MC, MAGIA_SALON, PELUQUERIA_NOVIA, PRESENTADOR } from '@/data/preciosBodaSueltos';
import { BODA_TOTAL, DISCO_MOVIL, EN_VIVO, MAGO, STAFF, rangoDiscoMovil } from '@/data/preciosDjFuentes';
import { DIEZ_HORAS, MEDIAS, MEDIA_ESPANA } from '@/data/preciosFotografo';
import { SALA_PRIVADA } from '@/data/preciosLocales';
import { MAQUILLAJE, respuestaAzafatas, respuestaCamareros, respuestaMaquillaje } from '@/data/preciosOficios';
import { TARIFAS, euros, rangoHoras } from '@/data/tarifasDj';
import { respuestaPrecio, valorPrecio, type EstadPrecio } from '@/lib/precioReal';

/**
 * Precio de referencia de cada oficio para /contratar-*, cuando en la ciudad no hay cinco
 * tarifas (1 ene 2027). Antes 118 páginas decían que no había datos mientras la guía del
 * mismo oficio daba el precio. Todo sale de los archivos de las guías: aquí no se escribe
 * ninguna cifra, y `guia` es el artículo que enlaza la fuente. Sin fuente no hay entrada.
 */
type Referencia = { valor: string; texto: string; guia: string };

const e = (n: number) => `${euros(n)} €`;
const [caben, desde] = SALA_PRIVADA.tramos[0];
const [cabenMas, desdeMas] = SALA_PRIVADA.tramos[SALA_PRIVADA.tramos.length - 1];

const ANIMADOR: Referencia = {
  valor: `${e(MUSICALES.dosHoras[0])} dos horas`,
  texto: `Dos horas de animación infantil cuestan ${e(MUSICALES.dosHoras[0])} con un animador y ${MUSICALES.dosHoras[1]}-${e(CUCHUFLETA.horas[2][1])} con dos, sin IVA, en dos empresas de Madrid que publican su tarifa.`,
  guia: '/blog/animadores-infantiles-comuniones-cumpleanos',
};
const HUMORISTA: Referencia = {
  valor: HUMOR.rango,
  texto: `La mitad de las actuaciones de humor que contrataron ayuntamientos y entidades públicas de Cataluña entre 2023 y 2026 costó ${HUMOR.rango}, con IVA. Los nombres menos conocidos salen por ${HUMOR.pequeno}.`,
  guia: '/blog/cuanto-cobra-un-humorista-eventos',
};
const SALA = { valor: `${STAFF.rango} la hora`, guia: '/blog/cuanto-cobra-un-camarero-de-eventos' };

export const REFERENCIA: Record<string, Referencia> = {
  dj: {
    valor: `${TARIFAS.p25}-${TARIFAS.p75} € la hora`,
    texto: `La mitad de los ${TARIFAS.djs} DJs de España que publican su tarifa en XPEAK cobra entre ${TARIFAS.p25} y ${TARIFAS.p75} € por hora. Cuatro horas salen por ${rangoHoras(4)}.`,
    guia: '/blog/cuanto-cobra-un-dj-en-espana',
  },
  'disco-movil': {
    valor: `${DISCO_MOVIL.p25}-${DISCO_MOVIL.p75} € la hora`,
    texto: `La mitad de las ${DISCO_MOVIL.n} discos móviles de España que publican su tarifa en XPEAK cobra entre ${DISCO_MOVIL.p25} y ${DISCO_MOVIL.p75} € por hora. Cuatro horas salen por ${rangoDiscoMovil(4)}.`,
    guia: '/blog/dj-para-cumpleanos-precio',
  },
  camareros: { ...SALA, texto: respuestaCamareros },
  staff: { ...SALA, texto: respuestaCamareros },
  azafata: { ...SALA, texto: respuestaAzafatas, guia: '/blog/precio-azafatas-eventos-espana' },
  fotografo: {
    valor: `${MEDIA_ESPANA} de media en bodas`,
    texto: `Un fotógrafo de boda cuesta ${MEDIA_ESPANA} de media en España, y ${DIEZ_HORAS} si son diez horas.`,
    guia: '/blog/fotografo-boda',
  },
  catering: {
    valor: `Unos ${Math.round(BODA_TOTAL.cateringNum / BODA_TOTAL.invitados)} € por invitado en bodas`,
    texto: `En una boda media se pagan ${BODA_TOTAL.catering} de catering para ${BODA_TOTAL.invitados} invitados, unos ${Math.round(BODA_TOTAL.cateringNum / BODA_TOTAL.invitados)} € por persona, según la encuesta de Raisin a 1.500 personas (junio de 2026).`,
    guia: '/blog/cuanto-cuesta-una-boda-en-espana',
  },
  speaker: {
    valor: `${e(CEREMONIA_MC[0])} una boda`,
    texto: `Una ceremonia de boda cuesta ${e(CEREMONIA_MC[0])} con un maestro de ceremonias de Madrid que publica su precio. Un presentador profesional para empresas pide ${PRESENTADOR}, según las franjas del presentador Enric Company (mayo de 2026).`,
    guia: '/blog/cuanto-cobra-un-speaker-de-eventos',
  },
  mago: {
    valor: `${MAGO.rango} un cumpleaños`,
    texto: `Un mago para un cumpleaños infantil de 45 a 60 minutos cuesta ${MAGO.rango}, y la magia de salón de 30 a 60 minutos, ${MAGIA_SALON}, según la guía de Cronoshare.`,
    guia: '/blog/mago-precio-eventos-espana',
  },
  bailarin: {
    valor: `${BAILE.gala.precio.replace(' €', '')}-${BAILE.fiesta.precio} la actuación`,
    texto: `En contratos públicos de Cataluña, con IVA, dos bailarinas en una gala costaron ${BAILE.gala.precio}, un taller de bachata al aire libre ${BAILE.taller.precio} y un número de baile en una fiesta mayor ${BAILE.fiesta.precio}.`,
    guia: '/blog/precio-bailarin-instructor-salsa-bachata',
  },
  monologo: HUMORISTA, monologos: HUMORISTA, humorista: HUMORISTA,
  maquillaje: { valor: `${MAQUILLAJE.novia} el de novia`, texto: respuestaMaquillaje, guia: '/blog/maquillaje-nupcial-precio-guia' },
  peluqueria: {
    valor: `${PELUQUERIA_NOVIA.join('-')} € el de novia`,
    texto: `La peluquería de novia a domicilio cuesta entre ${PELUQUERIA_NOVIA.join(' y ')} €, según Cronoshare.`,
    guia: '/blog/peluqueria-domicilio-eventos-precio',
  },
  'grupo-musical': {
    valor: `${EN_VIVO.solista} un solista`,
    texto: `Un músico solo cuesta ${EN_VIVO.solista}, un dúo ${EN_VIVO.duo}, un trío ${EN_VIVO.trio} y una banda ${EN_VIVO.banda}, según la guía de Musiqua (septiembre de 2026).`,
    guia: '/blog/musica-en-vivo-para-bodas',
  },
  'tecnico-sonido': {
    valor: `Mínimo ${CONVENIO.sonido.dia} al día`,
    texto: `Si se contrata con nómina para una sala, el convenio estatal de discotecas marca un mínimo de ${CONVENIO.sonido.dia} brutos por día suelto para un oficial de sonido (tablas de 2026, BOE). Un autónomo con su equipo cobra más.`,
    guia: '/blog/tecnico-de-sonido-para-eventos',
  },
  'photo-booth': {
    valor: `${FOTOMATON.dos} dos horas`,
    texto: `Un fotomatón cuesta ${FOTOMATON.dos} por dos horas y ${FOTOMATON.tres} por tres, en las empresas que publican su tarifa en Murcia, Madrid y Barcelona.`,
    guia: '/blog/photobooth-precio-boda-evento',
  },
  'food-truck': {
    valor: `Desde ${String(DOSCIENTOS_GRAMOS.menu).replace('.', ',')}0 € por persona`,
    texto: `Con comida y servicio, ${DOSCIENTOS_GRAMOS.nombre} (${DOSCIENTOS_GRAMOS.sitio}) publica ${String(DOSCIENTOS_GRAMOS.menu).replace('.', ',')}0 € por persona más ${DOSCIENTOS_GRAMOS.fijo} € fijos, y ${TRUCK_ASTURIAS.nombre}, desde ${TRUCK_ASTURIAS.persona} € por persona más IVA. Alquilar solo la furgoneta cuesta ${SOLO_FURGONETA.dia} € al día en ${SOLO_FURGONETA.sitio}.`,
    guia: '/blog/cuanto-cuesta-un-food-truck-para-evento',
  },
  promotores: { valor: `Mínimo ${CONVENIO.rrpp.dia} al día`, texto: `${rrppConvenio}. La comisión por persona se pacta con cada sala.`, guia: '/blog/cuanto-cobra-un-promotor-rrpp' },
  animador: ANIMADOR, payaso: ANIMADOR,
  'locales-eventos': {
    valor: `Desde ${e(desde)}`,
    texto: `En Madrid, una sala privada que publica sus precios empieza en ${e(desde)} para ${caben} personas y en ${e(desdeMas)} para ${cabenMas}.`,
    guia: '/blog/locales-para-eventos-madrid',
  },
};

/** Referencia del oficio, con la media de la provincia si es fotógrafo y la hay. */
export function referenciaDe(oficio: string, donde: string): Referencia | null {
  const r = REFERENCIA[oficio] ?? null;
  const media = oficio === 'fotografo' ? MEDIAS[donde as keyof typeof MEDIAS] : undefined;
  return r && media ? { ...r, valor: `${media} de media en bodas`, texto: `Un fotógrafo de boda cuesta ${media} de media en ${donde}. En toda España la media es de ${MEDIA_ESPANA}.` } : r;
}

export function respuestaPrecioOficio(oficio: string, keyword: string, donde: string, st: EstadPrecio | null): string {
  const r = st ? null : referenciaDe(oficio, donde);
  if (!r) return respuestaPrecio(keyword, donde, st);
  const aviso = donde === 'España' ? '' : ` En XPEAK aún no hay bastantes tarifas de ${donde} para dar una propia.`;
  return `${r.texto}${aviso} El precio final depende de las horas, la fecha y el desplazamiento: pide presupuesto a varios y compara.`;
}

export const valorPrecioOficio = (oficio: string, donde: string, st: EstadPrecio | null) =>
  st ? valorPrecio(st) : referenciaDe(oficio, donde)?.valor ?? valorPrecio(null);
