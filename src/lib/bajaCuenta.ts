import { supabase } from '@/integrations/supabase/client';

const ESPERA_MS = 20000;

/**
 * Da de baja el acceso (auth.users) en el servidor. false = no se ha podido.
 * Con límite de espera y un reintento: el 26 dic la orden no llegó a salir del
 * iPhone y la pantalla se quedó en «Borrando…» para siempre.
 */
export async function darDeBaja(codigoApple: string): Promise<boolean> {
  for (let intento = 0; intento < 2; intento++) {
    const { error } = await supabase.functions.invoke('delete-account', {
      ...(codigoApple ? { body: { codigo_apple: codigoApple } } : {}),
      timeout: ESPERA_MS,
    });
    if (!error) return true;
    // Puede haberse borrado y perderse solo la respuesta.
    const { error: errUsuario } = await supabase.auth.getUser();
    if ((errUsuario as { code?: string } | null)?.code === 'user_not_found') return true;
  }
  return false;
}
