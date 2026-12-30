import { createClient } from '@supabase/supabase-js';

/**
 * Enlace del correo de "restablecer contraseña" (30 dic 2026).
 *
 * Con el cliente PKCE no funcionaba nunca: auth-js guarda la marca
 * "PASSWORD_RECOVERY" pero al volver compara con "recovery", así que avisaba de un
 * inicio de sesión normal y /auth mandaba al panel sin pedir la contraseña nueva.
 * Y si el canje fallaba, el enlace estaba gastado o se abría en otro navegador que el
 * que lo pidió, salía el login sin explicar nada.
 *
 * Ahora el correo se pide SIN PKCE (pedirRecuperacion): el enlace trae la sesión en
 * el fragmento y vale en cualquier navegador. La vuelta se lee y se borra de la URL
 * antes de crear el cliente, como en sesionEnFragmento.ts.
 */
export type Recuperacion =
  | { tipo: 'sesion'; access_token: string; refresh_token: string }
  | { tipo: 'codigo'; code: string }
  | { tipo: 'gastado' };

export function leerRecuperacion(
  url: { pathname: string; search: string; hash: string },
  verificador: string | null,
): Recuperacion | null {
  if (url.pathname !== '/auth') return null;
  const q = new URLSearchParams(url.search);
  // La confirmación del alta tiene su propio recorrido en Auth.tsx.
  if (q.get('confirmado') === '1') return null;
  // Y «entrar sin contraseña» también: abierto en otro navegador, se pide otro ahí mismo.
  if (q.get('acceso') === '1') return null;
  const h = new URLSearchParams(url.hash.replace(/^#/, ''));

  const access_token = h.get('access_token');
  const refresh_token = h.get('refresh_token');
  if (h.get('type') === 'recovery' && access_token && refresh_token) {
    return { tipo: 'sesion', access_token, refresh_token };
  }
  if ((h.get('error_code') ?? q.get('error_code')) === 'otp_expired') return { tipo: 'gastado' };

  // Enlaces pedidos con la versión anterior de la web o desde una app sin actualizar.
  const code = q.get('code');
  if (code && !verificador) return { tipo: 'gastado' };
  if (code && verificador?.includes('/PASSWORD_RECOVERY')) return { tipo: 'codigo', code };
  return null;
}

function tomarDeLaUrl(): Recuperacion | null {
  if (typeof window === 'undefined') return null;
  let verificador: string | null = null;
  try {
    const clave = Object.keys(localStorage).find(k => /^sb-.*-auth-token-code-verifier$/.test(k));
    verificador = clave ? localStorage.getItem(clave) : null;
  } catch { /* sin almacenamiento */ }
  const r = leerRecuperacion(window.location, verificador);
  if (r) {
    const q = new URLSearchParams(window.location.search);
    ['code', 'error', 'error_code', 'error_description'].forEach(k => q.delete(k));
    const s = q.toString();
    window.history.replaceState(window.history.state, '', window.location.pathname + (s ? `?${s}` : ''));
  }
  return r;
}

let pendiente = tomarDeLaUrl();
export const recuperacionPendiente = () => pendiente;
export const cerrarRecuperacion = () => { pendiente = null; };

/** Pide el correo con un cliente aparte, sin PKCE y sin tocar la sesión guardada. */
export function pedirRecuperacion(email: string, redirectTo: string, captchaToken: string) {
  const sinPkce = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      flowType: 'implicit', storageKey: 'xpeak-recuperacion',
      persistSession: false, autoRefreshToken: false, detectSessionInUrl: false,
    },
  });
  return sinPkce.auth.resetPasswordForEmail(email, { redirectTo, captchaToken });
}
