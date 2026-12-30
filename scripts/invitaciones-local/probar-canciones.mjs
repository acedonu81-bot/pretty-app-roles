// Canciones en el servidor: quién puede qué. Con el entorno abierto: node scripts/invitaciones-local/probar-canciones.mjs
import fs from 'node:fs';
import crypto from 'node:crypto';
import pg from 'pg';
const K = JSON.parse(fs.readFileSync(new URL('datos/claves.json', import.meta.url)));
const sql = new pg.Client(K.URL_BD); await sql.connect();
await sql.query('delete from evento_frecuencia');
let mal = 0, n = 0, ip = 0;
const ok = (que, v, x) => { n++; if (!v) { mal++; console.log('MAL', que, JSON.stringify(x)?.slice(0, 400) ?? ''); } };
const f = async (fn, b) => { const r = await fetch(`${K.api}/functions/v1/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173', 'x-prueba-ip': `10.5.${++ip >> 8}.${ip & 255}` }, body: JSON.stringify(b) }); return { s: r.status, ...(await r.json().catch(() => ({}))) }; };
const M = b => f('invitacion-musica', b);
const nueva = async nombre => { const r = await f('invitacion-compra', { accion: 'crear', intento: crypto.randomUUID(), plantilla: 'espejos', correo: `c${crypto.randomUUID().slice(0, 8)}@ejemplo.invalid`, extras: [], datos: { tipo: 'Cumpleaños', nombre, edad: '30', fecha: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), hora: '21:30', lugar: 'Finca, Madrid', mensaje: '', acompanantes: true } }); return { llave: r.llave, codigo: (await f('invitacion-panel', { accion: 'ver', llave: r.llave })).codigo }; };
const A = await nueva('Irene'), B = await nueva('Otra');
const persona = async (nombre, viene = true, a = A) => { const navegador = crypto.randomBytes(16).toString('hex'); await f('invitacion-publica', { accion: 'responder', codigo: a.codigo, navegador, nombre, viene, acompanantes: 0, ms: 5000 }); return (accion, x = {}) => M({ codigo: a.codigo, navegador, accion, ...x }); };
const panel = (accion, x = {}) => M({ llave: A.llave, accion, ...x });
const laura = await persona('Laura'), pablo = await persona('Pablo'), eva = await persona('Eva', false);
const esta = (r, t) => r.canciones?.find(c => c.titulo === t);

for (const t of ['invitacion_canciones', 'invitacion_votos', 'canciones_busquedas']) { const r = await fetch(`${K.api}/rest/v1/${t}`, { headers: { apikey: K.ANON, Authorization: `Bearer ${K.ANON}` } }); ok(`${t} cerrada a la clave pública`, [401, 403].includes(r.status), r.status); }
for (const x of ['invitacion_canciones_lista', 'invitacion_pedir_cancion', 'invitacion_votar_cancion']) { const r = await fetch(`${K.api}/rest/v1/rpc/${x}`, { method: 'POST', headers: { apikey: K.ANON, Authorization: `Bearer ${K.ANON}`, 'Content-Type': 'application/json' }, body: '{"p_invitacion":"00000000-0000-4000-8000-000000000001"}' }); ok(`${x} cerrada`, [401, 403, 404].includes(r.status), r.status); }

ok('empieza abierta y vacía', (await laura('ver')).abiertas === true && (await laura('ver')).canciones.length === 0);
ok('quien no va no pide', (await eva('pedir', { titulo: 'Fiesta', artista: '' })).s === 409);
ok('sin responder tampoco', (await M({ codigo: A.codigo, navegador: 'a'.repeat(32), accion: 'ver' })).s === 409);
let r = await laura('pedir', { titulo: 'Dancing Queen', artista: 'ABBA' });
ok('pide y es suya', esta(r, 'Dancing Queen')?.mia && esta(r, 'Dancing Queen').votos === 1, r);
r = await pablo('pedir', { titulo: 'Dancing Queen (Remastered 2014)', artista: 'Abba' });
ok('repetida: suma voto', r.ya && r.canciones.length === 1 && r.canciones[0].votos === 2 && !r.canciones[0].mia, r);
r = await pablo('pedir', { titulo: 'dancing queen', artista: '' }); ok('escrita a mano: la misma', r.ya && r.canciones[0].votos === 2, r);
await laura('pedir', { titulo: 'Zapatillas', artista: 'El Canto del Loco' });
await Promise.all(['Uno', 'Dos', 'Tres'].map(t => laura('pedir', { titulo: t, artista: '' })));
r = await laura('ver'); ok('3 por persona, aunque las mande a la vez', r.canciones.filter(c => c.mia).length === 3, r);
ok('un enlace no vale', (await pablo('pedir', { titulo: 'mira www.estafa.com', artista: '' })).s === 400);
ok('vacía no vale', (await pablo('pedir', { titulo: ' !! ', artista: '' })).s === 400);
ok('sin nombres para los invitados', !JSON.stringify(await pablo('ver')).includes('Laura') && !JSON.stringify(await pablo('ver')).includes('quien'));
const zap = esta(r, 'Zapatillas').id, dq = esta(r, 'Dancing Queen').id;
r = await pablo('votar', { cancion: zap, si: true }); r = await pablo('votar', { cancion: zap, si: true }); ok('votar dos veces cuenta una', esta(r, 'Zapatillas').votos === 2, r);
r = await laura('votar', { cancion: zap, si: false }); ok('retirar una propia que otros votan: se queda sin dueño', esta(r, 'Zapatillas')?.votos === 1 && !esta(r, 'Zapatillas').mia, r);
const sobra = r.canciones.find(c => c.mia && c.titulo !== 'Dancing Queen'); r = await laura('votar', { cancion: sobra.id, si: false }); ok('retirar una que nadie más quiere: desaparece', !esta(r, sobra.titulo), r);
const otro = await persona('Ajeno', true, B); ok('no se vota en otra fiesta', (await otro('votar', { cancion: dq, si: true })).s === 409);

r = await panel('ver'); ok('el panel dice quién', esta(r, 'Dancing Queen')?.quien === 'Laura' && r.codigo_dj === null, r);
ok('una llave falsa no entra', (await M({ llave: `${A.llave.slice(0, -4)}AAAA`, accion: 'ver' })).s === 401);
ok('la llave de otra fiesta no toca esta', !esta(await M({ llave: B.llave, accion: 'marcar', cancion: dq, estado: 'fuera' }), 'Dancing Queen') && esta(await panel('ver'), 'Dancing Queen').estado === 'normal');
r = await panel('anadir', { titulo: 'Cumpleaños Feliz', artista: 'Parchís' }); ok('la suya entra fija', esta(r, 'Cumpleaños Feliz')?.estado === 'fija', r);
r = await panel('no', { no: ['Reguetón', 'reguetón', '  ', 'Himnos'] }); ok('lista de no, sin repetir', r.no.join() === 'Reguetón,Himnos', r.no);
await panel('marcar', { cancion: zap, estado: 'fuera' }); r = await pablo('ver'); ok('la vetada no la ven', !esta(r, 'Zapatillas'), r);
r = await pablo('pedir', { titulo: 'Zapatillas', artista: 'El Canto del Loco' }); ok('ni se puede volver a pedir', r.s === 409 && r.motivo === 'fuera', r);
ok('ni votar', (await pablo('votar', { cancion: zap, si: true })).s === 409);
const [e1, e2] = await Promise.all([panel('enlace'), panel('enlace')]); ok('dos toques, un solo enlace', e1.codigo_dj?.length === 22 && e1.codigo_dj === e2.codigo_dj, [e1.codigo_dj, e2.codigo_dj]);
r = await M({ dj: e1.codigo_dj }); ok('el DJ ve lo suyo', r.personas === 2 && r.no.join() === 'Reguetón,Himnos,Zapatillas' && esta(r, 'Cumpleaños Feliz').estado === 'fija' && !esta(r, 'Zapatillas'), r);
ok('el DJ no ve nombres ni llaves', !/Laura|Pablo|quien|codigo|llave|correo/.test(JSON.stringify(r)), r);
ok('el enlace del DJ no sirve de invitación ni al revés', (await M({ dj: A.codigo })).s === 404 && (await f('invitacion-publica', { accion: 'ver', codigo: e1.codigo_dj })).s === 404);
await panel('abrir', { abiertas: false }); ok('cerrada: ve y no pide ni vota', (await pablo('ver')).abiertas === false && (await pablo('pedir', { titulo: 'X', artista: '' })).s === 409 && (await pablo('votar', { cancion: dq, si: false })).s === 409);
ok('cerrada: quien organiza sí añade', (await panel('anadir', { titulo: 'Fiesta', artista: 'Raffaella Carrà' })).s === 200);
await panel('abrir', { abiertas: true });
await f('invitacion-panel', { accion: 'estado', llave: A.llave, activa: false }); ok('desactivada: el invitado no, el DJ sí', (await pablo('ver')).s === 404 && (await M({ dj: e1.codigo_dj })).s === 200); await f('invitacion-panel', { accion: 'estado', llave: A.llave, activa: true });
await pablo('pedir', { titulo: 'Solo de Pablo', artista: '' });
const quitar = async nombre => { const p = await f('invitacion-panel', { accion: 'ver', llave: A.llave }); return f('invitacion-panel', { accion: 'quitar', llave: A.llave, respuesta: p.respuestas.find(x => x.nombre === nombre).id }); };
await quitar('Pablo'); r = await panel('ver'); ok('quitar a un invitado se lleva sus votos y lo que solo quería él', !esta(r, 'Solo de Pablo') && esta(r, 'Dancing Queen').votos === 1, r);
r = await panel('quitar', { cancion: dq }); ok('borrar una', !esta(r, 'Dancing Queen'));

for (const [q, t] of [['bad bunny dtmf', 'DtMF'], ['rosalia berghain', 'Berghain'], ['la potra salbaje', 'Potra Salvaje'], ['murder dancfloor', 'Murder on the Dancefloor'], ['paquito', 'Paquito el Chocolatero']]) { const h = (await laura('buscar', { q })).halladas; ok(`busca «${q}»`, h?.[0]?.titulo === t, h); }
const h1 = (await laura('buscar', { q: 'la chica yeye concha velasco' })).halladas; ok('lo que no está en casa, en Apple', h1?.length > 0, h1);
ok('y queda guardado', (await sql.query("select count(*)::int c from canciones_busquedas where q = 'la chica yeye concha velasco'")).rows[0].c === (h1?.length ? 1 : 0));
await sql.query("insert into evento_frecuencia (clave) select 'apple' from generate_series(1, 18)");
r = await laura('buscar', { q: 'camela zzz inventada' }); ok('sin cupo de Apple no falla', r.s === 200 && Array.isArray(r.halladas), r);

const nueva2 = await f('invitacion-panel', { accion: 'cambiar_llave', llave: A.llave }); ok('cerrar accesos corta el enlace del DJ', (await M({ dj: e1.codigo_dj })).s === 404 && (await panel('ver')).s === 401);
const e3 = await M({ llave: nueva2.llave, accion: 'enlace' }); ok('y el siguiente es otro', e3.codigo_dj?.length === 22 && e3.codigo_dj !== e1.codigo_dj);
let ll = nueva2.llave, colados = 0;
for (let i = 0; i < 8; i++) { const [, , c] = await Promise.all([M({ llave: ll, accion: 'enlace' }), M({ llave: ll, accion: 'enlace' }), f('invitacion-panel', { accion: 'cambiar_llave', llave: ll }), M({ llave: ll, accion: 'enlace' })]); ll = c.llave; colados += (await M({ llave: ll, accion: 'ver' })).codigo_dj ? 1 : 0; }
ok('cerrar accesos y pedir enlace a la vez: la llave vieja no deja ninguno', !!ll && colados === 0, colados);
const suya = (await sql.query('select id from invitaciones where codigo = $1', [A.codigo])).rows[0].id, suyas = (await sql.query('select id from invitacion_canciones where invitacion_id = $1', [suya])).rows.map(x => x.id);
await f('invitacion-panel', { accion: 'borrar', llave: ll }); ok('borrar la fiesta se lo lleva todo', suyas.length > 0 && (await sql.query('select (select count(*) from invitacion_canciones where invitacion_id = $1) + (select count(*) from invitacion_votos where cancion_id = any($2)) c', [suya, suyas])).rows[0].c === '0', suyas.length);
await sql.query('delete from evento_frecuencia');
console.log(`${n - mal} de ${n} bien`); await sql.end(); process.exit(mal ? 1 : 0);
