import { esProfesional, esPlanPago, esCiclo, tierDesdeEstado } from './stripePlanes.ts';

export type Decision =
  | { tipo: 'checkout' }
  | { tipo: 'portal' }
  | { tipo: 'error'; codigo: 'cobros_apagados' | 'no_profesional' | 'plan_invalido' | 'ya_fundador' | 'ya_apple' };

export function decidirCheckout(e: {
  cobrosActivos: boolean;
  perfiles: { role: string | null; roles: string[] | null }[];
  suscripcion: { estado: string | null } | null;
  fundador?: boolean;
  /** Plan que paga hoy dentro de la app de iPhone. */
  planApple?: string | null;
  plan: string;
  ciclo: string;
}): Decision {
  if (!e.cobrosActivos) return { tipo: 'error', codigo: 'cobros_apagados' };
  if (!e.perfiles.some(esProfesional)) return { tipo: 'error', codigo: 'no_profesional' };
  if (!esPlanPago(e.plan) || !esCiclo(e.ciclo)) return { tipo: 'error', codigo: 'plan_invalido' };
  const viva = e.suscripcion?.estado && tierDesdeEstado(e.suscripcion.estado, 'starter') !== 'free';
  if (viva) return { tipo: 'portal' };
  if (e.planApple) return { tipo: 'error', codigo: 'ya_apple' };
  // El fundador ya tiene Profesional sin pagar durante su año: no se le cobra (7 dic 2026).
  if (e.fundador && e.plan === 'starter') return { tipo: 'error', codigo: 'ya_fundador' };
  return { tipo: 'checkout' };
}
