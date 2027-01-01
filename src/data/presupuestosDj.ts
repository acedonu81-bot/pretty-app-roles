import { euros } from '@/data/tarifasDj';

/**
 * Presupuestos que DJs de XPEAK dieron a particulares de Madrid, sin nombres (1 ene 2027).
 * Es el precio de salida de toda la fiesta. Fuera: los tres que iban por hora (10, 50 y
 * 60 €) y la solicitud de prueba. Consulta: flash_bookings, source 'particular', rol dj,
 * Madrid, precio_orientativo, del 31 oct al 30 dic 2026. De 7 DJs: no publicar ninguno suelto.
 */
const IMPORTES = [95, 120, 150, 150, 150, 200, 200, 250, 300, 300, 350, 400, 400, 500];
const cuantil = (f: number) => {
  const i = (IMPORTES.length - 1) * f, lo = Math.floor(i);
  return IMPORTES[lo] + (IMPORTES[Math.ceil(i)] - IMPORTES[lo]) * (i - lo);
};
const d = (n: number) => euros(Math.round(n / 10) * 10);
export const PRESUPUESTOS_DJ = {
  n: IMPORTES.length, djs: 7, fiestas: 5,
  mitad: `${d(cuantil(0.25))}-${d(cuantil(0.75))} €`, mediana: `${cuantil(0.5)} €`,
  cuando: 'del 31 de octubre al 30 de diciembre de 2026',
};
const P = PRESUPUESTOS_DJ;
/** La frase, igual en las guías y en llms.txt. */
export const presupuestosDjTexto = `${P.djs} DJs de XPEAK dieron ${P.n} presupuestos para ${P.fiestas} cumpleaños y fiestas privadas de Madrid, ${P.cuando}: la mitad fue de ${P.mitad} por toda la fiesta, con una mediana de ${P.mediana}. Son precios de salida: suben si el DJ lleva altavoces y luces o toca más horas`;
