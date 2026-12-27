// Lógica pura de las compras de Apple. Sin imports de Deno ni npm: la usan las Edge Functions y Vitest.
import type { PlanPago, Ciclo } from './stripePlanes.ts';

export const BUNDLE_APP = 'com.xpeak.app';

const PLANES: Record<string, PlanPago> = { profesional: 'starter', premium: 'business' };

export function planDeProducto(id: unknown): { plan: PlanPago; ciclo: Ciclo } | null {
  const m = /^com\.xpeak\.app\.(profesional|premium)\.(mensual|anual)$/.exec(String(id ?? ''));
  return m ? { plan: PLANES[m[1]], ciclo: m[2] as Ciclo } : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fecha = (ms: unknown) => (typeof ms === 'number' && Number.isFinite(ms) ? new Date(ms).toISOString() : null);

export type ErrorCompra = 'otra_app' | 'producto_desconocido' | 'compra_incompleta' | 'sustituida';

/** Argumentos de guardar_compra_apple a partir de una transacción YA verificada. */
export function argsDeCompra(tx: any, usuario: string | null, renovacion?: any): Record<string, unknown> | { error: ErrorCompra } {
  if (tx?.bundleId !== BUNDLE_APP) return { error: 'otra_app' };
  const p = planDeProducto(tx.productId);
  if (!p) return { error: 'producto_desconocido' };
  // Al subir de Profesional a Premium, Apple marca así la compra vieja: manda la nueva.
  if (tx.isUpgraded) return { error: 'sustituida' };
  const expira = fecha(tx.expiresDate), comprada = fecha(tx.purchaseDate), firmada = fecha(tx.signedDate);
  // Sandbox se admite a propósito: la revisión de Apple y TestFlight compran ahí, con cualquier
  // cuenta. Solo lo puede usar quien tenga la app por esas vías y caduca en horas o días.
  if (!['Production', 'Sandbox'].includes(tx.environment)) return { error: 'compra_incompleta' };
  if (!tx.originalTransactionId || !expira || !comprada || !firmada) return { error: 'compra_incompleta' };
  return {
    p_user: usuario,
    p_token: UUID.test(tx.appAccountToken ?? '') ? String(tx.appAccountToken).toLowerCase() : null,
    p_original: String(tx.originalTransactionId),
    p_producto: tx.productId,
    p_plan: p.plan,
    p_ciclo: p.ciclo,
    p_expira: expira,
    p_revocada: fecha(tx.revocationDate),
    p_renueva: typeof renovacion?.autoRenewStatus === 'number' ? renovacion.autoRenewStatus === 1 : null,
    p_entorno: tx.environment,
    p_comprada: comprada,
    p_firmada: firmada,
  };
}
