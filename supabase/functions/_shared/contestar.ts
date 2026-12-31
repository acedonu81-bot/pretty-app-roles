// El enlace firmado de xpeak.es/contestar (31 dic 2026): el profesional contesta a UNA solicitud
// desde el correo o el WhatsApp, sin contraseña. No abre su cuenta, sus mensajes ni otra solicitud.
// En 30 días, de 46 visitas que iban a una solicitud y acabaron en la pantalla de entrar, se perdieron 23.
import { huellaTelefono } from './accesoParticular.ts';
export * from './contestarReglas.ts';

const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string) => Uint8Array.from(
  atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Clave propia: esta firma no vale en /acceso, /mi-fiesta ni /responder, ni al revés.
const clave = async () => {
  const base = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode('xpeak-contestar-solicitud-v1'));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
};

/** u: profesional. b: solicitud. c: 'e' va a su correo, 'w' a su WhatsApp; h: huella de ese teléfono. */
export interface DatosContestar { u: string; b: string; iat: number; c: 'e' | 'w'; h?: string }

export async function firmarContestar(u: string, b: string, telefono?: string): Promise<string | null> {
  if (!UUID.test(u) || !UUID.test(b)) return null;
  const canal = telefono ? { c: 'w' as const, h: await huellaTelefono(telefono) } : { c: 'e' as const };
  const datos = enc.encode(JSON.stringify({ u, b, iat: Date.now(), ...canal } satisfies DatosContestar));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await clave(), datos));
  return `${b64url(datos)}.${b64url(firma)}`;
}

export async function leerContestar(t: string): Promise<DatosContestar | null> {
  try {
    const [a, b] = t.split('.');
    if (!a || !b) return null;
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await clave(), deB64url(b), datos))) return null;
    const d = JSON.parse(new TextDecoder().decode(datos)) as DatosContestar;
    return UUID.test(d.u) && UUID.test(d.b) && Number.isFinite(d.iat) && (d.c === 'e' || (d.c === 'w' && !!d.h)) ? d : null;
  } catch { return null; }
}

type Normalizar = (t: string) => string | null;

/** Si la cuenta ha cambiado de correo, o el WhatsApp ya no es el suyo, el enlace viejo no vale. */
// deno-lint-ignore no-explicit-any
export async function contestarVale(admin: any, d: DatosContestar, normalizar: Normalizar): Promise<boolean> {
  const { data, error } = await admin.rpc('acceso_enlace', { p_user: d.u, p_firmado: new Date(d.iat).toISOString(), p_canal: 'e' });
  if (error) throw new Error(`acceso_enlace: ${error.message}`);
  if (data !== '*') return false;
  if (d.c === 'e') return true;
  const { data: p, error: e2 } = await admin.from('alert_preferences').select('whatsapp_activo, whatsapp_phone').eq('user_id', d.u).maybeSingle();
  if (e2) throw new Error(`alert_preferences: ${e2.message}`);
  const telefono = p?.whatsapp_activo ? normalizar(p.whatsapp_phone ?? '') : null;
  return !!telefono && d.h === await huellaTelefono(telefono);
}

// deno-lint-ignore no-explicit-any
export async function contestarEncendido(admin: any): Promise<boolean> {
  const { data } = await admin.from('interruptores').select('activo').eq('clave', 'contestar_sin_entrar').maybeSingle();
  return data?.activo === true;
}

/**
 * Dirección para el aviso, o null si no toca (apagado, no es suya, no es de un particular o ya no
 * espera respuesta): entonces el aviso lleva el enlace de siempre. Nunca lanza.
 */
export async function enlaceContestar(
  // deno-lint-ignore no-explicit-any
  admin: any, u: string, booking: unknown, telefono?: string,
): Promise<string | null> {
  try {
    if (typeof booking !== 'string' || !UUID.test(booking) || !await contestarEncendido(admin)) return null;
    const { data } = await admin.from('flash_bookings').select('id').eq('id', booking).eq('professional_user_id', u)
      .eq('source', 'particular').eq('status', 'pending').maybeSingle();
    const t = data ? await firmarContestar(u, booking, telefono) : null;
    return t ? `https://xpeak.es/contestar?t=${t}` : null;
  } catch (err) {
    console.warn('[contestar] sin enlace:', err);
    return null;
  }
}
