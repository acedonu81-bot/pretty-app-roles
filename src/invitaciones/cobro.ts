/** Interruptor del cobro (29 dic 2026: gratis una temporada). Su pareja en el servidor es INVITACIONES_COBRAR. */
export const seCobra = (): boolean => import.meta.env.VITE_INVITACIONES_COBRAR === '1';
