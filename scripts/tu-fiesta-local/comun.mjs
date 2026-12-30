import pg from 'pg';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
export const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const K = JSON.parse(fs.readFileSync(path.join(AQUI, 'claves.json')));
export const sql = new pg.Pool({ connectionString: K.URL_BD, max: 12 });
export const q = async (t, p = []) => (await sql.query(t, p)).rows;
export const espera = ms => new Promise(r => setTimeout(r, ms));
export const id = () => crypto.randomUUID();
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const jwt = sub => { const c = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role: 'authenticated', sub, exp: 4102444800 })}`; return `${c}.${crypto.createHmac('sha256', K.SECRETO).update(c).digest('base64url')}`; };
/** La misma firma que _shared/tuFiesta.ts, con la clave local. */
export const firmar = (u, f, iat = Date.now(), canal = { c: 'e' }) => {
  const clave = crypto.createHmac('sha256', K.SERVICIO).update('xpeak-tu-fiesta-v1').digest();
  const datos = Buffer.from(JSON.stringify({ u, f, iat, ...canal }));
  return `${b64(datos.toString())}.${crypto.createHmac('sha256', clave).update(datos).digest('base64url')}`;
};
export const dia = n => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
export const barras = f => f.split('-').reverse().join('/');
export const fiesta = async (t, accion, extra = {}) => {
  // La página manda las horas y los extras que está enseñando.
  if (accion === 'quiero' && !('horas' in extra)) { const [f] = await q('select precio_horas::float horas, incluye from flash_bookings where id::text=$1', [extra.id]); extra = { ...f, ...extra }; }
  const r = await fetch(`${K.api}/functions/v1/mi-fiesta`, { method: 'POST', headers: { 'content-type': 'application/json', apikey: K.ANON }, body: JSON.stringify({ t, accion, ...extra }) });
  return { http: r.status, ...(await r.json()) };
};
export const funcion = async (f, body = {}) => { const r = await fetch(`${K.api}/functions/v1/${f}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-secret': 'interno-local' }, body: JSON.stringify(body) }); return r.json(); };
/** Lo que haría el navegador de un usuario con sesión. */
export const como = async (u, ruta, body, method = 'POST') => {
  const r = await fetch(`${K.api}/rest/v1/${ruta}`, { method, headers: { 'content-type': 'application/json', apikey: K.ANON, authorization: `Bearer ${jwt(u)}`, prefer: 'return=representation' }, body: JSON.stringify(body) });
  const t = await r.text(); return { http: r.status, datos: t ? JSON.parse(t) : null };
};
export const salida = (tipo, filtro = () => true) => fs.readdirSync(path.join(AQUI, 'salida')).filter(f => f.startsWith(tipo)).sort()
  .map(f => { try { return JSON.parse(fs.readFileSync(path.join(AQUI, 'salida', f))); } catch { return null; } }).filter(x => x && filtro(x));

export async function usuario({ nombre, rol = 'dj', plan = 'free', particular = false, tel = null, ...perfil }) {
  const u = id();
  await q('insert into auth.users values ($1,$2,$3)', [u, `${nombre.toLowerCase().replace(/[^a-z]/g, '')}.${u.slice(0, 6)}@prueba.invalid`, particular ? { particular: 'true', display_name: nombre } : {}]);
  const cols = { user_id: u, display_name: nombre, role: particular ? 'pending' : rol, subscription_tier: plan, is_primary: true, ...perfil };
  const k = Object.keys(cols);
  await q(`insert into profiles (${k.join(',')}) values (${k.map((_, i) => `$${i + 1}`).join(',')})`, Object.values(cols));
  await q('insert into alert_preferences (user_id, whatsapp_activo, whatsapp_phone, whatsapp_optin_at) values ($1,$2,$3,now())', [u, !!tel, tel]);
  if (tel) await q('insert into profile_private_data (user_id, phone) values ($1,$2)', [u, tel]);
  return { u, nombre, rol };
}
export const DESC = '[Personas: 30 a 80] [Horario: De 20:00 a 00:00] [Música: Comercial, House] Cliente particular que busca dj para un evento de tipo Cumpleaños.';
export async function reserva(cliente, pro, o = {}) {
  const f = { professional_name: pro.nombre, professional_role: pro.rol, requester_name: cliente.nombre, requester_contact: 'privado@prueba.invalid', event_date: dia(17), event_location: 'Madrid',
    event_description: DESC, status: 'disponible', created_by: cliente.u, professional_user_id: pro.u, source: 'particular', precio_orientativo: 300, precio_total: true, precio_horas: 4, disponible_at: new Date().toISOString(), created_at: new Date(Date.now() - 3_600_000).toISOString(), ...o };
  const k = Object.keys(f);
  return (await q(`insert into flash_bookings (${k.join(',')}) values (${k.map((_, i) => `$${i + 1}`).join(',')}) returning id`, Object.values(f)))[0].id;
}
export const chat = async (a, b) => (await q('select id from conversations where (participant_a=$1 and participant_b=$2) or (participant_a=$2 and participant_b=$1)', [a, b]))[0]?.id;
/** El profesional escribe desde su chat, con sus permisos. */
export async function escribe(pro, cliente, texto) {
  let c = await chat(pro.u, cliente.u);
  if (!c) c = (await como(pro.u, 'conversations', { participant_a: [pro.u, cliente.u].sort()[0], participant_b: [pro.u, cliente.u].sort()[1] })).datos[0].id;
  const r = await como(pro.u, 'messages', { conversation_id: c, sender_id: pro.u, content: texto });
  if (r.http >= 300) throw new Error(JSON.stringify(r));
  return r.datos[0].id;
}
/** ACEPTO del profesional: repite las condiciones del cliente y registra el cierre. */
export async function acepta(pro, cliente) {
  const c = await chat(pro.u, cliente.u);
  const [m] = await q("select content from messages where conversation_id=$1 and sender_id=$2 and deleted_at is null and content like '[[acuerdo:aceptado%' order by created_at desc limit 1", [c, cliente.u]);
  if (!m) return { sin: true };
  const nuevo = await escribe(pro, cliente, m.content);
  return como(pro.u, 'rpc/cerrar_acuerdo_chat', { p_message_id: nuevo });
}
export const acuerdos = (a, b) => q("select sender_id, content, deleted_at from messages where conversation_id=(select id from conversations where (participant_a=$1 and participant_b=$2) or (participant_a=$2 and participant_b=$1)) and content like '[[acuerdo:%' order by created_at", [a, b]);
export async function caso(nombre = 'Ana', o = {}) {
  const c = await usuario({ nombre, particular: true, ...o });
  const [a, b, x] = [await usuario({ nombre: 'Jonny', ...o.a }), await usuario({ nombre: 'Djjaf', ...o.b }), await usuario({ nombre: 'Alvany', plan: 'business', ...o.x })];
  const r = { a: await reserva(c, a), b: await reserva(c, b, { precio_orientativo: 340, disponible_at: new Date(Date.now() + 1000).toISOString() }), x: await reserva(c, x, { precio_orientativo: 320, precio_total: false, precio_horas: null, disponible_at: new Date(Date.now() + 2000).toISOString() }) };
  return { c, a, b, x, r, t: firmar(c.u, dia(17)) };
}
let bien = 0; const mal = [];
export const ok = (cond, que, detalle) => { if (cond) bien++; else { mal.push(que); console.log(`  ✗ ${que}`, detalle === undefined ? '' : JSON.stringify(detalle)?.slice(0, 500)); } };
export async function pruebas(lista) {
  const t0 = Date.now();
  await q("update interruptores set activo=true where clave='tu_fiesta'");
  for (const [n, f] of lista) { try { await f(); } catch (e) { mal.push(n); console.log(`  ✗ ${n}: ${e.stack?.slice(0, 500)}`); } }
  console.log(`${bien} bien, ${mal.length} mal · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await sql.end(); process.exit(mal.length ? 1 : 0);
}
