// Entorno local de las invitaciones: Postgres y PostgREST de verdad, las funciones reales y
// un Stripe simulado. No toca producción, no cobra y no manda correos (se guardan en correos/).
// Uso: cd scripts/invitaciones-local && npm i && npm start
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.join(AQUI, '../..');
const P = { bd: 54390, rest: 54391, api: 54399, stripe: 54398, web: Number(process.env.WEB_PUERTO ?? 5173), funciones: 54370 };
const WEB = `http://localhost:${P.web}`;
const SECRETO = 'secreto-local-de-pruebas-con-mas-de-32-caracteres';
const FIRMA = 'whsec_local';
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const jwt = (role, extra = {}) => { const c = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role, exp: 4102444800, ...extra })}`; return `${c}.${crypto.createHmac('sha256', SECRETO).update(c).digest('base64url')}`; };
export const ANON = jwt('anon'), SERVICIO = jwt('service_role');
const hijos = [];
const lanza = (cmd, args, env, nombre) => {
  const h = spawn(cmd, args, { env: { ...process.env, ...env }, cwd: AQUI });
  for (const s of [h.stdout, h.stderr]) s.on('data', d => { const t = String(d).trim(); if (t && !/Listening on|Listener|schema cache|Connection|connected to|Config reloaded|Starting PostgREST|API server/i.test(t)) console.log(`[${nombre}] ${t}`); });
  hijos.push(h); return h;
};

// --- Base de datos, nueva en cada arranque ---
const datos = path.join(AQUI, 'datos');
fs.rmSync(datos, { recursive: true, force: true });
fs.rmSync(path.join(AQUI, 'correos'), { recursive: true, force: true });
fs.mkdirSync(path.join(AQUI, 'correos'));
const bd = new EmbeddedPostgres({ databaseDir: datos, user: 'postgres', password: 'local', port: P.bd, persistent: false, onLog() {}, onError: e => e && console.log('[bd]', String(e).slice(0, 300)) });
await bd.initialise(); await bd.start(); await bd.createDatabase('xpeak');
const URL_BD = `postgres://postgres:local@127.0.0.1:${P.bd}/xpeak`;
const sql = new pg.Client(URL_BD); await sql.connect();
await sql.query(fs.readFileSync(path.join(AQUI, 'base.sql'), 'utf8'));
for (const f of fs.readdirSync(path.join(RAIZ, 'supabase/migrations')).filter(f => /_invitaciones.*\.sql$/.test(f)).sort())
  await sql.query(fs.readFileSync(path.join(RAIZ, 'supabase/migrations', f), 'utf8'));

// --- PostgREST ---
const rest = path.join(AQUI, 'postgrest');
if (!fs.existsSync(rest)) {
  const tar = path.join(AQUI, 'postgrest.tar.xz');
  execFileSync('curl', ['-sfL', `https://github.com/PostgREST/postgrest/releases/download/v16.8/postgrest-v16.8-macos-${process.arch === 'arm64' ? 'aarch64' : 'x86-64'}.tar.xz`, '-o', tar]);
  execFileSync('tar', ['-xJf', tar, '-C', AQUI]);
}
const lib = fs.readdirSync(path.join(AQUI, 'node_modules/@embedded-postgres')).map(d => path.join(AQUI, 'node_modules/@embedded-postgres', d, 'native/lib'))[0];
lanza(rest, [], { DYLD_LIBRARY_PATH: lib, PGRST_DB_URI: `postgres://authenticator:local@127.0.0.1:${P.bd}/xpeak`, PGRST_DB_SCHEMAS: 'public', PGRST_DB_ANON_ROLE: 'anon', PGRST_JWT_SECRET: SECRETO, PGRST_SERVER_PORT: String(P.rest), PGRST_SERVER_HOST: '127.0.0.1' }, 'rest');

// --- Funciones reales ---
const FUNCIONES = ['invitacion-compra', 'invitacion-publica', 'invitacion-panel', 'invitacion-musica', 'invitacion-limpieza', 'stripe-webhook'];
const puertoDe = f => P.funciones + FUNCIONES.indexOf(f);
for (const f of FUNCIONES) lanza('deno', ['run', '--quiet', '--no-lock', '--node-modules-dir=none', '--allow-net', '--allow-env', '--allow-read', '--allow-sys', path.join(RAIZ, 'supabase/functions', f, 'index.ts')], {
  DENO_SERVE_ADDRESS: `tcp:127.0.0.1:${puertoDe(f)}`, SUPABASE_URL: `http://127.0.0.1:${P.api}`, SUPABASE_SERVICE_ROLE_KEY: SERVICIO, INTERNAL_SECRET: 'interno-local',
  STRIPE_SECRET_KEY: 'sk_test_local', STRIPE_WEBHOOK_SECRET: FIRMA, STRIPE_LOCAL_PUERTO: String(P.stripe), STRIPE_TAX_RATE_IVA: 'txr_local', INVITACIONES_ACTIVAS: 'true', INVITACIONES_COBRAR: process.env.COBRAR === '1' ? 'true' : '', INVITACIONES_WEB: WEB,
}, f);

const cuerpo = req => new Promise(r => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => r(Buffer.concat(c))); });

const DJ = { id: '00000000-0000-4000-8000-0000000000d1', user_id: '00000000-0000-4000-8000-0000000000d1', display_name: 'DJ de prueba', role: 'dj', roles: ['dj'], specialty: 'Open format', zone: 'Madrid', bio: 'Ficha inventada para probar en local.', photo_url: null, hourly_rate: 60, genres: ['House', 'Comercial'], created_at: '2026-01-01', is_seed: false, is_verified: true, languages: ['es'] };
// --- Puerta de entrada, como la de Supabase ---
let correoRoto = false;
http.createServer(async (req, res) => {
  const cors = { 'Access-Control-Allow-Origin': req.headers.origin ?? '*', 'Access-Control-Allow-Headers': '*, authorization, apikey, content-type, x-client-info, content-profile, prefer', 'Access-Control-Allow-Methods': '*' };
  const b = await cuerpo(req);
  if (req.url === '/_correo-roto') { correoRoto = String(b) === 'si'; return res.end('ok'); }
  const m = req.url.match(/^\/functions\/v1\/([a-z-]+)/);
  if (m?.[1] === 'send-email') {
    if (req.headers.authorization !== `Bearer ${SERVICIO}`) { res.writeHead(403, cors); return res.end('{}'); }
    if (correoRoto) { res.writeHead(500, cors); return res.end('{}'); }
    const j = JSON.parse(b); fs.writeFileSync(path.join(AQUI, 'correos', `${Date.now()}-${j.type}.json`), JSON.stringify(j, null, 2));
    console.log(`[correo] ${j.type} para ${j.data.email}${j.data.panel ? `\n         ${j.data.panel}` : ''}`);
    res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); return res.end('{"ok":true}');
  }
  // Cuenta de prueba: quien trae una sesión firmada por este entorno (la crea sembrar-chat.mjs).
  if (req.url.startsWith('/auth/v1/') && req.method === 'OPTIONS') { res.writeHead(200, cors); return res.end(); }
  if (req.url.startsWith('/auth/v1/user')) {
    const [c, d, firma] = (req.headers.authorization ?? '').replace('Bearer ', '').split('.');
    const bien = d && crypto.createHmac('sha256', SECRETO).update(`${c}.${d}`).digest('base64url') === firma;
    const u = bien ? JSON.parse(Buffer.from(d, 'base64url')) : {};
    res.writeHead(u.sub ? 200 : 403, { ...cors, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(u.sub ? { id: u.sub, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: {}, user_metadata: {} } : { code: 403, error_code: 'session_not_found', msg: 'Session not found' }));
  }
  // Pedir un DJ desde la web, simulado: contesta que se ha enviado y no manda nada a nadie.
  const json = o => { res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (m?.[1] === 'particular-solicitud') return req.method === 'OPTIONS' ? json({}) : json({ ok: true, enviadas: 3, servicio: 'DJ' });
  if (req.method === 'GET' && /^\/rest\/v1\/profiles\?.*(display_name=not\.is\.null|0000000000d1)/i.test(decodeURIComponent(req.url))) return json(/pgrst\.object/.test(req.headers.accept ?? '') ? DJ : [DJ]);
  const destino = m && FUNCIONES.includes(m[1]) ? [puertoDe(m[1]), '/'] : req.url.startsWith('/rest/v1') ? [P.rest, req.url.slice(8) || '/'] : null;
  if (req.method === 'OPTIONS' && !m) { res.writeHead(200, cors); return res.end(); }
  if (!destino) { res.writeHead(404, cors); return res.end('{}'); }
  const p = http.request({ host: '127.0.0.1', port: destino[0], path: destino[1], method: req.method, headers: { ...req.headers, host: 'local', 'cf-connecting-ip': req.headers['x-prueba-ip'] ?? '127.0.0.1' } }, r => { const h = { ...r.headers }; if (!m) for (const k of Object.keys(h)) if (k.startsWith('access-control-')) delete h[k]; res.writeHead(r.statusCode, { ...(m ? {} : cors), ...h }); r.pipe(res); });
  p.on('error', e => { res.writeHead(502, cors); res.end(JSON.stringify({ error: String(e) })); });
  p.end(b);
}).listen(P.api, '127.0.0.1');

// --- Stripe simulado: sesiones de pago, página de cobro y avisos firmados ---
const sesiones = new Map(), idem = new Map();
const avisar = async (type, object, id = `evt_${crypto.randomUUID()}`) => {
  const c = JSON.stringify({ id, object: 'event', type, created: Math.floor(Date.now() / 1000), data: { object } }), t = Math.floor(Date.now() / 1000);
  const v1 = crypto.createHmac('sha256', FIRMA).update(`${t}.${c}`).digest('hex');
  const r = await fetch(`http://127.0.0.1:${P.api}/functions/v1/stripe-webhook`, { method: 'POST', body: c, headers: { 'stripe-signature': `t=${t},v1=${v1}` } });
  return { estado: r.status, texto: await r.text() };
};
http.createServer(async (req, res) => {
  const b = await cuerpo(req), u = new URL(req.url, 'http://x');
  const json = (o, s = 200) => { res.writeHead(s, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(o)); };
  let m;
  if (u.pathname === '/v1/checkout/sessions' && req.method === 'POST') {
    const k = req.headers['idempotency-key']; if (idem.has(k)) return json(sesiones.get(idem.get(k)));
    const f = new URLSearchParams(String(b)), id = `cs_test_${crypto.randomBytes(12).toString('hex')}`;
    const s = { id, object: 'checkout.session', status: 'open', payment_status: 'unpaid', url: `http://localhost:${P.stripe}/pagar/${id}`, customer_email: f.get('customer_email'), currency: 'eur', amount_total: Number(f.get('line_items[0][price_data][unit_amount]')), payment_intent: null,
      metadata: { tipo: f.get('metadata[tipo]'), compra_id: f.get('metadata[compra_id]') }, success_url: f.get('success_url').replace('{CHECKOUT_SESSION_ID}', id), cancel_url: f.get('cancel_url'), nombre: f.get('line_items[0][price_data][product_data][name]') };
    sesiones.set(id, s); idem.set(k, id); return json(s);
  }
  if ((m = u.pathname.match(/^\/v1\/checkout\/sessions\/(\w+)(\/expire)?$/))) {
    const s = sesiones.get(m[1]); if (!s) return json({ error: { type: 'invalid_request_error', message: 'No such session' } }, 404);
    if (m[2]) { if (s.status !== 'open') return json({ error: { type: 'invalid_request_error', message: 'not open' } }, 400); s.status = 'expired'; s.url = null; void avisar('checkout.session.expired', s); }
    return json(s);
  }
  if ((m = u.pathname.match(/^\/(pagar|pagado|devolver)\/(\w+)$/))) {
    const s = sesiones.get(m[2]); if (!s) return json({}, 404);
    if (m[1] === 'pagado') {
      if (s.status === 'open') Object.assign(s, { status: 'complete', payment_status: 'paid', payment_intent: `pi_${s.id.slice(8)}` });
      const aviso = u.searchParams.get('aviso') !== 'no' ? await avisar('checkout.session.completed', s, `evt_${s.id}`) : null;
      if (u.searchParams.has('json')) return json({ s, aviso });
      res.writeHead(303, { Location: s.success_url }); return res.end();
    }
    if (m[1] === 'devolver') return json(await avisar('charge.refunded', { id: `ch_${s.id}`, object: 'charge', payment_intent: s.payment_intent, amount: s.amount_total, amount_refunded: Number(u.searchParams.get('centimos') ?? s.amount_total), metadata: s.metadata }));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(`<!doctype html><meta name=viewport content="width=device-width"><title>Pago simulado</title><body style="font:17px system-ui;max-width:420px;margin:12vh auto;padding:0 20px"><p style="background:#FFD84D;padding:10px 14px;border-radius:8px">Pago simulado: no se cobra nada.</p><h1>${(s.amount_total / 100).toFixed(2).replace('.', ',')} €</h1><p>${s.nombre}<br>${s.customer_email}</p><p><a id=pagar href="/pagado/${s.id}" style="display:block;background:#635bff;color:#fff;padding:16px;border-radius:8px;text-align:center;text-decoration:none">Pagar</a></p><p><a id=cancelar href="${s.cancel_url}">Cancelar y volver</a></p>`);
  }
  json({ error: { message: 'no simulado: ' + req.url } }, 404);
}).listen(P.stripe, '127.0.0.1');

fs.writeFileSync(path.join(AQUI, 'datos', 'claves.json'), JSON.stringify({ ANON, SERVICIO, URL_BD, api: `http://127.0.0.1:${P.api}`, stripe: `http://localhost:${P.stripe}`, admin: jwt('authenticated', { sub: '00000000-0000-4000-8000-000000000001' }) }));
await sql.query("insert into user_roles values ('00000000-0000-4000-8000-000000000001','admin')");
for (const f of FUNCIONES) for (let i = 0; i < 120; i++) { try { await fetch(`http://127.0.0.1:${puertoDe(f)}`, { method: 'OPTIONS' }); break; } catch { await new Promise(r => setTimeout(r, 500)); } }
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://127.0.0.1:${P.rest}/`)).status < 500) break; } catch { /* aún no */ } await new Promise(r => setTimeout(r, 500)); }
console.log(`LISTO. En otra terminal, desde la raíz:\nVITE_INVITACIONES=1 VITE_INVITACIONES_COBRAR=${process.env.COBRAR ?? ''} VITE_SUPABASE_URL=http://127.0.0.1:${P.api} VITE_SUPABASE_PUBLISHABLE_KEY=${ANON} npx vite --port ${P.web}`);
const fin = async () => { hijos.forEach(h => h.kill()); await sql.end().catch(() => {}); await bd.stop().catch(() => {}); process.exit(0); };
process.on('SIGINT', fin); process.on('SIGTERM', fin);
