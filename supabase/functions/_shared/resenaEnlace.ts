// Enlace «Pide tu reseña» (1 ene 2027): xpeak.es/valorar?p=<user_id del profesional>. Lo abre
// cualquiera, así que la reseña no pasa a moderación hasta que quien la escribe confirma su
// correo con un enlace firmado. La usan la función resena-enlace y Vitest.
import { normalizarEmail } from './trayectoria.ts';
import { validarValoracion, type ValoracionValida } from './valoracionParticular.ts';

// Art. 20.4 de la Ley de Consumidores: la reseña habla de algo usado en los últimos 30 días naturales.
export const DIAS_MAX = 30;
export const TIPOS_EVENTO = ['Cumpleaños', 'Boda', 'Comunión', 'Fiesta privada', 'Evento de empresa', 'Inauguración', 'Festival', 'Sala o local'];
const CADUCA_MS = 7 * 24 * 3600_000;
// Solo lo que un servidor de correo acepta (sin puntos seguidos ni al borde, 64 caracteres antes de la arroba): si pasara algo que
// luego no se puede enviar, ese error distinto delataría cuál es el correo del profesional.
const CORREO = /^(?=[^@]{1,64}@)[a-z0-9_+-]+(\.[a-z0-9_+-]+)*@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const esUuid = (x: unknown): x is string => typeof x === 'string' && UUID.test(x);

const dias = (desde: string, hasta: string) => Math.round((Date.parse(`${hasta}T12:00:00Z`) - Date.parse(`${desde}T12:00:00Z`)) / 86400_000);

export type ResenaValida = ValoracionValida & { nombre: string; email: string; email_normalizado: string; event_date: string; event_type: string | null };

/** hoy: AAAA-MM-DD en Madrid. */
export function validarResena(b: Record<string, unknown>, hoy: string): { ok: true; valor: ResenaValida } | { ok: false; error: string } {
  const v = validarValoracion(b);
  if (!v.ok) return { ok: false, error: (v as { error: string }).error };
  // Solo el nombre de pila: es lo que se publica.
  const nombre = String(b.nombre ?? '').replace(/[\p{Cc}\p{Cf}<>]/gu, ' ').trim().split(/\s+/)[0].slice(0, 40);
  if (nombre.length < 2 || !/\p{L}/u.test(nombre) || /[@/]|\.\w/.test(nombre)) return { ok: false, error: 'Escribe tu nombre.' };
  const email = String(b.email ?? '').trim().toLowerCase();
  const email_normalizado = normalizarEmail(email);
  if (email.length > 200 || !CORREO.test(email) || !email_normalizado) return { ok: false, error: 'Revisa el correo: no está bien escrito.' };
  const event_date = String(b.event_date ?? '');
  const hace = FECHA.test(event_date) ? dias(event_date, hoy) : NaN;
  if (Number.isNaN(hace)) return { ok: false, error: 'Pon qué día fue.' };
  if (hace < 0) return { ok: false, error: 'Ese día todavía no ha llegado.' };
  if (hace > DIAS_MAX) return { ok: false, error: `Solo se puede valorar durante los ${DIAS_MAX} días siguientes al evento.` };
  const event_type = TIPOS_EVENTO.includes(String(b.event_type)) ? String(b.event_type) : null;
  return { ok: true, valor: { ...v.valor, nombre, email, email_normalizado, event_date, event_type } };
}

const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string) => Uint8Array.from(
  atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
// Clave con propósito propio, como los demás enlaces firmados: no vale una firma por otra.
const clave = async () => {
  // deno-lint-ignore no-explicit-any
  const base = (globalThis as any).Deno?.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode('xpeak-resena-enlace-v1'));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
};

export async function firmarResena(id: string): Promise<string> {
  const datos = enc.encode(JSON.stringify({ r: id, iat: Date.now() }));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await clave(), datos));
  return `https://xpeak.es/valorar?c=${b64url(datos)}.${b64url(firma)}`;
}

export async function leerResena(c: string): Promise<string | null> {
  try {
    const [a, b] = c.split('.');
    if (!a || !b) return null;
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await clave(), deB64url(b), datos))) return null;
    const d = JSON.parse(new TextDecoder().decode(datos));
    if (!esUuid(d?.r) || typeof d?.iat !== 'number' || Date.now() - d.iat > CADUCA_MS) return null;
    return d.r;
  } catch { return null; }
}
