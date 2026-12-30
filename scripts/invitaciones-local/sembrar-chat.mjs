// Una clienta con chats en XPEAK, para probar «Enviar al DJ» en local. Deja su sesión en datos/chat.json.
import fs from 'node:fs';import crypto from 'node:crypto';import pg from 'pg';
const K=JSON.parse(fs.readFileSync(new URL('datos/claves.json',import.meta.url)));const sql=new pg.Client(K.URL_BD);await sql.connect();
const id=n=>`00000000-0000-4000-8000-0000000000${n}`,yo=id('a1'),b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const c=`${b64({alg:'HS256',typ:'JWT'})}.${b64({role:'authenticated',sub:yo,email:'marta@ejemplo.invalid',exp:4102444800})}`;
const token=`${c}.${crypto.createHmac('sha256','secreto-local-de-pruebas-con-mas-de-32-caracteres').update(c).digest('base64url')}`;
await sql.query('truncate profiles, conversations, messages, blocked_users');
const F=[['a1','Marta','pending'],['b1','Foto Lumen','media'],['b2','DJ Nova','dj'],['b3','Disco Móvil Sierra','disco-movil'],['b4','DJ Vetado','dj'],['b5','DJ Cerrado','dj'],['b6','Otra clienta','pending'],['b7','DJ Ajeno','dj'],['b8','Los del Patio','grupo-musical'],['b9','Magia Berta','mago'],['c1','DJ Borrado','dj']];
for(const [n,nombre,rol] of F)await sql.query('insert into profiles(user_id,display_name,role) values($1,$2,$3)',[id(n),nombre,rol]);
await sql.query("insert into profiles(user_id,display_name,role) values('b8c47c26-33bd-41d7-a869-ba6fa2d22667','XPEAK EVENTOS','dj')");
let t=0;for(const o of ['b1','b2','b3','b4','b5','b6','b8','b9','c1','b8c47c26-33bd-41d7-a869-ba6fa2d22667']){const x=o.length>2?o:id(o),[a,b]=t%2?[yo,x]:[x,yo];
  await sql.query(`insert into conversations(participant_a,participant_b,last_message_at,deleted_by_a,deleted_by_b) values($1,$2,now()-($3||' min')::interval,$4,$5)`,[a,b,++t,o==='c1'&&a===yo,o==='c1'&&b===yo])}
await sql.query('insert into conversations(participant_a,participant_b) values($1,$2)',[id('b6'),id('b7')]);
await sql.query('insert into blocked_users(blocker_id,blocked_id) values($1,$2),($3,$1)',[yo,id('b4'),id('b5')]);
const sesion={access_token:token,refresh_token:'local',token_type:'bearer',expires_in:3600,expires_at:4102444800,user:{id:yo,aud:'authenticated',role:'authenticated',email:'marta@ejemplo.invalid',app_metadata:{},user_metadata:{}}};
fs.writeFileSync(new URL('datos/chat.json',import.meta.url),JSON.stringify({clave:'sb-127-auth-token',sesion}));console.log('chat listo');await sql.end();
