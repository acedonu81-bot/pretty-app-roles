import { registerPlugin } from '@capacitor/core';
import { supabase } from '@/integrations/supabase/client';

// Plugin propio: el código nativo está en ios/App/App/AppDelegate.swift.
interface AppleLogin { entrar(o: { nonce: string }): Promise<{ token: string; nombre?: string }> }
const AppleLogin = registerPlugin<AppleLogin>('AppleLogin');

const hex = (b: Uint8Array) => [...b].map(x => x.toString(16).padStart(2, '0')).join('');

/** Entrar con Apple (Apple lo exige si se ofrece Google, norma 4.8). false = la persona canceló. */
export async function entrarConApple(): Promise<boolean> {
  const nonce = hex(crypto.getRandomValues(new Uint8Array(32)));
  // Apple recibe el resumen y Supabase el original: así el token no sirve en otra sesión.
  const resumen = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))));
  let r: { token: string; nombre?: string };
  try {
    r = await AppleLogin.entrar({ nonce: resumen });
  } catch (e) {
    if ((e as { code?: string }).code === 'CANCELADO') return false;
    throw e;
  }
  const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: r.token, nonce });
  if (error) throw error;
  // Apple solo da el nombre la primera vez; si no se guarda ahora, se pierde.
  if (r.nombre) await supabase.auth.updateUser({ data: { full_name: r.nombre } }).catch(() => undefined);
  return true;
}
