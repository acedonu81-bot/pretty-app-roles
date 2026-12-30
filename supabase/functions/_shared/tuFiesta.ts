// «Tu fiesta» (30 dic 2026): reglas de la página donde el cliente elige a su profesional desde el
// WhatsApp o el correo. Lógica pura para poder probarla; los cambios los hace la base (tu_fiesta_*).

const enc = new TextEncoder();
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64url = (s: string) => Uint8Array.from(
  atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const HORA = 3_600_000;
const DIA = 24 * HORA;

// Clave propia: una firma de esta página no abre la cuenta ni responde por el cliente en otra.
const clave = async () => {
  const base = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base) throw new Error('Sin clave para firmar');
  const raiz = await crypto.subtle.importKey('raw', enc.encode(base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const derivada = await crypto.subtle.sign('HMAC', raiz, enc.encode('xpeak-tu-fiesta-v1'));
  return crypto.subtle.importKey('raw', derivada, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
};

/** 2027-01-16 y que exista ese día. */
export function fechaValida(f: string | null | undefined): f is string {
  if (!f || !/^\d{4}-\d{2}-\d{2}$/.test(f)) return false;
  const d = new Date(`${f}T12:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === f;
}

/** Hasta el final del segundo día después de la fiesta. */
export const caducaFiesta = (fecha: string) => Date.parse(`${fecha}T23:59:59Z`) + 2 * DIA;

/** u: cliente. f: fecha de la fiesta. El enlace vale para esa fiesta, no para la cuenta. */
export interface DatosFiesta { u: string; f: string; iat: number }

export async function firmarFiesta(u: string, f: string): Promise<string | null> {
  if (!UUID.test(u) || !fechaValida(f)) return null;
  const datos = enc.encode(JSON.stringify({ u, f, iat: Date.now() } satisfies DatosFiesta));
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
    if (!UUID.test(d.u) || !fechaValida(d.f)) return { ok: false, motivo: 'invalido' };
    return ahora > caducaFiesta(d.f) ? { ok: false, motivo: 'caducado' } : { ok: true, d };
  } catch { return { ok: false, motivo: 'invalido' }; }
}

// --- Lo que pidió -----------------------------------------------------------

/** «De 22:30 a 01:30», «23-3», «de 17 a 22» → horas. null si no se entiende. */
export function horasEntre(texto: string): number | null {
  const m = /(\d{1,2})(?:[:.h](\d{2}))?\s*(?:h|horas)?\s*(?:a|-|–|hasta)\s*(?:las\s+)?(\d{1,2})(?:[:.h](\d{2}))?/i.exec(texto);
  if (!m) return null;
  const [ini, fin] = [[m[1], m[2]], [m[3], m[4]]].map(([h, min]) => Number(h) + Number(min ?? 0) / 60);
  if (ini > 24 || fin > 24) return null;
  const horas = Math.round((((fin - ini) % 24 + 24) % 24) * 2) / 2;
  return horas > 0 && horas <= 16 ? horas : null;
}

export interface Peticion { tipo: string; servicio: string; horario: string; horas: number | null }

export function leerPeticion(desc: string | null | undefined): Peticion {
  const d = desc ?? '';
  const etiquetas = [...d.matchAll(/\[([^\]]+)\]/g)].map(x => x[1].trim());
  const sueltas = etiquetas.filter(e => !/^(personas|horario|música)\s*:/i.test(e) && !/^(particular|directa)$/i.test(e));
  const tipo = (sueltas[0] ?? /evento de tipo ([^.]+)\./.exec(d)?.[1] ?? '').trim();
  const horario = (/\[Horario:\s*([^\]]+)\]/i.exec(d)?.[1] ?? '').trim();
  return {
    tipo: /^otro$/i.test(tipo) ? '' : tipo,
    servicio: (/que busca ([^.\]]+?) para un /.exec(d)?.[1] ?? sueltas[1] ?? '').trim().toLowerCase(),
    horario, horas: horasEntre(horario),
  };
}

/** Igual que mismo_servicio en la base: elegir DJ no descarta al fotógrafo de la misma fiesta. */
export function mismoServicio(a: { desc: string | null; rol: string | null }, b: { desc: string | null; rol: string | null }): boolean {
  const [sa, sb] = [leerPeticion(a.desc).servicio, leerPeticion(b.desc).servicio];
  return sa && sb ? sa === sb : (a.rol ?? '') === (b.rol ?? '');
}

// --- El acuerdo -------------------------------------------------------------

const limpio = (v: string, n: number) => v.replace(/[[\]|;=]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n).trim();

/** Condiciones con el formato de src/lib/acuerdoChat.ts y de cerrar_acuerdo_chat. */
export function condiciones(c: { fecha: string; ciudad: string | null; precio: number; evento: string }): string | null {
  if (!fechaValida(c.fecha) || !Number.isFinite(c.precio) || c.precio < 1 || c.precio > 100_000) return null;
  const ciudad = limpio(c.ciudad ?? '', 60);
  const evento = limpio(c.evento, 60);
  const precio = String(Math.round(c.precio * 100) / 100);
  return [`f=${c.fecha.split('-').reverse().join('/')}`, `c=${/\p{L}{2}/u.test(ciudad) ? ciudad : 'España'}`, `p=${precio}`, ...(evento ? [`e=${evento}`] : [])].join(';');
}

export interface Condiciones { cruda: string; fecha: string; ciudad: string; precio: number }
function leerCond(cruda: string): Condiciones | null {
  const v = Object.fromEntries(cruda.split(';').map(p => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1).trim()]));
  const f = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v.f ?? '');
  const precio = Number((v.p ?? '').replace(',', '.'));
  if (!f || !v.c || !(precio > 0)) return null;
  return { cruda, fecha: `${f[3]}-${f[2].padStart(2, '0')}-${f[1].padStart(2, '0')}`, ciudad: v.c, precio };
}

export interface Mensaje { id: string; sender_id: string; content: string; created_at: string; deleted_at?: string | null }

/**
 * libre · elegido (el cliente ha dicho «lo quiero» y falta el profesional) · propone (el
 * profesional ha puesto condiciones) · cerrado (los dos han aceptado lo mismo).
 */
export function estadoAcuerdo(msgs: Mensaje[], cliente: string): { estado: 'libre' | 'elegido' | 'propone' | 'cerrado'; condiciones: Condiciones | null; desde: string | null } {
  let quienes: string[] = [], cond = '', desde = '', cerrado: { cond: string; desde: string } | null = null;
  for (const m of msgs) {
    const r = m.deleted_at ? null : /^\[\[acuerdo:aceptado\|ACUERDO\|(.*)\]\]$/.exec(m.content.trim());
    if (!r) continue;
    if (quienes.length && r[1] !== cond) quienes = [];
    if (!quienes.length) { cond = r[1]; desde = m.created_at; }
    if (!quienes.includes(m.sender_id)) quienes.push(m.sender_id);
    cerrado = null;
    if (quienes.length >= 2) { cerrado = { cond, desde: m.created_at }; quienes = []; }
  }
  if (cerrado) return { estado: 'cerrado', condiciones: leerCond(cerrado.cond), desde: cerrado.desde };
  if (!quienes.length) return { estado: 'libre', condiciones: null, desde: null };
  return { estado: quienes[0] === cliente ? 'elegido' : 'propone', condiciones: leerCond(cond), desde };
}

const AUTOMATICO = /^Sí, puedo\. Mi precio: /;
/** Lo último que se han escrito, sin acuerdos ni el «Sí, puedo» que pone XPEAK. */
export function ultimoMensaje(msgs: Mensaje[], cliente: string): { de: 'cliente' | 'pro'; texto: string } | null {
  const m = [...msgs].reverse().find(x => !x.deleted_at && !x.content.startsWith('[[') && !AUTOMATICO.test(x.content));
  return m ? { de: m.sender_id === cliente ? 'cliente' : 'pro', texto: m.content.trim().slice(0, 600) } : null;
}

/** Precios que propone por escrito («te lo dejo en 250 €»). Se ignoran los de extras, muy por debajo. */
export function preciosEnTexto(texto: string, actual: number): number[] {
  const vistos = [...texto.matchAll(/(?<![\d.,])(\d{1,3}(?:\.\d{3})+|\d{2,6})(?:,\d{1,2})?\s*(?:€|euros?\b)/gi)].map(m => Number(m[1].replace(/\./g, '')));
  return [...new Set(vistos)].filter(p => p !== actual && p >= actual * 0.4 && p <= actual * 3).slice(0, 3);
}

// --- Textos -----------------------------------------------------------------

export const DUDAS: Record<string, string> = {
  musica: '¿Pones la música que yo te diga?', muestra: '¿Me mandas una muestra de cómo pinchas?', alarga: '¿Y si la fiesta se alarga?',
  sitio: '¿Qué necesitas en el sitio?', trabajos: '¿Me enseñas algún trabajo tuyo?', incluye: '¿Qué incluye exactamente el precio?',
};
export const AJUSTES: Record<string, string> = {
  menos_horas: 'Son menos horas.', hay_altavoces: 'En el sitio ya hay altavoces.', sin_luces: 'No necesito luces.',
  menos_gente: 'Seremos menos gente.', tope: 'Tengo un tope de dinero.',
};
export const MOTIVOS_NINGUNO = ['precio', 'estilo', 'mas_gente'];

export function textoDuda(opciones: string[], libre: string): string | null {
  const propio = libre.replace(/^[\s[]+/, '').replace(/[ \t]+/g, ' ').trim().slice(0, 300);
  const lineas = [...new Set(opciones)].map(o => DUDAS[o]).filter(Boolean).slice(0, 3);
  const t = [...lineas, propio].filter(Boolean).join('\n').slice(0, 400).trim();
  return t || null;
}

export const euros = (n: number) => n.toLocaleString('es-ES', { useGrouping: 'always', maximumFractionDigits: 2 } as unknown as Intl.NumberFormatOptions);

export function textoAjuste(opciones: string[], tope: number | null): string | null {
  const lineas = [...new Set(opciones)].filter(o => AJUSTES[o]).map(o => (o === 'tope' && tope ? `Mi tope son ${euros(tope)} €.` : AJUSTES[o]));
  return lineas.length ? `¿Me ajustas el precio? ${lineas.join(' ')} Si te encaja, pulsa «Proponer» y mándame tu nuevo precio.` : null;
}

export interface Oferta { precio: number; total: boolean; horas: number | null; incluye: string[] | null; nota: string | null }
export function textoOferta(o: Oferta): string {
  const trae = o.incluye?.length ? `, con ${o.incluye.join(' y ')}` : '';
  const precio = !o.total ? `desde ${euros(o.precio)} €` : o.horas ? `${euros(o.precio)} € por ${euros(o.horas)} ${o.horas === 1 ? 'hora' : 'horas'}` : `${euros(o.precio)} € en total`;
  // El chat no admite más de 1.000 letras: con una nota larga no se guardaba nada.
  return `Sí, puedo. Mi precio: ${precio}${trae}.${o.nota ? ` ${o.nota}` : ''}`.slice(0, 1000);
}

// --- Plazos y estado --------------------------------------------------------

/** El elegido no ha confirmado: a las 24 h, o a las 3 h si quedan menos de 3 días. */
export function tocaAvisarSinConfirmar(quieroAt: string, fecha: string | null, ahora = Date.now()): boolean {
  if (!fechaValida(fecha)) return false;
  const fiesta = Date.parse(`${fecha}T23:59:59Z`), t = Date.parse(quieroAt);
  if (!Number.isFinite(t) || ahora > fiesta) return false;
  return ahora - t >= (fiesta - t < 3 * DIA ? 3 : 24) * HORA;
}

export const CONFIRMADOS = ['confirmed', 'accepted', 'completed', 'closed'];
export function estadoFiesta(filas: { status: string; relevada_at?: string | null }[]): 'abierta' | 'esperando' | 'cancelada' | 'sin_nadie' {
  if (filas.some(f => f.status === 'disponible' || CONFIRMADOS.includes(f.status))) return 'abierta';
  if (filas.some(f => f.status === 'pending')) return 'esperando';
  return filas.some(f => f.status === 'cancelled' && !f.relevada_at) ? 'cancelada' : 'sin_nadie';
}

/** Con alguien nuevo tras «No me convence ninguno», a los apartados ya no se les cuenta. */
export function sinApartados<T extends { status: string; descartada_at?: string | null }>(filas: T[]): T[] {
  return filas.some(f => f.descartada_at) ? filas.filter(f => !f.descartada_at) : filas;
}

// --- El enlace para los avisos ----------------------------------------------

/**
 * Dirección de la página para un cliente, o null si no toca (interruptor apagado, sin propuestas o
 * más de una fiesta abierta y no se sabe cuál): entonces el aviso lleva el enlace de siempre.
 * con: profesional que escribe. Sin él se mira quién ha sido el último en escribirle.
 */
export async function enlaceFiesta(
  // deno-lint-ignore no-explicit-any
  admin: any, u: string, o: { con?: string | null; fecha?: string | null } = {},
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
    const t = await firmarFiesta(u, fechas[0]);
    return t && `https://xpeak.es/mi-fiesta?t=${t}`;
  } catch (e) {
    console.warn('[tuFiesta] sin enlace:', e);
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
