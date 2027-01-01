import { BARRA_COCTELERO, COORDINAR_DIA, CEREMONIA_MC, PELUQUERIA_NOVIA, VIDEO_BODA } from '@/data/preciosBodaSueltos';
import { FOTOMATON } from '@/data/fotomaton';
import { MENU_BODA } from '@/data/menusBoda';
import { BODA_TOTAL, DISCO_MOVIL, EN_VIVO_NUM, STAFF_HORA } from '@/data/preciosDjFuentes';
import { DIEZ_HORAS } from '@/data/preciosFotografo';
import { MAQUILLAJE } from '@/data/preciosOficios';
import { TARIFAS } from '@/data/tarifasDj';

/** "1.300-1.700 €" → [1300, 1700] */
export const numeros = (rango: string) =>
  (rango.match(/\d[\d.]*(?:,\d+)?/g) ?? []).map(n => Number(n.replace(/\./g, '').replace(',', '.')));

const [foto, foto2] = numeros(DIEZ_HORAS);
const [novia, novia2] = numeros(MAQUILLAJE.novia);
const [prueba, prueba2] = numeros(MAQUILLAJE.prueba);
const [cabina, cabina2] = numeros(FOTOMATON.tres);
const aDecenas = (n: number) => Math.round(n / 10) * 10;
const HORAS_DE_FIESTA = 6;

/**
 * Precios de la calculadora /presupuesto-boda: los mismos que dan las guías.
 * Antes iban escritos a mano y contradecían al blog (DJ 450-1.400 € aquí, 300-600 € allí).
 */
export const PRECIOS_BODA = {
  /** De la media de la encuesta de Raisin al menú con barra de un hotel de Madrid. */
  catering: [Math.round(BODA_TOTAL.cateringNum / BODA_TOTAL.invitados), numeros(MENU_BODA.conBarra)[1]],
  fotografo: [foto, foto2],
  dj: [HORAS_DE_FIESTA * TARIFAS.p25, HORAS_DE_FIESTA * TARIFAS.p75],
  camareros: [STAFF_HORA.p25, STAFF_HORA.p75],
  videografo: VIDEO_BODA,
  /** De un solista a un trío. */
  musica: [EN_VIVO_NUM.solista[0], EN_VIVO_NUM.trio[1]],
  mc: CEREMONIA_MC,
  /** El día y la prueba. */
  maquillaje: [novia + prueba, novia2 + prueba2],
  barman: BARRA_COCTELERO,
  discomovil: [aDecenas(HORAS_DE_FIESTA * DISCO_MOVIL.p25), aDecenas(HORAS_DE_FIESTA * DISCO_MOVIL.p75)],
  coordinadora: COORDINAR_DIA,
  saxo: [...EN_VIVO_NUM.solista],
  peluqueria: PELUQUERIA_NOVIA,
  photobooth: [cabina, cabina2],
} satisfies Record<string, readonly number[]>;

/** Parte del catering en la boda media: 22 %. */
export const PARTE_CATERING = Math.round((BODA_TOTAL.cateringNum / BODA_TOTAL.mediaNum) * 100);
