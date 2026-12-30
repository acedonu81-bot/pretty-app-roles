// Canciones de punta a punta: invitados, panel y DJ. Uso: node navegador/canciones.mjs [ancho] [diseño]
import { chromium } from 'playwright';import fs from 'node:fs';
const S=new URL('../capturas/',import.meta.url).pathname,M=JSON.parse(fs.readFileSync(new URL('../datos/muestra.json',import.meta.url))),W='http://localhost:5173';
const w=+(process.argv[2]??390),id=process.argv[3]??'espejos';let mal=0;setTimeout(()=>{console.log('TOPE');process.exit(1)},55000);
const ok=(t,v,x)=>{if(!v){mal++;console.log('MAL',w,id,t,JSON.stringify(x)?.slice(0,300)??'')}};
const b=await chromium.launch({channel:'chrome'}),fuera=[],err=[];
const abre=async(url,sel)=>{const c=await b.newContext({viewport:{width:w,height:w<700?664:900},deviceScaleFactor:w<700?2:1,isMobile:w<700,hasTouch:w<700,serviceWorkers:'block'});await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:W});
  c.on('request',r=>{const h=new URL(r.url()).hostname;if(!/localhost|127\.0\.0\.1/.test(h)&&!/^(blob|data):/.test(r.url()))fuera.push(h)});
  const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text().slice(0,160)));await p.goto(W+url);await p.waitForSelector(sel);return p};
const sano=async(p,t)=>{const r=await p.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,peq:[...document.querySelectorAll('.pan a,.pan button,.pide button,.pide input,dialog button,dialog a')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.height<44||q.width<44)&&!e.closest('p')}).map(e=>e.className+':'+(e.innerText||e.ariaLabel)).join('|')}));ok(t+' sin desbordar',r.x<=0,r.x);ok(t+' botones cómodos',!r.peq,r.peq)};
const foto=(p,t,full=true)=>p.screenshot({path:`${S}ca-${w}-${id}-${t}.png`,fullPage:full});
const f=M[id];
// invitada nueva
const g=await abre('/i/'+f.codigo,'.inv');await g.waitForTimeout(1400);ok('sin responder no salen',await g.locator('.pide').count()===0);
await g.getByLabel('Tu nombre').fill('Laura');await g.getByRole('button',{name:'Sí, voy'}).click();await g.waitForSelector('.pide');
const busca=async(q,t)=>{await g.getByLabel('Buscar una canción').fill(q);await g.locator('.halla .cl',{hasText:t}).first().click();await g.locator('.av',{hasText:'lista'}).waitFor()};
await busca('dancing queen','ABBA');await busca('potra salbaje','Isabel Aaiún');
await g.getByLabel('Buscar una canción').fill('berghain');await g.locator('.halla b',{hasText:'Berghain'}).first().waitFor();await g.locator('.pide').scrollIntoViewIfNeeded();await foto(g,'busca',false);await sano(g,'buscando');
await g.getByLabel('Buscar una canción').fill('La canción del pueblo');await g.locator('.halla .cl',{hasText:'tal como'}).click();await g.waitForSelector('text=Ya has pedido tus 3');
ok('con tres, sin buscador',await g.locator('.pq').count()===0);await g.getByLabel('Quitar La canción del pueblo').click();await g.waitForSelector('text=Te queda una');await sano(g,'invitada');await foto(g,'invitado');
await g.reload();await g.waitForSelector('.pide .cl');ok('al volver siguen',await g.locator('.pide .cl').count()===2);
// invitado que vota
const h=await abre('/i/'+f.codigo,'.inv');await h.waitForTimeout(1400);await h.getByLabel('Tu nombre').fill('Pablo');await h.getByRole('button',{name:'Sí, voy'}).click();await h.waitForSelector('.pide .vt');
await h.getByLabel(/^Votar Potra Salvaje/).click();await h.waitForSelector('.vt[aria-pressed=true]');ok('voto cuenta',(await h.getByLabel(/^Votar Potra Salvaje/).innerText()).trim()==='2');
await h.getByRole('button',{name:'Cambiar mi respuesta'}).click();await h.waitForTimeout(1300);await h.getByRole('button',{name:'No puedo ir'}).click();await h.waitForSelector('text=Gracias por avisar');ok('si al final no va, no salen',await h.locator('.pide').count()===0);
// panel
const p=await abre('/mis-invitaciones#t='+f.llave,'.cuenta');await p.locator('.pest button',{hasText:/Canciones/}).click();await p.waitForSelector('.hoja .cl');ok('dice quién la pide',await p.getByText('La pide Laura').count()===2);
ok('cuenta en la pestaña',(await p.locator('.pest b').nth(1).innerText())==='2');await sano(p,'panel');await foto(p,'panel');
await p.locator('.hoja .cl',{hasText:'Dancing Queen'}).click();await p.waitForTimeout(400);await sano(p,'hoja');await foto(p,'hoja',false);await p.locator('.fila',{hasText:'El DJ la verá arriba'}).click();await p.waitForSelector('.fij');
await p.getByLabel('Lo que no debe sonar').fill('Himnos de fútbol');await p.locator('.veto button').click();await p.waitForSelector('.chips li');
await p.getByLabel('Buscar una canción').fill('cumpleaños feliz');await p.locator('.halla .cl',{hasText:'Parchís'}).first().click();await p.waitForFunction(()=>document.querySelectorAll('.fij').length===2);
await p.waitForTimeout(2800);await p.getByRole('button',{name:'Enviar las canciones al DJ'}).click();const a=p.locator('dialog a.fila',{hasText:'WhatsApp'});await a.waitFor();const wa=decodeURIComponent(await a.getAttribute('href')),url=/\/canciones\/[\w-]{22}$/.exec(wa)?.[0];ok('WhatsApp con el enlace',!!url,wa);await p.waitForTimeout(400);await sano(p,'enviar');await foto(p,'enviar',false);
await p.locator('dialog .fila',{hasText:'Copiar'}).click();await p.waitForSelector('.toast.on');await p.getByLabel('Cerrar',{exact:true}).click();
// DJ
const d=await abre(url,'.dj');const T=await d.locator('.dj').innerText();ok('el DJ lo ve todo',/Tiene que sonar[\s\S]*Dancing Queen[\s\S]*Que no suene[\s\S]*Himnos de fútbol[\s\S]*Las más pedidas[\s\S]*Potra Salvaje/.test(T)&&!/Laura/.test(T),T);
await d.locator('.cl',{hasText:'Potra'}).click();await d.reload();await d.waitForSelector('.sono');ok('recuerda la puesta',true);await d.getByLabel('Copiar la lista').click();await d.waitForSelector('.toast.on');ok('copia la lista',/ABBA - Dancing Queen/.test(await d.evaluate(()=>navigator.clipboard.readText()).catch(e=>String(e))));
await d.waitForTimeout(2900);await sano(d,'dj');await foto(d,'dj');
await p.getByRole('switch').click();await p.waitForSelector('text=solo puedes ponerlas tú');await g.reload();await g.waitForSelector('text=ya está cerrada');ok('cerrada: sin buscador',await g.locator('.pq').count()===0);await p.getByRole('switch').click();await p.waitForSelector('text=cerrar la lista');
ok('nada sale a otros sitios',!fuera.length,[...new Set(fuera)]);ok('sin errores',!err.length,err);
console.log(w,id,mal?mal+' MAL':'TODO BIEN');process.exit(mal?1:0);
