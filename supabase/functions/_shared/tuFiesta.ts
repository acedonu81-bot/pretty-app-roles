// «Tu fiesta» (30 dic 2026): reglas de la página donde el cliente elige a su profesional desde el
// WhatsApp o el correo. Aquí el enlace firmado; las reglas están en tuFiestaReglas.ts y los cambios
// los hace la base (tu_fiesta_*).
import { accesoVale, huellaTelefono, type DatosAcceso } from './accesoParticular.ts';
import { caducaFiesta, fechaValida } from './tuFiestaReglas.ts';
export * from './tuFiestaReglas.ts';

const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string) => Uint8Array.from(
  atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Clave propia: una firma de esta página no abre la cuenta ni responde por el cliente en otra.
const clave = async () => {
  const base = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode('xpeak-tu-fiesta-v1'));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
};

/**
 * u: cliente. f: fecha de la fiesta. El enlace vale para esa fiesta, no para la cuenta.
 * c: por dónde se manda, 'e' su correo o 'w' un teléfono; h: huella de ese teléfono. Igual que en
 * accesoParticular: el teléfono lo pone quien rellena el formulario y puede no ser de la dueña.
 */
export interface DatosFiesta { u: string; f: string; iat: number; c: 'e' | 'w'; h?: string }

export async function firmarFiesta(u: string, f: string, telefono?: string): Promise<string | null> {
  if (!UUID.test(u) || !fechaValida(f)) return null;
  const canal = telefono ? { c: 'w' as const, h: await huellaTelefono(telefono) } : { c: 'e' as const };
  const datos = enc.encode(JSON.stringify({ u, f, iat: Date.now(), ...canal } satisfies DatosFiesta));
  const firma = new Uint8Array(await crypto.subtle.sign('HMAC', await clave(), datos));
  return `${b64url(datos)}.${b64url(firma)}`;
}

export type LecturaFiesta = { ok: true; d: DatosFiesta } | { ok: false; motivo: 'invalido' | 'caducado' };
export async function leerFiesta(t: string, ahora = Date.now()): Promise<LecturaFiesta> {
  try {
    const [a, b] = t.split('.');
    if (!a || !b) return { ok: false, motivo: 'invalido' };
    const datos = deB64url(a);
    if (!(await crypto.subtle.verify('HMAC', await clave(), deB64url(b), datos))) return { ok: false, motivo: 'invalido' };
    const d = JSON.parse(new TextDecoder().decode(datos)) as DatosFiesta;
    if (!UUID.test(d.u) || !fechaValida(d.f) || (d.c !== 'e' && d.c !== 'w')) return { ok: false, motivo: 'invalido' };
    return ahora > caducaFiesta(d.f) ? { ok: false, motivo: 'caducado' } : { ok: true, d };
  } catch { return { ok: false, motivo: 'invalido' }; }
}

type Normalizar = (t: string) => string | null;
/** Si este enlace todavía puede abrir la página (cambió el correo, o el teléfono ya no es el suyo). */
// deno-lint-ignore no-explicit-any
export const fiestaVale = (admin: any, d: DatosFiesta, normalizar: Normalizar): Promise<boolean> =>
  accesoVale(admin, { u: d.u, iat: d.iat, c: d.c, f: d.h }, normalizar);

// --- El enlace para los avisos ----------------------------------------------

/**
 * Dirección de la página para un cliente, o null si no toca (interruptor apagado, sin propuestas o
 * más de una fiesta abierta y no se sabe cuál): entonces el aviso lleva el enlace de siempre.
 * tel: teléfono al que va, si va por WhatsApp; el enlace queda atado a él. Sin tel es para su correo.
 * con: profesional que escribe. Sin él se mira quién ha sido el último en escribirle.
 */
export async function enlaceFiesta(
  // deno-lint-ignore no-explicit-any
  admin: any, u: string, o: { con?: string | null; fecha?: string | null; tel?: { numero: string; normalizar: Normalizar } } = {},
): Promise<string | null> {
  try {
    const { data: sw } = await admin.from('interruptores').select('activo').eq('clave', 'tu_fiesta').maybeSingle();
    if (sw?.activo !== true) return null;
    const { data } = await admin.from('flash_bookings').select('event_date, professional_user_id')
      .eq('created_by', u).eq('source', 'particular').in('status', ['disponible', 'confirmed'])
      .not('professional_user_id', 'is', null);
    let filas = ((data ?? []) as { event_date: string | null; professional_user_id: string }[])
      .filter(f => fechaValida(f.event_date) && caducaFiesta(f.event_date!) > Date.now());
    if (o.fecha) filas = filas.filter(f => f.event_date === o.fecha);
    else {
      const con = o.con ?? await quienEscribe(admin, u);
      if (con) filas = filas.filter(f => f.professional_user_id === con);
    }
    const fechas = [...new Set(filas.map(f => f.event_date!))];
    if (fechas.length !== 1) return null;
    const t = await firmarFiesta(u, fechas[0], o.tel?.numero);
    if (t && o.tel) {
      const l = await leerFiesta(t);
      if (!l.ok || !await fiestaVale(admin, l.d, o.tel.normalizar)) return null;
    }
    return t && `https://xpeak.es/mi-fiesta?t=${t}`;
  } catch (e) {
    console.warn('[tuFiesta] sin enlace:', e);
    return null;
  }
}

const ENCENDIDA = Date.parse('2026-12-30T15:50:43Z');
/**
 * «Tu fiesta» para un botón de WhatsApp mandado antes de que existiera: llevaba a los chats
 * (31 dic 2026, Bianca pulsó el del día anterior). Los de después ya eligen al mandarse, y los
 * de correo van al chat a propósito. Caducan a los 30 días: se puede quitar desde el 30 ene 2027.
 */
// deno-lint-ignore no-explicit-any
export async function fiestaDeEnlaceViejo(admin: any, d: DatosAcceso, normalizar: Normalizar): Promise<string | null> {
  if (d.c !== 'w' || !d.f || d.iat >= ENCENDIDA || !/view=messages/.test(d.d)) return null;
  try {
    const { data } = await admin.from('alert_preferences').select('whatsapp_phone').eq('user_id', d.u).maybeSingle();
    const numero = data?.whatsapp_phone ? normalizar(data.whatsapp_phone) : null;
    if (!numero || await huellaTelefono(numero) !== d.f) return null;
    return await enlaceFiesta(admin, d.u, { con: /[?&]con=([0-9a-f-]{36})/.exec(d.d)?.[1], tel: { numero, normalizar } });
  } catch (e) {
    console.warn('[tuFiesta] enlace viejo:', e);
    return null;
  }
}

// deno-lint-ignore no-explicit-any
async function quienEscribe(admin: any, u: string): Promise<string | null> {
  const { data: convs } = await admin.from('conversations').select('id').or(`participant_a.eq.${u},participant_b.eq.${u}`);
  const ids = ((convs ?? []) as { id: string }[]).map(c => c.id);
  if (!ids.length) return null;
  const { data } = await admin.from('messages').select('sender_id').in('conversation_id', ids).neq('sender_id', u)
    .is('deleted_at', null).gte('created_at', new Date(Date.now() - 15 * 60_000).toISOString())
    .order('created_at', { ascending: false }).limit(1).maybeSingle();
  return data?.sender_id ?? null;
}
