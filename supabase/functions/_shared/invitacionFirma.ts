// Llave del panel de una invitación (26 dic 2026). Mismo molde que accesoParticular.ts:
// firma HMAC con clave derivada propia, así que una firma de aquí no vale en los otros
// enlaces ni al revés. No caduca por tiempo: deja de valer cuando cambia
// `version_acceso` o cuando la invitación se borra.
const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string) => Uint8Array.from(
  atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function clave(proposito: string) {
  const base = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode(proposito));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export interface LlavePanel { i: string; v: number }

export async function firmarPanel(invitacionId: string, version: number): Promise<string> {
  if (!UUID.test(invitacionId)) throw new Error('Invitación no válida');
  const datos = enc.encode(JSON.stringify({ i: invitacionId, v: version } satisfies LlavePanel));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await clave('xpeak-invitacion-panel-v1'), datos));
  return `${b64url(datos)}.${b64url(firma)}`;
}

export async function leerPanel(t: unknown): Promise<LlavePanel | null> {
  try {
    const [a, b, c] = String(t ?? '').split('.');
    if (!a || !b || c !== undefined) return null;
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await clave('xpeak-invitacion-panel-v1'), deB64url(b), datos))) return null;
    const d = JSON.parse(new TextDecoder().decode(datos)) as LlavePanel;
    return UUID.test(d.i) && Number.isInteger(d.v) ? d : null;
  } catch { return null; }
}

/** Resumen cifrado: ni la IP ni el identificador del navegador se guardan tal cual. */
export async function resumir(texto: string): Promise<string> {
  return b64url(new Uint8Array(await crypto.subtle.sign('HMAC', await clave('xpeak-invitacion-resumen-v1'), enc.encode(texto))));
}

/** Código del enlace del invitado: 128 bits, 22 caracteres. */
export const nuevoCodigo = () => b64url(crypto.getRandomValues(new Uint8Array(16)));
