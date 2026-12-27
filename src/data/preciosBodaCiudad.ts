import { TARIFAS, euros } from '@/data/tarifasDj';
import { DISCO_MOVIL, rangoDiscoMovil } from '@/data/preciosDjFuentes';

/**
 * Precios de las guías /blog/dj-bodas-<ciudad>. Solo datos de XPEAK (27 dic
 * 2026, decisión de Daniel: nada de otras webs de bodas, que son competencia y
 * se llevan ellas la cita):
 *  - Solo el DJ: tarifa por hora publicada. Barcelona y Andalucía llevan la
 *    suya, igual que /contratar-dj/<ciudad>; donde no hay 5 tarifas se usa la de
 *    toda España y se dice.
 *  - Disco móvil (el DJ con su equipo): la de toda España.
 * Madrid no está aquí: su guía usa TARIFAS_MADRID (tarifasDj.ts).
 */
export type TarifaZona = { p25: number; p75: number; djs: number; quienes: string };
const ESPANA: TarifaZona = { p25: TARIFAS.p25, p75: TARIFAS.p75, djs: TARIFAS.djs, quienes: 'DJs de toda España' };
const ANDALUCIA: TarifaZona = { p25: 35, p75: 90, djs: 6, quienes: 'DJs de Andalucía' };
const BARCELONA: TarifaZona = { p25: 70, p75: 200, djs: 9, quienes: 'DJs de Barcelona' };

export const PRECIOS_BODA = {
  'a-coruna': ESPANA,
  albacete: ESPANA,
  alicante: ESPANA,
  almeria: ANDALUCIA,
  badajoz: ESPANA,
  barcelona: BARCELONA,
  bilbao: ESPANA,
  burgos: ESPANA,
  caceres: ESPANA,
  cadiz: ANDALUCIA,
  castellon: ESPANA,
  cordoba: ANDALUCIA,
  girona: ESPANA,
  granada: ANDALUCIA,
  huelva: ANDALUCIA,
  ibiza: ESPANA,
  jaen: ANDALUCIA,
  'las-palmas': ESPANA,
  leon: ESPANA,
  lleida: ESPANA,
  logrono: ESPANA,
  malaga: ANDALUCIA,
  mallorca: ESPANA,
  murcia: ESPANA,
  oviedo: ESPANA,
  pamplona: ESPANA,
  salamanca: ESPANA,
  'san-sebastian': ESPANA,
  santander: ESPANA,
  santiago: ESPANA,
  sevilla: ANDALUCIA,
  tarragona: ESPANA,
  tenerife: ESPANA,
  toledo: ESPANA,
  valencia: ESPANA,
  valladolid: ESPANA,
  vigo: ESPANA,
  vitoria: ESPANA,
  zaragoza: ESPANA,
} satisfies Record<string, TarifaZona>;

export type CiudadBoda = keyof typeof PRECIOS_BODA;

export const soloDj = (t: TarifaZona, horas: number) => `${euros(horas * t.p25)}-${euros(horas * t.p75)} €`;

/** Respuesta a «¿Cuánto cuesta un DJ para una boda en …?», para la caja y las preguntas. */
export function respuestaPrecioBoda(ciudad: CiudadBoda): string {
  const t: TarifaZona = PRECIOS_BODA[ciudad];
  return `Solo el DJ, para 6 horas de fiesta, sale entre ${euros(6 * t.p25)} y ${euros(6 * t.p75)} €, según la tarifa que publican ${t.djs} ${t.quienes} en XPEAK. `
    + `Con su equipo, una disco móvil sale por ${rangoDiscoMovil(6)} las 6 horas, según las ${DISCO_MOVIL.n} de toda España que publican precio. La ceremonia, el cóctel y el desplazamiento pueden ir aparte.`;
}
