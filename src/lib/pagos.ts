// Cobros con Stripe desde el panel. Solo web; en la app nativa no se llama.
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { isNative } from '@/lib/capacitor';

export type PlanPago = 'starter' | 'business';
export type Ciclo = 'mensual' | 'anual';

export const cobrosActivos = () => import.meta.env.VITE_COBROS_ACTIVOS === 'true';

/** ¿Se pueden enseñar planes y precios aquí? En la app nunca: Apple (3.1.1) no admite vender
 *  fuera de su sistema de pago, ni siquiera un enlace a la web (23 dic 2026, decisión de Daniel). */
export const ventaVisible = () => cobrosActivos() && !isNative;

async function abrir(funcion: string, cuerpo?: Record<string, string>) {
  if (isNative) return;
  const { data, error } = await supabase.functions.invoke(funcion, { body: cuerpo ?? {} });
  if (error || !data?.url) {
    const cuerpoError = await (error as any)?.context?.json?.().catch(() => null);
    toast.error(cuerpoError?.error === 'ya_fundador'
      ? 'Ya tienes Profesional por ser fundador: no tienes que pagarlo.'
      : 'No se ha podido abrir el pago. Inténtalo de nuevo en un momento.');
    return;
  }
  window.location.assign(data.url);
  // Mientras carga Stripe el botón sigue bloqueado; luego se libera por si se vuelve atrás.
  await new Promise(r => setTimeout(r, 5000));
}

export const iniciarPago = (plan: PlanPago, ciclo: Ciclo) => abrir('crear-checkout', { plan, ciclo });
export const abrirPortal = () => abrir('portal-cliente');

export interface MiSuscripcion { estado: string | null; periodo_fin: string | null; cancela_al_final: boolean; plan: PlanPago | null; ciclo: Ciclo | null }

export async function leerMiSuscripcion(): Promise<MiSuscripcion | null> {
  const { data } = await (supabase as any).from('suscripciones').select('estado, periodo_fin, cancela_al_final, plan, ciclo').maybeSingle();
  return data ?? null;
}
