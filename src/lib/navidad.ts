/** Navidad, Nochevieja y Reyes (hora de Madrid): del 1 dic al 6 ene, se apaga sola
 *  el 7. Campaña ALTA del calendario, enfocada a CAPTAR ORGANIZADORES (pedir
 *  presupuesto), sin ofertas de precio (decisión del usuario, 1 dic 2026).
 *  Única fuente de fechas. GUARDAR para el año que viene: basta con cambiar las fechas. */
export const ABRE_NAVIDAD = new Date('2026-12-01T00:00:00+01:00');
export const CIERRA_NAVIDAD = new Date('2027-01-07T00:00:00+01:00');

export function navidadActiva(ahora: Date = new Date()): boolean {
  return ahora >= ABRE_NAVIDAD && ahora < CIERRA_NAVIDAD;
}

/** Hasta el 25 dic (incluido) manda Papá Noel; desde el 26 dic, los Reyes Magos. */
export const EMPIEZAN_REYES = new Date('2026-12-26T00:00:00+01:00');
export type FaseNavidad = 'papanoel' | 'reyes';
export function faseNavidad(ahora: Date = new Date()): FaseNavidad {
  return ahora >= EMPIEZAN_REYES ? 'reyes' : 'papanoel';
}
