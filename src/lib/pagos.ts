// Cobros con Stripe desde el panel. Solo web; en la app nativa no se llama.
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

export type PlanPago = 'starter' | 'business';
export type Ciclo = 'mensual' | 'anual';

export const cobrosActivos = () => import.meta.env.VITE_COBROS_ACTIVOS === 'true';

async function abrir(funcion: string, cuerpo?: Record<string, string>) {
  const { data, error } = await supabase.functions.invoke(funcion, { body: cuerpo ?? {} });
  if (error || !data?.url) {
    const cuerpoError = await (error as any)?.context?.json?.().catch(() => null);
    toast.error(cuerpoError?.error === 'ya_fundador'
      ? 'Ya tienes Profesional por ser fundador: no tienes que pagarlo.'
      : cuerpoError?.error === 'ya_apple'
      ? 'Ya tienes un plan contratado en la app de iPhone.'
      : cuerpoError?.error === 'sin_prueba'
      ? 'El mes de prueba no está disponible para tu cuenta: es para quien nunca ha tenido un plan. No se te ha cobrado nada. Míralo en Mi plan.'
      : 'No se ha podido abrir el pago. Inténtalo de nuevo en un momento.');
    return;
  }
  window.location.assign(data.url);
  // Mientras carga Stripe el botón sigue bloqueado; luego se libera por si se vuelve atrás.
  await new Promise(r => setTimeout(r, 5000));
}

export const iniciarPago = (plan: PlanPago, ciclo: Ciclo, prueba = false) =>
  abrir('crear-checkout', { plan, ciclo, ...(prueba ? { prueba: 'si' } : {}) });
export const abrirPortal = () => abrir('portal-cliente');

export interface MiSuscripcion { estado: string | null; periodo_fin: string | null; cancela_al_final: boolean; plan: PlanPago | null; ciclo: Ciclo | null; prueba_rechazada_at?: string | null; primer_pago_at?: string | null }

export async function leerMiSuscripcion(): Promise<MiSuscripcion | null> {
  const { data } = await (supabase as any).from('suscripciones').select('estado, periodo_fin, cancela_al_final, plan, ciclo, prueba_rechazada_at, primer_pago_at').maybeSingle();
  return data ?? null;
}
