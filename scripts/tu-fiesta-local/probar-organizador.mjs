// Avisos al organizador de una oferta: un WhatsApp por profesional. Con arrancar.mjs abierto: node probar-organizador.mjs
// Tablas mínimas y las funciones de verdad, sacadas de sus migraciones.
import fs from 'node:fs';
import { espera, funcion, id, ok, pruebas, q, salida, usuario } from './comun.mjs';
const MIG = new URL('../../supabase/migrations/', import.meta.url);
const lee = f => fs.readFileSync(new URL(`${f}.sql`, MIG), 'utf8');
const saca = (f, nombre) => new RegExp(`CREATE OR REPLACE FUNCTION public\\.${nombre}\\(\\)[\\s\\S]*?(\\$\\w*\\$)[\\s\\S]*?\\1[^;]*;`, 'i').exec(lee(f))[0];
const wa = t => salida('whatsapp', w => w.to === `34${t}`).map(w => JSON.stringify(w.template.components[0]));
let n = 0; const tel = () => `63${String(Date.now()).slice(-5)}${String(++n).padStart(2, '0')}`;
await q(`create table if not exists event_requests (id uuid primary key, client_user_id text, client_name text);
  create table if not exists event_request_slots (id uuid primary key, role text);
  create table if not exists event_request_responses (id uuid primary key default gen_random_uuid(), request_id uuid, slot_id uuid, professional_user_id uuid, message text, hired_at timestamptz, created_at timestamptz default now());
  create table if not exists calendar_events (user_id uuid, title text, notes text);
  create table if not exists user_roles (user_id uuid, role text);
  create table if not exists push_subscriptions (id uuid default gen_random_uuid(), user_id uuid, endpoint text, p256dh text, auth text); grant all on push_subscriptions to service_role;`);
await q(saca('20261013170000_aviso_organizador_se_apuntan', 'notify_event_request_response'));
await q(saca('20261013210000_baja_del_contratado', 'avisar_baja_del_contratado'));
await q(`drop trigger if exists a on event_request_responses; create trigger a after insert on event_request_responses for each row execute function notify_event_request_response();
  drop trigger if exists b on event_request_responses; create trigger b after delete on event_request_responses for each row execute function avisar_baja_del_contratado();`);
const oferta = async o => { const r = id(); await q('insert into event_requests values ($1,$2,$3)', [r, o.u, 'Fiesta de la peña']); return r; };
const apunta = async (r, p) => (await q('insert into event_request_responses (request_id, professional_user_id) values ($1,$2) returning id', [r, p.u]))[0].id;
await pruebas([
  ['antes y después', async () => {
    const [a, b] = [await usuario({ nombre: 'Jonny' }), await usuario({ nombre: 'Djjaf' })];
    let T = tel(), o = await usuario({ nombre: 'Peña', rol: 'pending', tel: T }), r = await oferta(o);
    await apunta(r, a); await espera(600); ok(wa(T).length === 0, 'ANTES: sin móvil suscrito no salía nada', wa(T));
    await q(lee('20270102130000_whatsapp_organizador_por_profesional'));
    T = tel(); o = await usuario({ nombre: 'Peña', rol: 'pending', tel: T }); r = await oferta(o);
    await apunta(r, a); await espera(300); const idB = await apunta(r, b); await espera(800);
    ok(wa(T).length === 2 && /Jonny/.test(wa(T)[0]) && /Djjaf/.test(wa(T)[1]), 'dos seguidos: dos WhatsApp', wa(T));
    await q('update event_request_responses set hired_at=now() where id=$1', [idB]); await q('delete from event_request_responses where id=$1', [idB]); await espera(600);
    ok(wa(T).length === 2, 'el mismo antes de 10 minutos: espera', wa(T).length);
    await q("update whatsapp_envios set created_at=created_at-interval '11 min' where user_id=$1", [o.u]); await funcion('particular-comparativa');
    ok(wa(T).length === 3 && /Relanza tu oferta/.test(wa(T)[2]), 'a los 10 minutos: «ya no puede»', wa(T));
    const TP = tel(), prem = await usuario({ nombre: 'Sala', rol: 'empresario', plan: 'business', tel: TP }), rp = await oferta(prem);
    await apunta(rp, a); await apunta(rp, b); await espera(800); ok(wa(TP).length === 2, 'organizador Premium: los dos', wa(TP));
    const TG = tel(), gratis = await usuario({ nombre: 'Bar', rol: 'empresario', tel: TG }), rg = await oferta(gratis);
    await apunta(rg, a); await espera(600); ok(wa(TG).length === 0, 'organizador sin Premium: sigue sin WhatsApp', wa(TG));
    ok((await q('select count(*)::int n from notifications where user_id=$1', [gratis.u]))[0].n === 1, 'pero sí la campana');
  }],
]);
