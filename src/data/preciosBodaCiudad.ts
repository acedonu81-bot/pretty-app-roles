import { TARIFAS } from '@/data/tarifasDj';

/**
 * Precios de las guías /blog/dj-bodas-<ciudad> (26 dic 2026). Antes cada guía
 * llevaba su tabla escrita a mano y sin fuente. Ahora salen de dos sitios:
 *  - Solo el DJ: tarifas de los DJs de XPEAK. Barcelona y Andalucía llevan la
 *    suya, igual que /contratar-dj/<ciudad>; donde no hay 5 tarifas se usa la de
 *    toda España y se dice.
 *  - Música de la boda en la zona: lo que publica Bodas.net a partir de sus
 *    parejas. Cuenta DJs, grupos y orquestas, no solo DJs, y se dice siempre.
 * Madrid no está aquí: su guía tiene sus propias fuentes (tarifasDj.ts).
 */
export const FECHA_BODASNET = '26 de diciembre de 2026';

export type TarifaZona = { p25: number; p75: number; djs: number; quienes: string };
const ESPANA: TarifaZona = { p25: TARIFAS.p25, p75: TARIFAS.p75, djs: TARIFAS.djs, quienes: 'DJs de toda España' };
const ANDALUCIA: TarifaZona = { p25: 35, p75: 90, djs: 6, quienes: 'DJs de Andalucía' };
const BARCELONA: TarifaZona = { p25: 70, p75: 200, djs: 9, quienes: 'DJs de Barcelona' };

export type PreciosBoda = { zona: string; ruta: string; medio: number; desde: number; hasta: number; dj: TarifaZona };

const z = (zona: string, ruta: string, medio: number, desde: number, hasta: number, dj: TarifaZona = ESPANA): PreciosBoda =>
  ({ zona, ruta, medio, desde, hasta, dj });

export const PRECIOS_BODA = {
  'a-coruna': z('la provincia de A Coruña', 'a-coruna', 647, 420, 750),
  albacete: z('la provincia de Albacete', 'albacete', 849, 350, 750),
  alicante: z('la provincia de Alicante', 'alicante', 587, 300, 650),
  almeria: z('la provincia de Almería', 'almeria', 542, 350, 640, ANDALUCIA),
  badajoz: z('la provincia de Badajoz', 'badajoz', 1007, 550, 1250),
  barcelona: z('la provincia de Barcelona', 'barcelona', 748, 450, 900, BARCELONA),
  bilbao: z('Vizcaya', 'vizcaya', 825, 500, 1016),
  burgos: z('la provincia de Burgos', 'burgos', 405, 300, 470),
  caceres: z('la provincia de Cáceres', 'caceres', 535, 360, 630),
  cadiz: z('la provincia de Cádiz', 'cadiz', 605, 400, 720, ANDALUCIA),
  castellon: z('la provincia de Castellón', 'castellon', 587, 350, 750),
  cordoba: z('la provincia de Córdoba', 'cordoba', 756, 365, 1000, ANDALUCIA),
  girona: z('la provincia de Girona', 'girona', 878, 600, 1000),
  granada: z('la provincia de Granada', 'granada', 565, 350, 650, ANDALUCIA),
  huelva: z('la provincia de Huelva', 'huelva', 587, 350, 650, ANDALUCIA),
  ibiza: z('Eivissa', 'islas-baleares/eivissa', 676, 420, 800),
  jaen: z('la provincia de Jaén', 'jaen', 649, 395, 800, ANDALUCIA),
  'las-palmas': z('la provincia de Las Palmas', 'las-palmas', 735, 400, 800),
  leon: z('la provincia de León', 'leon', 444, 300, 480),
  lleida: z('la provincia de Lleida', 'lleida', 768, 400, 1000),
  logrono: z('La Rioja', 'la-rioja', 600, 400, 700),
  malaga: z('la provincia de Málaga', 'malaga', 570, 350, 640, ANDALUCIA),
  mallorca: z('Palma de Mallorca', 'islas-baleares/palma-de-mallorca', 763, 400, 800),
  murcia: z('la Región de Murcia', 'murcia', 532, 300, 600),
  oviedo: z('Asturias', 'asturias', 603, 400, 750),
  pamplona: z('Navarra', 'navarra', 472, 330, 500),
  salamanca: z('la provincia de Salamanca', 'salamanca', 716, 420, 800),
  'san-sebastian': z('Guipúzcoa', 'guipuzcoa', 734, 528, 847),
  santander: z('Cantabria', 'cantabria', 570, 350, 650),
  santiago: z('Santiago de Compostela', 'a-coruna/santiago-de-compostela', 777, 500, 1000),
  sevilla: z('la provincia de Sevilla', 'sevilla', 723, 400, 900, ANDALUCIA),
  tarragona: z('la provincia de Tarragona', 'tarragona', 875, 450, 1076),
  tenerife: z('la provincia de Santa Cruz de Tenerife', 'santa-cruz-de-tenerife', 614, 400, 700),
  toledo: z('la provincia de Toledo', 'toledo', 578, 350, 740),
  valencia: z('la provincia de Valencia', 'valencia', 1052, 400, 1248),
  valladolid: z('la provincia de Valladolid', 'valladolid', 661, 400, 786),
  vigo: z('la provincia de Pontevedra', 'pontevedra', 632, 450, 800),
  vitoria: z('Álava', 'alava', 655, 470, 800),
  zaragoza: z('la provincia de Zaragoza', 'zaragoza', 658, 400, 750),
} satisfies Record<string, PreciosBoda>;

export type CiudadBoda = keyof typeof PRECIOS_BODA;

/** Miles con punto siempre: toLocaleString('es-ES') deja «1250» sin él. */
export const euros = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const soloDj = (t: TarifaZona, horas: number) => `${euros(horas * t.p25)}-${euros(horas * t.p75)} €`;
export const urlBodasnet = (p: PreciosBoda) => `https://www.bodas.net/bodas/proveedores/musica/${p.ruta}`;

/** Respuesta a «¿Cuánto cuesta un DJ para una boda en …?», para la caja y las preguntas. */
export function respuestaPrecioBoda(ciudad: CiudadBoda): string {
  const p: PreciosBoda = PRECIOS_BODA[ciudad];
  return `Solo el DJ, para 6 horas de fiesta, sale entre ${euros(6 * p.dj.p25)} y ${euros(6 * p.dj.p75)} €, según la tarifa que publican ${p.dj.djs} ${p.dj.quienes} en XPEAK. `
    + `El sonido, las luces y la música de la ceremonia pueden ir aparte. En ${p.zona}, lo más habitual es gastar entre ${euros(p.desde)} y ${euros(p.hasta)} € en la música de la boda, contando DJs, grupos y orquestas, según Bodas.net.`;
}
