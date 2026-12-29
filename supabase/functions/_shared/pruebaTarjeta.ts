// Lógica pura del mes de prueba y del primer pago real (29 dic 2026). La usan stripe-webhook y Vitest.
import { planDesdePriceId } from './stripePlanes.ts';
import { huellaTarjeta } from './procesarEventoStripe.ts';

/** Huella que hay que comprobar: solo si la suscripción está en el mes de prueba de Profesional. */
export function huellaDePrueba(s: any, env: Record<string, string | undefined>): string | null {
  if (s?.status !== 'trialing') return null;
  if (planDesdePriceId(s.items?.data?.[0]?.price?.id ?? '', env)?.plan !== 'starter') return null;
  return huellaTarjeta(s);
}

/** Factura de una suscripción pagada con dinero: la de 0 € del mes de prueba no cuenta. */
export function esPagoReal(f: any): boolean {
  return !!f && typeof f === 'object' && f.status === 'paid' && (f.amount_paid ?? 0) > 0
    && String(f.billing_reason ?? '').startsWith('subscription');
}
