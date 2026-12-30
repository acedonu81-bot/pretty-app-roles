// Recorrido del servidor SIN cobro (arranque normal y recién abierto). Con cobro: probar-servidor.mjs.
import fs from 'node:fs';
import crypto from 'node:crypto';
import pg from 'pg';
const K = JSON.parse(fs.readFileSync(new URL('datos/claves.json', import.meta.url)));
const sql = new pg.Client(K.URL_BD); await sql.connect();
let mal = 0, n = 0, ip = 0;
const ok = (que, v, x) => { n++; if (!v) { mal++; console.log('MAL', que, JSON.stringify(x) ?? ''); } };
const f = async (fn, b, origen = `10.1.${++ip >> 8}.${ip & 255}`, h = {}) => {
  const r = await fetch(`${K.api}/functions/v1/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173', 'x-prueba-ip': origen, ...h }, body: JSON.stringify(b) });
  return { s: r.status, ...(await r.json().catch(() => ({}))) };
};
const uno = async (q, p) => (await sql.query(q, p)).rows[0];
const correos = () => fs.readdirSync(new URL('correos/', import.meta.url));
const datos = { tipo: 'Cumpleaños', nombre: 'Lucía', edad: '40', fecha: new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10), hora: '20:30', lugar: 'Finca, Madrid', mensaje: '', acompanantes: true };
const pedido = (x = {}) => ({ accion: 'crear', intento: crypto.randomUUID(), plantilla: 'globos', correo: `g${ip}@ejemplo.invalid`, extras: [], datos, ...x });
const C = 'invitacion-compra';

const r = await fetch(`${K.api}/rest/v1/rpc/evento_activar_gratis`, { method: 'POST', headers: { apikey: K.ANON, Authorization: `Bearer ${K.ANON}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_invitacion: crypto.randomUUID(), p_conceptos: ['invitacion'] }) });
ok('nadie activa desde fuera', [401, 403].includes(r.status), r.status);
const p = pedido();
const [a, b] = await Promise.all([f(C, p), f(C, p)]);
ok('se crea al momento, sin Stripe', a.llave && b.llave && !a.url && !b.url, [a, b]);
ok('doble toque: una sola', (await uno('select count(*)::int c from invitaciones')).c === 1 && (await uno("select count(*)::int c from compras_evento where centimos = 0 and estado = 'pagada' and stripe_sesion is null")).c === 1);
ok('un solo correo, sin importe', correos().length === 1 && JSON.parse(fs.readFileSync(new URL('correos/' + correos()[0], import.meta.url))).data.importe === '' && !fs.readFileSync(new URL('correos/' + correos()[0], import.meta.url), 'utf8').includes('Lucía'), correos());
const P = await f('invitacion-panel', { accion: 'ver', llave: a.llave });
ok('el panel abre', P.estado === 'activa' && P.codigo?.length === 22, P);
ok('desactivar y volver a activar', (await f('invitacion-panel', { accion: 'estado', llave: a.llave, activa: false })).estado === 'desactivada' && (await f('invitacion-panel', { accion: 'estado', llave: a.llave, activa: true })).estado === 'activa');
await f(C, { ...p, datos: { ...datos, nombre: 'Otro' } });
ok('repetir el alta no cambia la fiesta', (await uno("select datos->>'nombre' n from invitaciones")).n === 'Lucía');
await sql.query("update invitaciones set activada_en = now() - interval '2 hours'");
const v = await f(C, p); ok('a las 2 h, solo por correo', v.estado === 'correo' && !v.llave, v);
for (const [q, x] of [['correo malo', { correo: 'a@b' }], ['extra no disponible', { extras: ['album'] }], ['fecha pasada', { datos: { ...datos, fecha: '2020-01-01' } }]]) ok(`rechaza ${q}`, (await f(C, pedido(x))).s === 400);
await fetch(`${K.api}/_correo-roto`, { method: 'POST', body: 'si' });
const c0 = correos().length, z = await f(C, pedido({ correo: 'roto@ejemplo.invalid' }));
await fetch(`${K.api}/_correo-roto`, { method: 'POST', body: 'no' });
ok('sin correo entra igual', !!z.llave, z);
await f('invitacion-limpieza', {}, undefined, { 'x-internal-secret': 'interno-local' });
ok('y la tarea diaria lo manda', correos().length === c0 + 1);
const est = []; for (let i = 0; i < 12; i++) est.push((await f(C, pedido({ correo: `mismo+${i}@ejemplo.invalid` }))).s);
ok('5 al día por correo, aunque use +1, +2', est.filter(s => s === 200).length === 5 && est.slice(5).every(s => s === 429), est);
await sql.query("insert into evento_frecuencia (clave) select 'gratis:todas' from generate_series(1, 300)");
ok('tope de todos al día', (await f(C, pedido())).s === 429);
ok('repetir una ya creada no gasta cupo', (await f(C, p)).s === 200);
await sql.query("update invitaciones set borrar_el = current_date + 10 where correo = 'roto@ejemplo.invalid'");
await f('invitacion-limpieza', {}, undefined, { 'x-internal-secret': 'interno-local' });
for (let i = 0; i < 4; i++) { await sql.query("insert into invitaciones (codigo, intento, correo, estado, plantilla, datos, fecha, borrar_el) select substr(md5($1) || md5($1), 1, 22), gen_random_uuid(), $1, 'activa', plantilla, datos, fecha, borrar_el from invitaciones limit 1", [`ana+${i}@ejemplo.invalid`]); await f('invitacion-panel', { accion: 'recuperar', correo: `ana+${i}@ejemplo.invalid` }); }
await new Promise(r => setTimeout(r, 700));
const rec = () => correos().filter(c => c.includes('recuperar')).length, pide = async o => { await sql.query("update evento_frecuencia set creada_en = creada_en - interval '11 minutes'"); await f('invitacion-panel', { accion: 'recuperar', correo: 'ana+0@ejemplo.invalid' }, o); await new Promise(r => setTimeout(r, 250)); };
const r0 = rec(); for (let i = 0; i < 9; i++) await pide('10.9.9.9');
const r1 = rec(); await pide('10.9.9.8');
ok('insistir desde un sitio se frena y no bloquea al dueño', r1 - r0 === 6 && rec() === r1 + 1, [r0, r1, rec()]);
for (let i = 0; i < 16; i++) await pide(`10.8.0.${i}`);
ok('20 al día por buzón desde muchos sitios', rec() === 20, rec());
const todos = correos().map(c => fs.readFileSync(new URL('correos/' + c, import.meta.url), 'utf8'));
ok('recuperar cuenta el buzón, no sus variantes', r0 === 2, r0);
ok('salen los tres correos y ninguno lleva lo escrito', ['lista', 'recuperar', 'borrado'].every(t => todos.some(c => c.includes(`invitacion_${t}`))) && todos.every(c => c.includes('Cumpleaños') && !c.includes('Lucía')), todos.map(c => c.slice(0, 60)));
const adm = await (await fetch(`${K.api}/rest/v1/rpc/panel_invitaciones`, { method: 'POST', headers: { apikey: K.admin, Authorization: `Bearer ${K.admin}`, 'Content-Type': 'application/json' }, body: '{"p_dias":30}' })).json();
ok('admin: gratis, no ventas', adm.gratis === 7 && adm.ventas === 0 && adm.cobrado === 0, adm);
ok('admin: una fila por invitación contada, la última primero', adm.creadas.length === adm.gratis && adm.creadas.every((c, i, l) => !i || l[i - 1].creada_en >= c.creada_en), adm.creadas);
// Tope diario desde un mismo sitio: 500 aunque se espere entre tandas; desde otro sitio se sigue pudiendo contestar.
await sql.query('delete from evento_frecuencia');
const fiesta = (await uno("select codigo from invitaciones where estado = 'activa' limit 1")).codigo;
const di = (i, origen) => f('invitacion-publica', { accion: 'responder', codigo: fiesta, navegador: `navegador-diario-${1000 + i}`, nombre: 'Ana', viene: true, acompanantes: 0, ms: 5000 }, origen);
let entran = 0; for (let i = 0; i < 510; i++) { if (i % 250 === 0) await sql.query("delete from evento_frecuencia where clave like 'responder:%'"); entran += (await di(i, '10.7.7.7')).s === 200; }
ok('500 al día desde un mismo sitio', entran === 500, entran);
ok('desde otro sitio se sigue contestando', (await di(9999, '10.7.7.8')).s === 200);
await sql.query('delete from evento_frecuencia'); // si no, el tope de prueba deja la web sin poder crear
console.log(`${n - mal} de ${n} bien`);
await sql.end(); process.exit(mal ? 1 : 0);
