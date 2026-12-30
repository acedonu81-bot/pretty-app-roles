// Mandar la lista de canciones por el chat de XPEAK. Antes: sembrar.mjs y sembrar-chat.mjs. Uso: node navegador/chat.mjs [ancho] [diseño]
import { chromium } from 'playwright';import fs from 'node:fs';import pg from 'pg';
const lee=f=>JSON.parse(fs.readFileSync(new URL('../datos/'+f,import.meta.url)));const S=new URL('../capturas/',import.meta.url).pathname,M=lee('muestra.json'),C=lee('chat.json'),K=lee('claves.json'),W='http://localhost:5173';
const w=+(process.argv[2]??390),id=process.argv[3]??'papel';let mal=0;setTimeout(()=>{console.log('TOPE');process.exit(1)},55000);
const ok=(t,v,x)=>{if(!v){mal++;console.log('MAL',w,id,t,JSON.stringify(x)?.slice(0,400)??'')}};const sql=new pg.Client(K.URL_BD);await sql.connect();const n=async(q,p)=>(await sql.query(q,p)).rows;
const b=await chromium.launch({channel:'chrome'}),fuera=[],err=[],correos=[];
const abre=async(sesion,url='/mis-invitaciones#t='+M[id].llave)=>{const c=await b.newContext({viewport:{width:w,height:w<700?664:900},deviceScaleFactor:w<700?2:1,isMobile:w<700,hasTouch:w<700,serviceWorkers:'block'});
  if(sesion)await c.addInitScript(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[C.clave,sesion]);
  await c.route('**/functions/v1/send-email',r=>{if(r.request().method()==='POST')correos.push(r.request().postDataJSON());return r.fulfill({json:{ok:true},headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'}})});
  c.on('request',r=>{const h=new URL(r.url()).hostname;if(!/localhost|127\.0\.0\.1/.test(h)&&!/^(blob|data):/.test(r.url()))fuera.push(h)});
  const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text().slice(0,160)));await p.goto(W+url);await p.waitForSelector('.cuenta');return p};
const hoja=async p=>{await p.locator('.pest button',{hasText:/Canci/}).click();await p.getByLabel('Buscar una canción').fill('dancing queen');await p.locator('.halla .cl',{hasText:'ABBA'}).first().click();await p.waitForSelector('.fij');await p.waitForTimeout(2800);await p.getByRole('button',{name:'Enviar las canciones al DJ'}).click();await p.locator('dialog .fila',{hasText:'Por WhatsApp'}).waitFor()};
const sano=async(p,t)=>{const r=await p.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,peq:[...document.querySelectorAll('dialog button,dialog a')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.height<44||q.width<44)}).map(e=>e.innerText||e.ariaLabel).join('|')}));ok(t+' sin desbordar',r.x<=0,r.x);ok(t+' botones cómodos',!r.peq,r.peq)};
const foto=(p,t)=>p.screenshot({path:`${S}chat-${w}-${id}-${t}.png`});

// sin entrar en su cuenta
const a=await abre(null);await hoja(a);const e=a.locator('dialog a.fila',{hasText:'Por el chat de XPEAK'});
ok('sin cuenta: a entrar y volver',/^\/auth\?mode=login&acceso=1&redirect=%2Fmis-invitaciones%3Fdj%3D1$/.test(await e.getAttribute('href')),await e.getAttribute('href'));await a.waitForTimeout(400);await sano(a,'sin cuenta');await foto(a,'sin-cuenta');
ok('sin cuenta no se carga el chat',!(await a.evaluate(()=>performance.getEntriesByType('resource').some(r=>/chatXpeak/.test(r.name)))));
// una sesión que ya no vale
const v=await abre({...C.sesion,access_token:C.sesion.access_token.slice(0,-3)+'AAA'});await hoja(v);await v.locator('dialog a.fila',{hasText:'Entra en tu cuenta'}).waitFor();err.length=0;
// con su cuenta
const p=await abre(C.sesion);await hoja(p);await p.waitForSelector('.chats .fila');await p.waitForTimeout(400);await sano(p,'lista');await foto(p,'lista');
if(await p.getByRole('button',{name:/^Ver los/}).count())await p.getByRole('button',{name:/^Ver los/}).click();
const nombres=await p.locator('.chats .fila b').allInnerTexts();
ok('solo profesionales suyos, primero los de música',nombres.join()==='DJ Nova,Disco Móvil Sierra,DJ Cerrado,Los del Patio,Foto Lumen,Magia Berta',nombres);
await p.locator('.chats .fila',{hasText:'DJ Nova'}).click();ok('antes de enviar se ve el mensaje',/Te mando las canciones para la fiesta/.test(await p.locator('.globo').innerText()));ok('y aún no ha salido nada',(await n('select 1 from messages')).length===0);await sano(p,'confirmar');await foto(p,'confirmar');
await p.getByRole('button',{name:'Enviar a DJ Nova'}).dblclick();await p.waitForSelector('text=ya la tiene en su chat');await p.waitForTimeout(700);await sano(p,'enviada');await foto(p,'enviada');
const m=await n(`select m.content,m.sender_id,m.conversation_id,c.last_message_at>now()-interval '20 s' reciente,'00000000-0000-4000-8000-0000000000b2' in (c.participant_a::text,c.participant_b::text) suyo from messages m join conversations c on c.id=m.conversation_id`);
const cod=(await n('select codigo_dj from invitaciones where codigo=$1',[M[id].codigo]))[0].codigo_dj;
ok('un solo mensaje, a quien toca y firmado por ella',m.length===1&&m[0].suyo&&m[0].reciente&&m[0].sender_id===C.sesion.user.id&&m[0].content.endsWith(`\n${W}/canciones/${cod}`),m);
ok('un aviso por correo',correos.length===1&&correos[0].type==='new_message'&&correos[0].data.user_id.endsWith('b2'),correos);
ok('enlace al chat',(await p.locator('dialog a.btn').getAttribute('href'))==='/dashboard?view=messages&con=00000000-0000-4000-8000-0000000000b2');
await p.getByRole('button',{name:'Volver'}).click();ok('queda marcada',await p.locator('.chats .fila',{hasText:'DJ Nova'}).getByText('Ya se la has mandado').count()===1);
// si el servidor lo rechaza
await p.route('**/rest/v1/messages*',r=>r.request().method()==='POST'?r.fulfill({status:403,json:{message:'no'},headers:{'access-control-allow-origin':'*'}}):r.continue());
await p.locator('.chats .fila',{hasText:'DJ Cerrado'}).click();await p.getByRole('button',{name:'Enviar a DJ Cerrado'}).click();await p.waitForSelector('text=No se ha podido enviar');ok('si no se puede, no dice que sí',(await n('select 1 from messages')).length===1);err.length=0;await p.unroute('**/rest/v1/messages*');
// al volver de entrar en su cuenta
const q=p;await q.goto(W+'/mis-invitaciones?dj=1');await q.waitForSelector('.chats .fila');ok('vuelve con la hoja abierta y limpia la dirección',q.url()===W+'/mis-invitaciones',q.url());ok('recuerda a quién se la mandó',await q.getByText('Ya se la has mandado').count()===1);
ok('nada sale a otros sitios',!fuera.length,[...new Set(fuera)]);ok('sin errores',!err.length,err);
// de «Entra en tu cuenta» a la hoja abierta, pasando por la página de entrar
await q.goto(W+'/auth?mode=login&acceso=1&redirect=%2Fmis-invitaciones%3Fdj%3D1',{waitUntil:'commit'});await q.waitForURL(W+'/mis-invitaciones',{timeout:15000});await q.waitForSelector('.chats .fila');ok('tras entrar vuelve a la lista',await q.locator('dialog').isVisible());
console.log(w,id,mal?mal+' MAL':'CHAT TODO BIEN');process.exit(mal?1:0);
