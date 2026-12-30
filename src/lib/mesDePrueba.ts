// Mes de prueba de Profesional y de Premium (30 dic 2026, Daniel): DJs y discos móviles de
// Madrid, Barcelona y Andalucía que nunca han tenido plan. Tarjeta el primer día, 0 € hoy y la
// cuota mensual a los 30 días. Sustituye a la oferta «Premium 2 meses por 6,99 €». Fecha y días
// iguales que en supabase/functions/_shared/stripePlanes.ts, que es donde se decide el cobro.
import { altaEntraPagando } from './altaDePago';

export const FIN_PRUEBA = new Date('2027-01-31T23:00:00Z'); // 31 ene 23:59 Madrid
export const DIAS_PRUEBA = 30;

export const pruebaVigente = (ahora = new Date()) => ahora < FIN_PRUEBA;

export const tocaPrueba = (roles: (string | null | undefined)[], ciudad: string | null | undefined, yaTuvoPlan: boolean, ahora = new Date()): boolean =>
  !yaTuvoPlan && pruebaVigente(ahora) && roles.some(r => !!r && altaEntraPagando(r, ciudad ?? ''));

/** Día del primer cobro si se empieza hoy. */
export const fechaPrimerCobro = (ahora = new Date()): string =>
  new Date(ahora.getTime() + DIAS_PRUEBA * 86_400_000)
    .toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
