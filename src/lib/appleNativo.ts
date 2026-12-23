import { registerPlugin } from '@capacitor/core';
import { supabase } from '@/integrations/supabase/client';

interface RespuestaApple { token: string; nombre?: string; codigo?: string; usuario?: string }
// Plugin propio: el código nativo está en ios/App/App/AppDelegate.swift.
interface AppleLogin { entrar(o: { nonce: string }): Promise<RespuestaApple> }
const AppleLogin = registerPlugin<AppleLogin>('AppleLogin');

const hex = (b: Uint8Array) => [...b].map(x => x.toString(16).padStart(2, '0')).join('');

/** null = la persona canceló. */
async function pedirApple(nonce: string): Promise<RespuestaApple | null> {
  try {
    return await AppleLogin.entrar({ nonce });
  } catch (e) {
    if ((e as { code?: string }).code === 'CANCELADO') return null;
    throw e;
  }
}

/**
 * Antes de borrar una cuenta creada con Apple: confirma que es la misma persona
 * y devuelve el código con el que el servidor desconecta Apple.
 */
export async function codigoParaDesconectarApple(appleId: string | undefined): Promise<{ codigo: string } | 'cancelado' | 'otra-cuenta'> {
  const r = await pedirApple(hex(crypto.getRandomValues(new Uint8Array(32))));
  if (!r) return 'cancelado';
  if (appleId && r.usuario && r.usuario !== appleId) return 'otra-cuenta';
  return { codigo: r.codigo ?? '' };
}

/** Entrar con Apple (Apple lo exige si se ofrece Google, norma 4.8). false = la persona canceló. */
export async function entrarConApple(): Promise<boolean> {
  const nonce = hex(crypto.getRandomValues(new Uint8Array(32)));
  // Apple recibe el resumen y Supabase el original: así el token no sirve en otra sesión.
  const resumen = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))));
  const r = await pedirApple(resumen);
  if (!r) return false;
  const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: r.token, nonce });
  if (error) throw error;
  // Apple solo da el nombre la primera vez; si no se guarda ahora, se pierde.
  if (r.nombre) await supabase.auth.updateUser({ data: { full_name: r.nombre } }).catch(() => undefined);
  return true;
}
