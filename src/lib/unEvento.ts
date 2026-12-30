// «Con un solo evento pagas todo el año» (30 dic 2026, Daniel). Solo para DJs y discos móviles:
// en otros oficios (un camarero, por ejemplo) un evento no siempre cubre el año.
// 65 €/hora: 24 de los 44 DJs que han puesto su tarifa en XPEAK piden eso o más (30 dic 2026).
import { PRECIOS_ANUALES } from '@/lib/subscriptions';

export const NOCHE = { horas: 6, hora: 65, total: 390 };

/** Lo que queda de un evento después de pagar un año entero de plan. */
export const teSobran = (evento: number, plan: 'starter' | 'business') =>
  Math.round((evento - PRECIOS_ANUALES[plan]) * 100) / 100;
