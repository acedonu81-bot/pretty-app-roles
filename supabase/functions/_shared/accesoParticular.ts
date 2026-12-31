// Enlace de acceso para particulares sin contraseña (31 oct 2026).
// Los enlaces mágicos de Supabase son de un solo uso, caducan y cada uno nuevo
// anula el anterior (Cristina y Patricia nunca entraron: tenían 3 correos con
// enlace y ninguno servía). Aquí el correo lleva un enlace FIRMADO y duradero a
// xpeak.es/acceso; el enlace mágico real se genera al pulsar el botón (POST),
// así que ni caduca antes de tiempo ni lo gastan los antivirus del correo.
// 30 días (31 dic 2026, decisión de Daniel; eran 7): se pide con meses de antelación y se vuelve al mismo mensaje.
const CADUCA_MS = 30 * 24 * 3600_000;
const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string) => Uint8Array.from(
  atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
// Clave derivada de la de servicio con un propósito propio: una firma de estos
// enlaces no vale para los otros enlaces firmados (confirmar solicitud, baja) y
// al revés. Sin clave de servicio no se firma nada.
const clave = async () => {
  const base = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode('xpeak-acceso-particular-v1'));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
};

// c: por dónde se manda. 'e' solo a su correo; 'w' por WhatsApp, a un teléfono que puso quien
// rellenó el formulario (28 dic 2026). Sin c: firmado antes de distinguirlos, cuenta como 'w'.
// f: huella del teléfono al que se manda, solo en los de WhatsApp.
export interface DatosAcceso { u: string; d: string; iat: number; c?: 'e' | 'w'; f?: string }

/** Huella con clave del teléfono: el enlace no lleva el número a la vista. */
export async function huellaTelefono(telefono: string): Promise<string> {
  return b64url(new Uint8Array(await crypto.subtle.sign('HMAC', await clave(), enc.encode(`telefono:${telefono}`)))).slice(0, 22);
}

// Solo rutas del panel, sin escapar de xpeak.es.
const DESTINO = /^\/dashboard(\?[A-Za-z0-9=&%._~!'()*-]*)?$/;
export const destinoValido = (d: string) => DESTINO.test(d);

export async function firmarAcceso(userId: string, destino: string, telefonoWhatsApp?: string): Promise<string | null> {
  if (!destinoValido(destino)) return null;
  const canal = telefonoWhatsApp ? { c: 'w' as const, f: await huellaTelefono(telefonoWhatsApp) } : { c: 'e' as const };
  const datos = enc.encode(JSON.stringify({ u: userId, d: destino, iat: Date.now(), ...canal } satisfies DatosAcceso));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await clave(), datos));
  return `https://xpeak.es/acceso?t=${b64url(datos)}.${b64url(firma)}`;
}

export async function leerAcceso(t: string): Promise<DatosAcceso | null> {
  try {
    const [a, b] = t.split('.');
    if (!a || !b) return null;
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await clave(), deB64url(b), datos))) return null;
    const d = JSON.parse(new TextDecoder().decode(datos)) as DatosAcceso;
    if (Date.now() - d.iat > CADUCA_MS || !destinoValido(d.d)) return null;
    return d;
  } catch { return null; }
}

/**
 * Si el enlace todavía puede abrir la cuenta (ver acceso_enlace en la base). normalizar: la
 * misma función con la que se eligió el teléfono al mandarlo. Lanza si no se puede comprobar.
 */
export async function accesoVale(
  // deno-lint-ignore no-explicit-any
  admin: any,
  d: { u: string; iat: number; c?: string; f?: string },
  normalizar: (t: string) => string | null,
): Promise<boolean> {
  const { data, error } = await admin.rpc('acceso_enlace', { p_user: d.u, p_firmado: new Date(d.iat).toISOString(), p_canal: d.c ?? 'w' });
  if (error) throw new Error(`acceso_enlace: ${error.message}`);
  if (data === '*') return true;
  const telefono = typeof data === 'string' ? normalizar(data) : null;
  return !!telefono && !!d.f && d.f === await huellaTelefono(telefono);
}

/**
 * Enlace del botón de WhatsApp. Si el dueño del correo ya ha entrado (con Google, por
 * ejemplo), el firmado no abriría la cuenta y vería «Este enlace ya no sirve»: se manda el
 * normal, que va directo si hay sesión y si no pide entrar (30 dic 2026, caso Eno).
 */
export async function enlaceWhatsApp(
  // deno-lint-ignore no-explicit-any
  admin: any,
  userId: string,
  destino: string,
  telefono: string,
  normalizar: (t: string) => string | null,
): Promise<string | null> {
  const firmado = await firmarAcceso(userId, destino, telefono);
  if (!firmado) return null;
  const normal = `https://xpeak.es${destino}`;
  try {
    const d = await leerAcceso(new URL(firmado).searchParams.get('t') ?? '');
    return d && await accesoVale(admin, d, normalizar) ? firmado : normal;
  } catch (err) {
    console.warn('[acceso] no se pudo comprobar el enlace:', err);
    return normal;
  }
}

// Botones "Me interesa" / "No, gracias" del correo al particular (18 nov 2026,
// ficha XDS 78,7: los profesionales contestan y ningún particular respondía, 2
// de 3 no llegaban a entrar). La firma lleva quién responde (u) y a qué
// profesional (p); la respuesta se elige en xpeak.es/responder con un POST, así
// que un antivirus que abra el enlace no contesta por el cliente. Clave propia:
// una firma de acceso no vale como respuesta ni al revés.
// 7 días: no debe dar más tiempo de entrada que el enlace de acceso (30).
const CADUCA_RESPUESTA_MS = 7 * 24 * 3600_000;
const claveRespuesta = async () => {
  const base = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode('xpeak-respuesta-particular-v1'));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export interface DatosRespuesta { u: string; p: string; iat: number }

export async function firmarRespuesta(userId: string, profesionalId: string): Promise<string | null> {
  if (!UUID.test(userId) || !UUID.test(profesionalId)) return null;
  const datos = enc.encode(JSON.stringify({ u: userId, p: profesionalId, iat: Date.now() } satisfies DatosRespuesta));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await claveRespuesta(), datos));
  return `${b64url(datos)}.${b64url(firma)}`;
}

export async function leerRespuesta(t: string): Promise<DatosRespuesta | null> {
  try {
    const [a, b] = t.split('.');
    if (!a || !b) return null;
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await claveRespuesta(), deB64url(b), datos))) return null;
    const d = JSON.parse(new TextDecoder().decode(datos)) as DatosRespuesta;
    if (Date.now() - d.iat > CADUCA_RESPUESTA_MS || !UUID.test(d.u) || !UUID.test(d.p)) return null;
    return d;
  } catch { return null; }
}

// Enlace "Valorar a X" del correo del día después (18 dic 2026). Mismo molde que la
// respuesta: la firma lleva quién valora (u) y a qué profesional (p); la valoración se
// manda desde xpeak.es/valorar con un POST, así que un antivirus que abra el enlace no
// valora por el cliente. Clave propia. 30 días: la gente valora cuando puede, no al instante.
const CADUCA_VALORACION_MS = 30 * 24 * 3600_000;
const claveValoracion = async () => {
  const base = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode('xpeak-valoracion-particular-v1'));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
};

export interface DatosValoracion { u: string; p: string; iat: number }

export async function firmarValoracion(userId: string, profesionalId: string): Promise<string | null> {
  if (!UUID.test(userId) || !UUID.test(profesionalId)) return null;
  const datos = enc.encode(JSON.stringify({ u: userId, p: profesionalId, iat: Date.now() } satisfies DatosValoracion));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await claveValoracion(), datos));
  return `https://xpeak.es/valorar?t=${b64url(datos)}.${b64url(firma)}`;
}

export async function leerValoracion(t: string): Promise<DatosValoracion | null> {
  try {
    const [a, b] = t.split('.');
    if (!a || !b) return null;
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await claveValoracion(), deB64url(b), datos))) return null;
    const d = JSON.parse(new TextDecoder().decode(datos)) as DatosValoracion;
    if (Date.now() - d.iat > CADUCA_VALORACION_MS || !UUID.test(d.u) || !UUID.test(d.p)) return null;
    return d;
  } catch { return null; }
}
