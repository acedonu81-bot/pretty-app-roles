// «Tu fiesta» en local: Postgres y PostgREST de verdad y las funciones reales. No toca producción
// y no manda nada: los correos y los WhatsApp se guardan en salida/.
// Uso: node arrancar.mjs  (abrir.sh lo hace todo, con la web y datos de muestra)
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..');
const P = { bd: 54490, rest: 54491, api: 54499, fn: 54470 };
const SECRETO = 'secreto-local-de-pruebas-con-mas-de-32-caracteres';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (role, extra = {}) => { const c = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role, exp: 4102444800, ...extra })}`; return `${c}.${crypto.createHmac('sha256', SECRETO).update(c).digest('base64url')}`; };
const ANON = jwt('anon'), SERVICIO = jwt('service_role');
const hijos = [];
const lanza = (cmd, args, env, nombre) => {
  const h = spawn(cmd, args, { env: { ...process.env, ...env }, cwd: AQUI });
  for (const s of [h.stdout, h.stderr]) s.on('data', d => { const t = String(d).trim(); if (t && !/Listening on|Listener|Schema cache (loaded|queried)|Connection to|connected to|onfig|Starting PostgREST|API server/i.test(t)) console.log(`[${nombre}] ${t}`); });
  hijos.push(h);
};
const [datos, salida] = ['datos', 'salida'].map(d => path.join(AQUI, d));
for (const d of [datos, salida]) fs.rmSync(d, { recursive: true, force: true });
fs.mkdirSync(salida);
const bd = new EmbeddedPostgres({ databaseDir: datos, user: 'postgres', password: 'local', port: P.bd, persistent: false, onLog() {}, onError: e => e && console.log('[bd]', String(e).slice(0, 300)) });
await bd.initialise(); await bd.start(); await bd.createDatabase('xpeak');
const URL_BD = `postgres://postgres:local@127.0.0.1:${P.bd}/xpeak`;
const sql = new pg.Client(URL_BD); await sql.connect();
await sql.query(fs.readFileSync(path.join(AQUI, 'base.sql'), 'utf8'));
for (const m of ['20261230200000_tu_fiesta', '20261231170000_contestar_sin_entrar', '20261231200000_plan_solo_djs', '20261231210000_plan_segun_lo_que_piden', '20270102120000_whatsapp_por_profesional', '20270102140000_cierre_sin_respuesta']) await sql.query(fs.readFileSync(path.join(RAIZ, `supabase/migrations/${m}.sql`), 'utf8'));

const lib = fs.readdirSync(path.join(AQUI, 'node_modules/@embedded-postgres')).map(d => path.join(AQUI, 'node_modules/@embedded-postgres', d, 'native/lib'))[0];
lanza(path.join(AQUI, 'postgrest'), [], { DYLD_LIBRARY_PATH: lib, PGRST_DB_URI: `postgres://authenticator:local@127.0.0.1:${P.bd}/xpeak`, PGRST_DB_SCHEMAS: 'public', PGRST_DB_ANON_ROLE: 'anon', PGRST_JWT_SECRET: SECRETO, PGRST_SERVER_PORT: String(P.rest), PGRST_SERVER_HOST: '127.0.0.1' }, 'rest');

const FUNCIONES = ['mi-fiesta', 'particular-comparativa', 'particular-reparto', 'send-push', 'send-email', 'contestar-solicitud'];
const puerto = f => P.fn + FUNCIONES.indexOf(f);
for (const f of FUNCIONES) lanza('deno', ['run', '--quiet', '--no-lock', '--node-modules-dir=none', '--import-map=mapa.json', '--allow-all', 'funcion.ts', path.join(RAIZ, 'supabase/functions', f, 'index.ts')], {
  PUERTO: String(puerto(f)), SUPABASE_URL: `http://127.0.0.1:${P.api}`, SUPABASE_ANON_KEY: ANON, SUPABASE_SERVICE_ROLE_KEY: SERVICIO, INTERNAL_SECRET: 'interno-local', SALIDA: salida,
  WHATSAPP_TOKEN: 'local', WHATSAPP_PHONE_ID: '1', SMTP_PASS: 'local', SMTP_ES_PASS: 'local', UNSUB_SECRET: 'local',
  VAPID_PUBLIC_KEY: 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U', VAPID_PRIVATE_KEY: 'UUxI4O8-FbRouAevSmBQ6o18hgE4nSG3qwvJTfKc-ls', VAPID_SUBJECT: 'mailto:info@xpeak.es',
}, f);

const cuerpo = req => new Promise(r => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => r(Buffer.concat(c))); });
let cortes = 0; // /_cortar: las próximas N llamadas a mi-fiesta se caen a la mitad
http.createServer(async (req, res) => {
  const cors = { 'Access-Control-Allow-Origin': req.headers.origin ?? '*', 'Access-Control-Allow-Headers': '*, authorization, apikey, content-type, x-client-info, content-profile, accept-profile, prefer', 'Access-Control-Allow-Methods': '*' };
  const json = (o, s = 200) => { res.writeHead(s, { ...cors, 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  const b = await cuerpo(req);
  if (req.url.startsWith('/_cortar')) { cortes = Number(String(b)); return json({ cortes }); }
  let m = req.url.match(/^\/auth\/v1\/admin\/users\/([0-9a-f-]+)/);
  if (m) {
    const { rows: [u] } = await sql.query('select * from auth.users where id=$1', [m[1]]);
    return u ? json({ id: u.id, email: u.email, user_metadata: u.raw_user_meta_data, app_metadata: {}, aud: 'authenticated', created_at: '2026-12-01' }) : json({ msg: 'no' }, 404);
  }
  if (req.url.startsWith('/auth/v1/user')) {
    let sub; try { sub = JSON.parse(Buffer.from(req.headers.authorization.split('.')[1], 'base64url')).sub; } catch { /* sin sesión */ }
    const { rows: [u] } = sub ? await sql.query('select * from auth.users where id=$1', [sub]) : { rows: [] };
    return u ? json({ id: u.id, email: u.email, user_metadata: u.raw_user_meta_data, app_metadata: {}, aud: 'authenticated', created_at: '2026-12-01' }) : json({ msg: 'sin sesión' }, 401);
  }
  m = req.url.match(/^\/functions\/v1\/([a-z-]+)/);
  if (req.method === 'OPTIONS' && !m) { res.writeHead(200, cors); return res.end(); }
  if (['mi-fiesta', 'contestar-solicitud'].includes(m?.[1]) && req.method === 'POST' && cortes > 0) { cortes--; return req.socket.destroy(); }
  const destino = m && FUNCIONES.includes(m[1]) ? [puerto(m[1]), `/${new URL(req.url, 'http://l').search}`] : req.url.startsWith('/rest/v1') ? [P.rest, req.url.slice(8) || '/'] : null;
  if (!destino) return json({}, 404);
  const p = http.request({ host: '127.0.0.1', port: destino[0], path: destino[1], method: req.method, headers: { ...req.headers, host: 'local' } }, r => { res.writeHead(r.statusCode, m ? r.headers : { ...r.headers, ...cors }); /* los permisos de las funciones, los suyos */ r.pipe(res); });
  p.on('error', e => json({ error: String(e) }, 502));
  p.end(b);
}).listen(P.api, '127.0.0.1');

// Lo que la base manda con pg_net (los push) llega a la función local.
const oido = new pg.Client(URL_BD); await oido.connect(); await oido.query('listen red');
oido.on('notification', n => { const { url, body } = JSON.parse(n.payload); void fetch(url.replace(/^https:\/\/[^/]+/, `http://127.0.0.1:${P.api}`), { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-secret': 'interno-local', authorization: `Bearer ${ANON}` }, body: JSON.stringify(body) }).then(async r => { if (!r.ok) console.log('[push]', r.status, (await r.text()).slice(0, 200)); }).catch(e => console.log('[push]', String(e))); });

for (const f of FUNCIONES) for (let i = 0; i < 160; i++) { try { await fetch(`http://127.0.0.1:${puerto(f)}`, { method: 'OPTIONS' }); break; } catch { await new Promise(r => setTimeout(r, 250)); } }
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://127.0.0.1:${P.rest}/`)).status < 500) break; } catch { /* aún no */ } await new Promise(r => setTimeout(r, 250)); }
fs.writeFileSync(path.join(AQUI, 'claves.json'), JSON.stringify({ ANON, SERVICIO, SECRETO, URL_BD, api: `http://127.0.0.1:${P.api}` }));
console.log('LISTO');
const fin = async () => { hijos.forEach(h => h.kill('SIGKILL')); await sql.end().catch(() => {}); await oido.end().catch(() => {}); await bd.stop().catch(() => {}); process.exit(0); };
process.on('SIGINT', fin); process.on('SIGTERM', fin);
