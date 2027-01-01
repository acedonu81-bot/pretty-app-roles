// El cliente tiene precios y no contesta (Daniel, 1 ene 2027). A las 72 h del último precio, un
// segundo recordatorio (por WhatsApp si lo dejó). A los 7 días la solicitud se cierra y los
// profesionales que dijeron que sí lo saben, para no guardar la fecha. Si la fiesta es antes, se
// adelanta. Cerrar no cambia el estado: si el cliente vuelve, aún puede elegir.
import { avisado, msEvento } from './comparativa.ts';
import { enviarWhatsApp } from './whatsapp.ts';

const HORA = 3_600_000;
const DIA = 24 * HORA;
export const PLAZO_CIERRE_MS = 7 * DIA;
const SEGUNDO_MS = 72 * HORA;

export interface FilaCierre {
  id: string; status: string; comparativa_at: string | null; comparativa_recordatorio_at: string | null;
  aviso_premium_at: string | null; recordatorio2_at: string | null; cerrada_at: string | null;
}

/** 9 a 22 h en Madrid: ni al cliente ni al profesional se le despierta con esto. */
export function horaDeAvisar(ahora: number): boolean {
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', hourCycle: 'h23' }).format(ahora));
  return h >= 9 && h < 22;
}

/**
 * Cuándo se cierra: 7 días después del último precio, o la víspera de la fiesta si es antes.
 * Siempre con un día para contestar. null si la fiesta llega antes: no hay nada que cerrar.
 */
export function cuandoCierra(ultimo: number, fecha: string | null): number | null {
  const fin = msEvento(fecha);
  if (fin === null) return ultimo + PLAZO_CIERRE_MS;
  const cierre = Math.min(ultimo + PLAZO_CIERRE_MS, Math.max(fin - 2 * DIA + 12 * HORA, ultimo + DIA));
  return cierre > fin - DIA ? null : cierre;
}

export type PasoCierre = { tipo: 'recordar'; ids: string[]; cierra: number } | { tipo: 'cerrar'; ids: string[] } | { tipo: 'nada' };

export function decidirCierre(filas: FilaCierre[], o: { ahora: number; contesto: boolean; fecha: string | null }): PasoCierre {
  const abiertas = filas.filter(f => f.status === 'disponible' && !f.cerrada_at);
  const ultimo = avisado(abiertas);
  if (o.contesto || ultimo === null || !horaDeAvisar(o.ahora)) return { tipo: 'nada' };
  const cierra = cuandoCierra(ultimo, o.fecha);
  if (cierra === null) return { tipo: 'nada' };
  const ids = abiertas.map(f => f.id);
  if (o.ahora >= cierra) return { tipo: 'cerrar', ids };
  const primero = Math.max(...abiertas.map(f => Date.parse(f.comparativa_recordatorio_at ?? '')).filter(Number.isFinite));
  if (!Number.isFinite(primero) || abiertas.some(f => f.recordatorio2_at)) return { tipo: 'nada' };
  // Con la fiesta cerca, un día después del primer recordatorio. Con menos de 3 h para el cierre, no da tiempo.
  const toca = Math.max(Math.min(ultimo + SEGUNDO_MS, cierra - DIA), primero + DIA);
  return o.ahora >= toca && cierra - o.ahora > 3 * HORA ? { tipo: 'recordar', ids, cierra } : { tipo: 'nada' };
}

export const diaCierre = (ms: number, conSemana = true) =>
  new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'long', ...(conSemana ? { weekday: 'long' } : {}) }).format(ms).replace(',', '');

/** «Jonny y 2 más esperan tu respuesta…». Cabe en los 120 caracteres de la plantilla. */
export function textoRecordatorio(nombres: string[], cierra: number): string {
  const n = nombres.length;
  const primero = nombres[0].slice(0, 24).trim();
  const quien = n === 1 ? `${primero} espera` : `${primero} y ${n - 1} más esperan`;
  return `${quien} tu respuesta. Si no contestas antes del ${diaCierre(cierra, false)}, cerramos la solicitud`;
}

/** Desde cuándo se crean las solicitudes que entran en esto. null si está apagado. */
// deno-lint-ignore no-explicit-any
export async function cierreDesde(admin: any): Promise<number | null> {
  const { data } = await admin.from('interruptores').select('activo, cambiado_at').eq('clave', 'cierre_sin_respuesta').maybeSingle();
  const ms = data?.activo === true ? Date.parse(data.cambiado_at) : NaN;
  return Number.isFinite(ms) ? ms : null;
}

export interface FilaAviso extends FilaCierre {
  created_by: string; event_date: string | null; requester_name: string | null;
  professional_user_id: string | null; professional_name: string | null;
}

/** porCorreo: el recordatorio en correo, con las tarjetas de los profesionales, cuando no tiene WhatsApp. */
export async function vigilarCierre(
  // deno-lint-ignore no-explicit-any
  admin: any, url: string, key: string, filas: FilaAviso[], contesto: boolean,
  porCorreo: (disponibles: string[], cierra: string) => Promise<boolean>, ahora = Date.now(),
): Promise<string | null> {
  const d = decidirCierre(filas, { ahora, contesto, fecha: filas[0].event_date });
  if (d.tipo === 'nada') return null;
  const columna = d.tipo === 'cerrar' ? 'cerrada_at' : 'recordatorio2_at';
  // Se marca antes de avisar: si el cron se solapa, el segundo no encuentra nada.
  const { data: marcadas, error } = await admin.from('flash_bookings').update({ [columna]: new Date(ahora).toISOString() })
    .in('id', d.ids).eq('status', 'disponible').is(columna, null).is('quiero_at', null).select('id');
  if (error) { console.error('[cierre] marcar', error); return 'error'; }
  const ids = ((marcadas ?? []) as { id: string }[]).map(m => m.id);
  if (!ids.length) return 'ya marcada';
  const suyas = filas.filter(f => ids.includes(f.id));

  if (d.tipo === 'recordar') {
    const u = filas[0].created_by;
    const { data: perfiles } = await admin.from('profiles').select('user_id, display_name').in('user_id', suyas.map(f => f.professional_user_id)).order('is_primary', { ascending: true });
    const nombre = new Map(((perfiles ?? []) as { user_id: string; display_name: string | null }[]).map(p => [p.user_id, p.display_name?.trim()]));
    const wa = await enviarWhatsApp(admin, {
      user_id: u, title: 'Esperan tu respuesta', url: '/dashboard?view=messages',
      body: textoRecordatorio(suyas.map(f => nombre.get(f.professional_user_id!) || (f.professional_name ?? '').trim() || 'Un profesional'), d.cierra),
    });
    if (wa.enviado) return 'recordatorio 2 por whatsapp';
    // Acaba de recibir otro WhatsApp: se prueba en el siguiente pase, no se cambia a correo.
    if (wa.motivo !== 'reciente' && await porCorreo(ids, diaCierre(d.cierra))) return 'recordatorio 2 por correo';
    await admin.from('flash_bookings').update({ recordatorio2_at: null }).in('id', ids);
    return wa.motivo === 'reciente' ? 'recordatorio 2 en espera' : 'error envío';
  }

  // Los que no habían contestado: se les retira, como en un relevo, y sin molestarles.
  const sinContestar = filas.filter(f => f.status === 'pending').map(f => f.id);
  if (sinContestar.length) {
    const ya = new Date(ahora).toISOString();
    await admin.from('flash_bookings').update({ status: 'cancelled', relevada_at: ya, cerrada_at: ya }).in('id', sinContestar).eq('status', 'pending');
  }
  await Promise.all(suyas.map(f => avisarCerrada(admin, url, key, f).catch(e => console.error('[cierre] aviso', f.id, e))));
  return `cerrada sin respuesta (${suyas.length})`;
}

// deno-lint-ignore no-explicit-any
async function avisarCerrada(admin: any, url: string, key: string, f: FilaAviso): Promise<void> {
  const cliente = (f.requester_name ?? '').trim().slice(0, 60) || 'El cliente';
  const title = `${cliente} no ha contestado: solicitud cerrada`;
  const body = 'Ya no hace falta que guardes la fecha. Si más adelante te elige, te avisamos y decides tú.';
  const link = '/dashboard?view=flashbooking&tab=solicitudes';
  await admin.from('notifications').insert({ user_id: f.professional_user_id, type: 'solicitud_cerrada', title, body, link });
  const manda = (fn: string, cuerpo: unknown) => fetch(`${url}/functions/v1/${fn}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(cuerpo),
  }).then(async r => { if (!r.ok) console.warn('[cierre]', fn, r.status, (await r.text()).slice(0, 200)); else await r.body?.cancel(); });
  await Promise.all([
    // «rem»: sin WhatsApp, no es algo que tenga que contestar.
    manda('send-push', { user_id: f.professional_user_id, title, body, url: link, tag: `cierre-rem-${f.id}` }),
    manda('send-email', { type: 'solicitud_cerrada', data: { user_id: f.professional_user_id, name: f.professional_name, cliente, fecha: f.event_date } }),
  ]);
}
