import { appSinVenta } from '@/lib/pagos';
// Nivel base: sin ofertas desde el 2 dic 2026 (antes 1 al mes, 24 nov). El tope lo
// pone la BD (trigger limitar_ofertas_mes_nivel_base); aquí solo se decide qué texto
// ver. limite null = sin tope (Profesional, Premium, fundadores).

export type OfertasMes = { limite: number | null; usadas: number };

export function ofertasMesDesdeBD(fila: { limite: number | null; usadas: number | null } | null | undefined): OfertasMes | null {
  if (!fila) return null;
  return { limite: fila.limite ?? null, usadas: fila.usadas ?? 0 };
}

export const sinOfertasEsteMes = (o: OfertasMes | null): boolean =>
  !!o && o.limite !== null && o.usadas >= o.limite;

// Nivel base (1 dic 2026 DJ de Madrid; 2 dic 2026 todo el base): ve las ofertas pero no puede apuntarse.
export const MENSAJE_MADRID_SIN_PLAN = appSinVenta() ? 'No disponible en tu cuenta.' : 'Para apuntarte a ofertas necesitas un plan. Con Profesional te apuntas a todas las que quieras.';
export const MENSAJE_SOLICITUDES_SIN_PLAN = appSinVenta() ? 'No disponible en tu cuenta.' : 'Para contestar a los clientes necesitas un plan. Con Profesional contestas a todas las solicitudes que te lleguen.';
export const soloConPlan = (o: OfertasMes | null): boolean => !!o && o.limite === 0;

// null = no hay nada que avisar (sin tope o sin datos).
export function avisoOfertasMes(o: OfertasMes | null): string | null {
  if (!o || o.limite === null) return null;
  if (soloConPlan(o)) return MENSAJE_MADRID_SIN_PLAN;
  if (sinOfertasEsteMes(o)) return 'Ya has usado tu oferta de este mes. Con Profesional te apuntas a todas las que quieras.';
  return 'En el nivel base puedes apuntarte a 1 oferta al mes. Con Profesional, a todas las que quieras.';
}
