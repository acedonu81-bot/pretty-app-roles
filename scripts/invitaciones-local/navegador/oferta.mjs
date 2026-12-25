import { chromium } from 'playwright';
const S=new URL('../capturas',import.meta.url).pathname,W='http://localhost:5173';
const f=new Date(Date.now()+25*864e5).toISOString().slice(0,10);
const b=await chromium.launch({channel:'chrome'});setTimeout(()=>{console.log('TOPE');process.exit(1)},80000);
const ok=(t,v,x)=>console.log(v?'ok ':'MAL',t,v?'':JSON.stringify(x)??'');
const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','content-type':'application/json'};
async function pedir(resp,n){
  const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(9000);const pe=[];p.on('pageerror',e=>pe.push(e.message));
  let mandado=null;await p.route('**/functions/v1/particular-solicitud',r=>{if(r.request().method()==='OPTIONS')return r.fulfill({status:200,headers:H});mandado=r.request().postDataJSON();return r.fulfill({status:200,headers:H,body:JSON.stringify(resp)})});
  await p.goto(W+'/pedir?interno=1');await p.waitForSelector('[data-campo]');try{await p.getByRole('button',{name:'Rechazar'}).click({timeout:3000})}catch{}
  const llena=async()=>{for(const [k,v] of [['service','DJ'],['eventType','Cumpleaños'],['location','Madrid'],['date',f],['personas','40'],['name','Marta Ruiz'],['email','prueba@ejemplo.invalid'],['desde','21:00'],['hasta','02:00'],['horario','21:00']]){
    const e=p.locator(`[data-campo="${k}"]`).first();if(!(await e.isVisible().catch(()=>false)))continue;const dentro=e;const tag=await e.evaluate(x=>x.tagName);
    if(tag==='SELECT'){const o=await e.locator('option').allTextContents();const i=o.findIndex(x=>x.includes(v));await e.selectOption({index:i>0?i:2})}else if(tag==='INPUT'||tag==='TEXTAREA')await e.fill(v);else{const x=e.locator('input,select').first();if(await x.count())await x.evaluate(x=>x.tagName)==='SELECT'?await x.selectOption({index:2}):await x.fill(v)}}};
  await p.locator('form').getByRole('button',{name:'DJ',exact:true}).click();
  for(let i=0;i<4&&!mandado;i++){await llena();const bt=p.locator('form button[type=submit]');await bt.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(700);if(await p.getByText('Último paso: ¿dónde').isVisible().catch(()=>0)){const f=p.locator('form');await f.locator('input[autocomplete=name], input[placeholder*=ombre], input[type=text]:not([name=website])').first().fill('Marta Ruiz');await f.locator('input[type=email]').fill('prueba@ejemplo.invalid')}}
  await p.waitForTimeout(1500);await p.screenshot({path:`${S}/of-${n}.png`});
  if(!mandado)console.log('no enviado:',await p.locator('form').innerText().catch(()=>''));
  return{c,p,pe,mandado};
}
const x=await pedir({ok:true,verificar:true},'verif');ok('se envía',!!x.mandado);ok('sin confirmar correo no hay oferta',!(await x.p.getByText('¿Ya tienes las invitaciones?').isVisible()));
const y=await pedir({ok:true,enviadas:3},'env');const h=y.p.getByText('¿Ya tienes las invitaciones?');ok('enviada: sale la oferta',await h.isVisible());await h.scrollIntoViewIfNeeded().catch(()=>{});await y.p.screenshot({path:`${S}/of-env.png`});
await y.p.getByRole('link',{name:'Crear mi invitación'}).click();await y.p.waitForSelector('.pick');
ok('datos volcados',await y.p.getByLabel('Fecha').inputValue()===f&&await y.p.getByLabel('Lugar').inputValue()==='Madrid',[await y.p.getByLabel('Fecha').inputValue(),await y.p.getByLabel('Lugar').inputValue()]);
ok('sin errores',!x.pe.length&&!y.pe.length,[x.pe,y.pe]);
const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(9000);
for(const serv of ['DJ','Organización completa']){}
await p.route('**/functions/v1/particular-solicitud',r=>r.request().method()==='OPTIONS'?r.fulfill({status:200,headers:H}):r.fulfill({status:200,headers:H,body:JSON.stringify({ok:true,enviadas:3,servicio:'DJ'})}));
await p.goto(W+'/solicitud-confirmada?t=abc&interno=1');await p.waitForSelector('text=Solicitud enviada');ok('confirmada: sale la oferta',await p.waitForSelector('text=¿Ya tienes las invitaciones?',{timeout:6000}).then(()=>1,()=>0));
await p.waitForTimeout(800);await p.screenshot({path:`${S}/of-conf.png`,fullPage:true});
await p.getByRole('button',{name:'Ahora no'}).click();await p.reload();await p.waitForSelector('text=Solicitud enviada');await p.waitForTimeout(1500);ok('«Ahora no» la esconde',!(await p.getByText('¿Ya tienes las invitaciones?').isVisible()));
await b.close();process.exit(0);
