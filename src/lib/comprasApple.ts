// Compra de los planes con Apple dentro de la app de iPhone (27 dic 2026).
// El código nativo está en ios/App/App/AppDelegate.swift (ComprasPlugin). El plan lo activa
// siempre el servidor (función apple-compra), nunca la app.
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { supabase } from '@/integrations/supabase/client';
import type { Ciclo, PlanPago } from '@/lib/pagos';

export interface CompraApple { firma: string; transaccion: string }
export interface ProductoApple { id: string; precio: string; nombre: string }

interface ComprasNativo {
  productos(o: { ids: string[] }): Promise<{ productos: ProductoApple[] }>;
  comprar(o: { id: string; usuario: string }): Promise<{ estado: 'comprada' | 'pendiente' | 'cancelada' } & Partial<CompraApple>>;
  pendientes(): Promise<{ compras: CompraApple[] }>;
  restaurar(): Promise<{ compras: CompraApple[] }>;
  terminar(o: { transaccion: string }): Promise<void>;
  gestionar(): Promise<void>;
  addListener(e: 'transaccion', f: (c: CompraApple) => void): Promise<PluginListenerHandle>;
}
const Compras = registerPlugin<ComprasNativo>('Compras');

const NOMBRE: Record<PlanPago, string> = { starter: 'profesional', business: 'premium' };
export const idProducto = (plan: PlanPago, ciclo: Ciclo) => `com.xpeak.app.${NOMBRE[plan]}.${ciclo}`;
const TODOS = (['starter', 'business'] as PlanPago[]).flatMap(p => (['mensual', 'anual'] as Ciclo[]).map(c => idProducto(p, c)));

/** Precios tal como los da Apple. */
export async function preciosApple(): Promise<Record<string, string>> {
  const { productos } = await Compras.productos({ ids: TODOS });
  return Object.fromEntries(productos.map(p => [p.id, p.precio]));
}

export type Resultado = 'activa' | 'sin_efecto' | 'otra_cuenta' | 'sin_guardar';

/** Lleva la compra al servidor. Solo se da por cerrada si la ha guardado: si no, Apple la vuelve a entregar. */
export async function presentar(c: CompraApple): Promise<Resultado> {
  const { data, error } = await supabase.functions.invoke('apple-compra', { body: { firma: c.firma }, timeout: 20000 });
  if (error) {
    const cuerpo = await (error as { context?: Response }).context?.json?.().catch(() => null);
    return cuerpo?.error === 'otra_cuenta' ? 'otra_cuenta' : 'sin_guardar';
  }
  await Compras.terminar({ transaccion: c.transaccion }).catch(() => {});
  return data?.resultado === 'ok' ? 'activa' : 'sin_efecto';
}

export async function comprar(plan: PlanPago, ciclo: Ciclo, usuario: string): Promise<Resultado | 'cancelada' | 'pendiente'> {
  const r = await Compras.comprar({ id: idProducto(plan, ciclo), usuario });
  if (r.estado !== 'comprada') return r.estado;
  return presentar({ firma: r.firma!, transaccion: r.transaccion! });
}

async function presentarTodas(compras: CompraApple[]): Promise<Resultado | null> {
  const orden: Resultado[] = ['activa', 'sin_guardar', 'otra_cuenta', 'sin_efecto'];
  const res: Resultado[] = [];
  for (const c of compras) res.push(await presentar(c).catch((): Resultado => 'sin_guardar'));
  return orden.find(o => res.includes(o)) ?? null;
}

/** Al abrir la app: lo cobrado que el servidor aún no sabe (sin conexión, app cerrada a medias, renovación). */
export const presentarPendientes = async () => presentarTodas((await Compras.pendientes()).compras);

/** null = no hay compras de este Apple ID. */
export async function restaurar(): Promise<Resultado | null | 'cancelada'> {
  try {
    return await presentarTodas((await Compras.restaurar()).compras);
  } catch (e) {
    if ((e as { code?: string }).code === 'CANCELADO') return 'cancelada';
    throw e;
  }
}

export const gestionar = () => Compras.gestionar();
export const alLlegarCompra = (f: (c: CompraApple) => void) => Compras.addListener('transaccion', f);

export interface PlanApple { plan: PlanPago; ciclo: Ciclo; expira_at: string; renueva: boolean }

/** Plan de Apple en vigor de quien tiene la sesión. */
export async function leerPlanApple(usuario: string): Promise<PlanApple | null> {
  const { data, error } = await (supabase as any).from('apple_suscripciones').select('plan, ciclo, expira_at, renueva')
    .eq('user_id', usuario).is('revocada_at', null).gt('expira_at', new Date().toISOString())
    .order('expira_at', { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  return data ?? null;
}
