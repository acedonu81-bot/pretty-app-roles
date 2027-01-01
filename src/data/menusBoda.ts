import { euros } from '@/data/tarifasDj';

/** Lo que publican cuatro hoteles en su folleto de bodas, por persona. Leído el 31 dic 2026. */
export const MENUS_BODA = [
  { nombre: 'Princesa de Éboli', sitio: 'Pinto, Madrid', anio: 2027, desde: 92, hasta: 110, con: 'cóctel, menú y vino, desde 25 invitados', url: 'https://images.mirai.com/HOST/100380776/Bodas-Intimas-2027-v2.pdf' },
  { nombre: 'Princesa de Éboli', sitio: 'Pinto, Madrid', anio: 2026, desde: 125, hasta: 140, con: 'cóctel, menú, vino y 3 horas de barra, desde 50 invitados', url: 'https://images.mirai.com/HOST/100380776/HPE_Bodas_2026.pdf' },
  { nombre: 'InterContinental', sitio: 'Madrid', anio: 2026, desde: 170, hasta: 190, con: 'cóctel, menú, vino y 2 horas de barra', url: 'https://madrid.intercontinental.com/wp-content/uploads/2025/07/2026-Bodas-Alta-Costura-Hotel-InterContinental.pdf' },
  { nombre: 'OD Talamanca', sitio: 'Ibiza', anio: 2025, desde: 120, hasta: 150, con: 'cóctel, comida y vino, sin barra', url: 'https://www.od-hotels.com/content/uploads/2025/07/ODT-MENU-BODAS-ES-1.pdf' },
] as const;
const [INTIMA, GRANDE, GRAN_HOTEL, IBIZA] = MENUS_BODA;
const rango = (m: { desde: number; hasta: number }) => `${m.desde}-${m.hasta} €`;
export const MENU_BODA = { sinBarra: rango(INTIMA), conBarra: rango(GRANDE), granHotel: rango(GRAN_HOTEL), ibiza: rango(IBIZA) };

/** La barra del hotel de Pinto, folleto de 2027, IVA incluido. */
export const BARRA = { libre2h: 20, horaExtra: 12, combinado: 7, cerveza: 2.5, combinadoDia: 9, cervezaDia: 3.5, horas: 2, taco: 10, url: INTIMA.url };
/** Hora extra de barra: Pinto 2027 y el InterContinental de Madrid 2026. */
export const HORA_EXTRA = '12-22 €';

/** Lo que sale cada forma de pagar la barra: los tickets se venden en tacos de diez. */
export function cuentaBarra(invitados: number, combinados: number, cervezas: number) {
  const libre = invitados * BARRA.libre2h;
  const taco = (n: number) => Math.ceil(n / BARRA.taco) * BARRA.taco;
  const tickets = taco(invitados * combinados) * BARRA.combinado + taco(invitados * cervezas) * BARRA.cerveza;
  return { libre, tickets };
}
export const textoMenuBoda = `Entre ${rango(INTIMA).replace('-', ' y ')} por persona un cóctel, menú y vino en un hotel de Pinto, Madrid, con precios de 2027. Con tres horas de barra libre, el mismo hotel pedía ${rango(GRANDE).replace('-', ' a ')} en 2026. Para 100 invitados son de ${euros(100 * GRANDE.desde)} a ${euros(100 * GRANDE.hasta)} €.`;
