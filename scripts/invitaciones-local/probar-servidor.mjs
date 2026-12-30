// Recorrido del servidor CON cobro (COBRAR=1 al arrancar). El gratuito: probar-gratis.mjs.
import fs from 'node:fs';
import crypto from 'node:crypto';
import pg from 'pg';
const K = JSON.parse(fs.readFileSync(new URL('datos/claves.json', import.meta.url)));
const sql = new pg.Client(K.URL_BD); await sql.connect();
let mal = 0, n = 0;
const ok = (que, v, extra) => { n++; if (!v) { mal++; console.log('MAL', que, extra === undefined ? '' : JSON.stringify(extra)); } };
let ip = 0;
const f = async (fn, b, { origen = `10.0.${++ip >> 8}.${ip & 255}`, h = {} } = {}) => {
  const r = await fetch(`${K.api}/functions/v1/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173', 'x-prueba-ip': origen, ...h }, body: JSON.stringify(b) });
  return { s: r.status, ...(await r.json().catch(() => ({}))) };
};
const uno = async (q, p) => (await sql.query(q, p)).rows[0];
const dia = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const datos = { tipo: 'Cumpleaños', nombre: 'Lucía', edad: '40', fecha: dia(40), hora: '20:30', lugar: 'Finca, Madrid', mensaje: 'Hola', acompanantes: true };
const pedido = (x = {}) => ({ accion: 'crear', intento: crypto.randomUUID(), plantilla: 'verbena', correo: 'lucia@ejemplo.invalid', acepta: true, extras: [], datos, ...x });
const sesion = u => u.match(/cs_test_\w+/)[0];
const pagar = async (u, q = '') => (await fetch(`${K.stripe}/pagado/${sesion(u)}?json=1${q}`)).json();
const correos = () => fs.readdirSync(new URL('correos/', import.meta.url)).length;

// 1. La clave pública no lee ni escribe nada
for (const t of ['servicios_evento', 'invitaciones', 'compras_evento', 'invitacion_respuestas', 'evento_frecuencia'])
  for (const clave of [K.ANON, K.admin]) for (const method of ['GET', 'POST', 'DELETE']) {
    const r = await fetch(`${K.api}/rest/v1/${t}${method === 'DELETE' ? (t === 'servicios_evento' ? '?clave=not.is.null' : '?creada_en=not.is.null') : ''}`, { method, headers: { apikey: clave, Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' }, body: method === 'POST' ? '{}' : undefined });
    ok(`${method} ${t} cerrado`, [401, 403].includes(r.status), r.status);
  }
for (const [rpc, b] of [['evento_activar_compra', { p_sesion: 'x', p_pago: 'x', p_centimos: 1, p_moneda: 'eur' }], ['evento_devolver_compra', { p_pago: 'x', p_devuelto: 1 }], ['evento_frecuencia_ok', { p_clave: 'x', p_max: 1, p_minutos: 1 }], ['invitacion_visita', { p_invitacion: crypto.randomUUID() }], ['invitacion_responder', { p_invitacion: crypto.randomUUID(), p_navegador: 'x', p_nombre: 'xx', p_viene: true, p_acompanantes: 0 }], ['panel_invitaciones', { p_dias: 30 }]]) {
  const r = await fetch(`${K.api}/rest/v1/rpc/${rpc}`, { method: 'POST', headers: { apikey: K.ANON, Authorization: `Bearer ${K.ANON}`, 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  ok(`rpc ${rpc} cerrada`, [401, 403].includes(r.status), r.status);
}

// 2. Compra
const p1 = pedido();
const [a, b] = await Promise.all([f('invitacion-compra', p1), f('invitacion-compra', p1)]);
ok('doble toque: misma sesión', a.url && a.url === b.url, [a, b]);
ok('una compra', (await uno('select count(*)::int c from compras_evento')).c === 1);
ok('una invitación, en borrador', (await uno("select count(*)::int c from invitaciones where estado='borrador'")).c === 1);
ok('importe del servidor', (await uno('select centimos c from compras_evento')).c === 999);
ok('sin pagar no se entra', (await f('invitacion-compra', { accion: 'comprobar', sesion: sesion(a.url) })).estado === 'pendiente');
const c2 = await f('invitacion-compra', { ...p1, correo: 'otra@ejemplo.invalid' });
ok('cambiar el correo abre otra sesión', c2.url && c2.url !== a.url, c2);
ok('y anula la anterior', (await uno("select string_agg(estado, ',' order by creada_en) e from compras_evento")).e === 'caducada,pendiente');
for (const [que, x] of [['sin aceptar', { acepta: false }], ['correo malo', { correo: 'a@b' }], ['plantilla falsa', { plantilla: 'x' }], ['extra no a la venta', { extras: ['album'] }], ['extra inventado', { extras: ['yate'] }], ['fecha pasada', { datos: { ...datos, fecha: '2020-01-01' } }], ['intento malo', { intento: '1' }]])
  ok(`rechaza ${que}`, (await f('invitacion-compra', pedido(x))).s === 400);

// 3. Pago: aviso y vuelta a la vez, y repetidos
const antes = correos();
const [av, vu] = await Promise.all([pagar(c2.url), f('invitacion-compra', { accion: 'comprobar', sesion: sesion(c2.url) })]);
ok('aviso atendido', av.aviso.estado === 200, av.aviso);
const v2 = await f('invitacion-compra', { accion: 'comprobar', sesion: sesion(c2.url) });
ok('la vuelta entra', v2.estado === 'pagada' && v2.llave, [vu, v2]);
const rep = await pagar(c2.url);
ok('aviso repetido sin efecto', rep.aviso.estado === 200, rep.aviso);
ok('un solo correo', correos() - antes === 1, correos() - antes);
ok('una sola pagada', (await uno("select count(*)::int c from compras_evento where estado='pagada'")).c === 1);
const L = v2.llave;
ok('volver a pagar la misma lleva al panel', (await f('invitacion-compra', { ...p1, correo: 'otra@ejemplo.invalid' })).url?.includes('/listo?s='));
await sql.query("update compras_evento set pagada_en = now() - interval '2 hours' where estado='pagada'");
ok('a las 2 h la dirección ya no abre', (await f('invitacion-compra', { accion: 'comprobar', sesion: sesion(c2.url) })).estado === 'correo');
ok('sesión inventada', (await f('invitacion-compra', { accion: 'comprobar', sesion: 'cs_test_aaaaaaaaaaaaaaaa' })).s === 404);
const firmaMala = await fetch(`${K.api}/functions/v1/stripe-webhook`, { method: 'POST', body: '{}', headers: { 'stripe-signature': 't=1,v1=00' } });
ok('aviso sin firma', firmaMala.status === 400);

// 4. Correo caído: activa igual, 500 al aviso para que Stripe repita, y luego sale
await fetch(`${K.api}/_correo-roto`, { method: 'POST', body: 'si' });
const p3 = await f('invitacion-compra', pedido({ correo: 'tres@ejemplo.invalid' }));
const roto = await pagar(p3.url); const n3 = correos();
ok('sin correo, el aviso pide reintento', roto.aviso.estado === 500, roto.aviso);
const e3 = await f('invitacion-compra', { accion: 'comprobar', sesion: sesion(p3.url) });
ok('pero quien paga entra', e3.estado === 'pagada', e3);
await fetch(`${K.api}/_correo-roto`, { method: 'POST', body: 'no' });
ok('el reintento lo manda', (await pagar(p3.url)).aviso.estado === 200 && correos() === n3 + 1);

// 5. Panel
let P = await f('invitacion-panel', { accion: 'ver', llave: L });
ok('panel', P.codigo?.length === 22 && P.estado === 'activa' && P.conceptos.join() === 'invitacion', P);
ok('sin correo en la respuesta', !JSON.stringify(P).includes('@'));
for (const m of ['', L + 'x', L.slice(0, -4), 'a.b', null]) ok('llave mala', (await f('invitacion-panel', { accion: 'ver', llave: m })).s === 401);
const cod = P.codigo, nav = 'navegador-de-prueba-1';

// 6. Invitado
const R = (x = {}, o) => f('invitacion-publica', { accion: 'responder', codigo: cod, navegador: nav, nombre: 'Marta', viene: true, acompanantes: 2, ms: 5000, ...x }, o);
const ver = await f('invitacion-publica', { accion: 'ver', codigo: cod, navegador: nav, cuenta: true });
ok('la ve sin datos de más', ver.datos.nombre === 'Lucía' && ver.mia === null && !/@|correo|respuestas/.test(JSON.stringify(ver)), ver);
ok('responde', (await R()).mia?.acompanantes === 2);
ok('cambia su respuesta', (await R({ viene: false })).mia?.acompanantes === 0);
ok('una por navegador', (await uno('select count(*)::int c from invitacion_respuestas')).c === 1);
ok('recuerda la suya', (await f('invitacion-publica', { accion: 'ver', codigo: cod, navegador: nav })).mia?.viene === false);
ok('otro no ve la mía', (await f('invitacion-publica', { accion: 'ver', codigo: cod, navegador: 'navegador-de-prueba-9' })).mia === null);
await R({ navegador: 'robot-de-prueba-0001', web: 'x' }); await R({ navegador: 'robot-de-prueba-0002', ms: 10 });
ok('los robots no entran', (await uno('select count(*)::int c from invitacion_respuestas')).c === 1);
const hostil = `<img src=x onerror=alert(1)>'; drop table invitaciones;--`;
await R({ navegador: 'navegador-de-prueba-2', nombre: hostil });
let freno = 0; for (let i = 0; i < 302; i++) freno += (await R({ navegador: `navegador-rafaga-${1000 + i}` }, { origen: '9.9.9.9' })).s === 429;
ok('freno a los 300', freno === 2, freno);
let falsas = 0; for (let i = 0; i < 302; i++) falsas += (await R({ navegador: `navegador-falso-${1000 + i}` }, { origen: '9.9.9.8', h: { 'x-forwarded-for': `1.1.1.${i}` } })).s === 429;
ok('inventarse la IP no salta el freno', falsas === 2, falsas);
ok('código inventado', (await f('invitacion-publica', { accion: 'ver', codigo: 'A'.repeat(22) })).s === 404);
const vista = await f('invitacion-publica', { accion: 'vista', codigo: cod });
ok('vista previa sin lugar', vista.titulo === 'Lucía cumple 40' && !JSON.stringify(vista).includes('Finca'), vista);
await sql.query(`insert into invitacion_respuestas (invitacion_id, navegador, nombre, viene) select id, 'r'||g, 'Relleno', true from invitaciones, generate_series(1, 1000) g where codigo = $1`, [cod]);
ok('tope de 1.000', (await R({ navegador: 'navegador-de-prueba-3' })).s === 409);
ok('quien ya estaba puede cambiar', (await R({ viene: true })).s === 200);
await sql.query("delete from invitacion_respuestas where nombre = 'Relleno'");

// 7. Cambios desde el panel
P = await f('invitacion-panel', { accion: 'ver', llave: L });
ok('texto hostil guardado tal cual', P.respuestas.some(r => r.nombre === hostil));
ok('quitar', (await f('invitacion-panel', { accion: 'quitar', llave: L, respuesta: P.respuestas[0].id })).respuestas.length === P.respuestas.length - 1);
ok('la llave de otra fiesta no quita', (await f('invitacion-panel', { accion: 'quitar', llave: e3.llave, respuesta: P.respuestas[1].id })).respuestas.length === 0 && (await f('invitacion-panel', { accion: 'ver', llave: L })).respuestas.some(r => r.id === P.respuestas[1].id));
const ed = await f('invitacion-panel', { accion: 'editar', llave: L, plantilla: 'gala', datos: { ...datos, fecha: dia(60) } });
ok('editar mueve el borrado y no el enlace', ed.codigo === cod && ed.plantilla === 'gala' && ed.borrar_el === dia(90), ed);
ok('desactivar', (await f('invitacion-panel', { accion: 'estado', llave: L, activa: false })).estado === 'desactivada' && (await f('invitacion-publica', { accion: 'ver', codigo: cod })).s === 404 && (await R()).s === 404);
ok('reactivar', (await f('invitacion-panel', { accion: 'estado', llave: L, activa: true })).estado === 'activa');
await sql.query("update compras_evento set pagada_en = now() where stripe_sesion = $1", [sesion(c2.url)]);
const L2 = (await f('invitacion-panel', { accion: 'cambiar_llave', llave: L })).llave;
ok('llave cambiada', (await f('invitacion-panel', { accion: 'ver', llave: L })).s === 401 && (await f('invitacion-panel', { accion: 'ver', llave: L2 })).s === 200);
ok('cambiar la llave anula también la dirección del pago', (await f('invitacion-compra', { accion: 'comprobar', sesion: sesion(c2.url) })).estado === 'correo');
const c0 = correos();
const r1 = await f('invitacion-panel', { accion: 'recuperar', correo: 'nadie@ejemplo.invalid' }), r2 = await f('invitacion-panel', { accion: 'recuperar', correo: 'OTRA@ejemplo.invalid' }, { h: { Origin: 'http://localhost:5199' } });
await new Promise(r => setTimeout(r, 700));
ok('recuperar responde igual y solo escribe a quien tiene', JSON.stringify(r1) === JSON.stringify(r2) && correos() === c0 + 1, [r1, r2, correos() - c0]);

const ult = fs.readdirSync(new URL('correos/', import.meta.url)).filter(x => x.includes('recuperar')).sort().pop();
ok('el enlace del correo no sale de la petición', JSON.parse(fs.readFileSync(new URL('correos/' + ult, import.meta.url))).data.lista[0].panel.startsWith('http://localhost:5173/mis-invitaciones#t='));

// 8. Devoluciones
const dev = q => fetch(`${K.stripe}/devolver/${sesion(c2.url)}${q}`).then(r => r.json());
await dev('?centimos=300');
ok('parcial: sigue activa', (await f('invitacion-publica', { accion: 'ver', codigo: cod })).s === 200);
await dev('');
ok('completa: se apaga', (await f('invitacion-publica', { accion: 'ver', codigo: cod })).s === 404 && (await uno('select estado e from compras_evento where devuelto_centimos = 999')).e === 'devuelta');
ok('y no se reactiva', (await f('invitacion-panel', { accion: 'estado', llave: L2, activa: true })).s === 409);
await pagar(c2.url);
ok('un aviso viejo de pago no la revive', (await f('invitacion-publica', { accion: 'ver', codigo: cod })).s === 404);

// 9. Limpieza
ok('limpieza cerrada', (await f('invitacion-limpieza', {})).s === 401);
const lim = () => f('invitacion-limpieza', {}, { h: { 'x-internal-secret': 'interno-local' } });
const pon = d => sql.query('update invitaciones set borrar_el = $1 where correo = $2', [dia(d), 'tres@ejemplo.invalid']);
await pon(14); const l1 = await lim(), l1b = await lim(); await pon(3); const l2 = await lim(), l2b = await lim();
ok('avisos a 14 y 3 días, uno cada vez', [l1.avisos, l1b.avisos, l2.avisos, l2b.avisos].join() === '1,0,1,0', [l1, l1b, l2, l2b]);
await sql.query("update invitaciones set creada_en = now() - interval '8 days' where estado = 'borrador'"); await pon(0);
const l3 = await lim(); ok('borra lo vencido', l3.borradas === 1 && l3.fallos === 0, l3);
ok('la compra se queda sin fiesta', (await uno("select count(*)::int c from compras_evento where invitacion_id is null and estado='pagada'")).c === 1);
ok('borrar para siempre', (await f('invitacion-panel', { accion: 'borrar', llave: L2 })).borrada && (await uno('select count(*)::int c from invitacion_respuestas')).c === 0);

// 10. Medición y Admin
const rpc = (n, b, k) => fetch(`${K.api}/rest/v1/rpc/${n}`, { method: 'POST', headers: { apikey: k, Authorization: `Bearer ${k}`, 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
for (const e of ['invitacion_paso', 'inventado', 'page_view']) await rpc('log_analytics_event', { p_event_name: e, p_path: '/i', p_detalle: 'abierta', p_session_id: 's' }, K.ANON);
ok('solo eventos conocidos', (await uno('select count(*)::int c from analytics_events')).c === 2);
const adm = await (await rpc('panel_invitaciones', { p_dias: 30 }, K.admin)).json();
ok('vista de admin', adm.ventas === 2 && adm.gratis === 0 && adm.cobrado === 1998 && adm.devuelto === 999 && adm.pasos.abierta === 1, adm);
console.log(`${n - mal} de ${n} bien`);
await sql.end(); process.exit(mal ? 1 : 0);
