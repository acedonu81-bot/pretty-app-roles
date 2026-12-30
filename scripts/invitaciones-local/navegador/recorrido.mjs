import fs from 'node:fs';
import { chromium } from 'playwright';
const S=new URL('../capturas',import.meta.url).pathname,W='http://localhost:5173',C=new URL('../correos/',import.meta.url).pathname;
const dia=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
const b=await chromium.launch({channel:'chrome'});
const ok=(t,v,x)=>console.log(v?'ok ':'MAL',t,v?'':JSON.stringify(x)??'');
async function recorrido(w,h,n){
  const T=n+' ';
  const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',acceptDownloads:true,extraHTTPHeaders:{}});
  await c.addInitScript(()=>{try{localStorage.setItem('xpeak-cookie-consent',localStorage.getItem('xpeak_cookie_consent')??'')}catch{}});
  const fuera=[],err=[];
  c.on('request',r=>{const u=new URL(r.url());if(!/localhost|127\.0\.0\.1/.test(u.hostname)&&!/^(blob|data):/.test(r.url())){const pg=r.frame()?.page()?.url?.()??'';fuera.push([new URL(pg||'http://x').pathname,u.hostname])}});
  const p=await c.newPage();const oye=p=>{p.on('console',m=>m.type()==='error'&&err.push(m.text().slice(0,250)));p.on('response',r=>r.status()>=400&&err.push(r.status()+' '+r.url().slice(0,120)));p.on('pageerror',e=>err.push('PE '+e.message))};oye(p);
  const ancho=async t=>{const a=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(T+t+' sin desbordar',a<=0,a)};
  const foto=(t,full=true,q=p)=>q.screenshot({path:`${S}/e-${n}-${t}.png`,fullPage:full});
  await p.goto(W+'/invitaciones?interno=1');await p.waitForSelector('.tpls');await ancho('portada');
  const r=p.getByRole('button',{name:'Rechazar'});try{await r.click({timeout:4000})}catch{}
  // pago sin borrador → crear
  await p.goto(W+'/invitaciones/ultimo-paso');await p.waitForURL('**/crear');ok(T+'pago sin datos vuelve a crear',true);
  await p.goto(W+'/invitaciones');await p.locator('.tpls button',{hasText:'Globo gigante'}).click();await p.waitForURL('**/crear');
  await p.waitForSelector('.pick');ok(T+'entra con el diseño elegido',(await p.locator('.pick button.on > span').innerText())==='Globo gigante');
  await p.getByRole('button',{name:'Continuar'}).click();
  ok(T+'avisa de lo que falta',(await p.locator('#inv-fallo').innerText()).length>5);ok(T+'lleva al campo',await p.waitForFunction(()=>document.activeElement?.dataset.campo==='nombre',null,{timeout:1000}).then(()=>1,()=>0),await p.evaluate(()=>document.activeElement?.outerHTML.slice(0,80)));
  await p.getByLabel('Nombre',{exact:true}).fill('Lucía');await p.getByLabel('Años que cumple').fill('40');
  await p.getByLabel('Fecha').fill(dia(30));await p.getByLabel('Hora').fill('20:30');await p.getByLabel('Lugar').fill('Finca El Olivar, Calle Mayor 3, Madrid');
  await p.getByLabel(/Mensaje/).fill('Trae ganas de bailar.\nHay aparcamiento.');
  await ancho('crear');await foto('crear');
  if(n!=='d'){await p.getByRole('button',{name:'Ver',exact:true}).click();await p.waitForTimeout(300);await foto('ver',false);await p.getByRole('button',{name:'Editar'}).click()}
  await p.reload();await p.waitForSelector('.pick');ok(T+'recargar no pierde nada',await p.getByLabel('Nombre',{exact:true}).inputValue()==='Lucía');
  await p.getByRole('button',{name:'Continuar'}).click();await p.waitForURL('**/ultimo-paso');
  if(process.env.COBRAR){
  await p.waitForSelector('text=Último paso');ok(T+'casilla sin marcar',!(await p.getByRole('checkbox').isChecked()));
  await p.getByRole('button',{name:/Pagar/}).click();ok(T+'pide correo',/correo/i.test(await p.getByRole('alert').first().innerText()));
  await p.getByLabel('Tu correo').fill(`prueba-${n}@ejemplo.invalid`);
  await p.getByRole('button',{name:/Pagar/}).click();ok(T+'pide aceptar',/casilla/i.test(await p.getByRole('alert').first().innerText()));
  await p.getByRole('checkbox').check();await ancho('pago');await foto('pago');
  await p.getByRole('button',{name:/Pagar/}).click();await p.waitForURL('**/pagar/**',{timeout:15000});
  await p.locator('#cancelar').click();await p.waitForURL('**cancelado=1**');ok(T+'cancelar lo dice',await p.getByText('No se ha cobrado nada').isVisible().catch(()=>0)||await p.waitForSelector('text=No se ha cobrado nada',{timeout:5000}).then(()=>1));
  await p.getByRole('checkbox').check();await p.getByRole('button',{name:/Pagar/}).click();await p.waitForURL('**/pagar/**');
  await p.locator('#pagar').click();await p.waitForURL('**/mis-invitaciones**',{timeout:25000});
  }else{
  await p.waitForSelector('text=Último paso');ok(T+'sin casilla ni precio',await p.getByRole('checkbox').count()===0&&!/€|tarjeta|pag(o|ar)/i.test(await p.locator('main').innerText()),await p.locator('main').innerText());
  const crear=p.getByRole('button',{name:'Crear mi invitación'});await crear.click();ok(T+'pide correo',/correo/i.test(await p.getByRole('alert').first().innerText()));
  await p.getByLabel('Tu correo').fill(`prueba-${n}@ejemplo.invalid`);await ancho('último paso');await foto('ultimo');
  await crear.click();await p.waitForURL('**/mis-invitaciones**',{timeout:25000});
  }
  await p.waitForSelector('.cuenta',{timeout:15000});
  ok(T+'barra limpia',!/[?#]/.test(p.url()),p.url());await ancho('panel');await foto('panel0');
  ok(T+'borrador olvidado',!(await p.evaluate(()=>localStorage.getItem('xpeak_invitacion'))));
  const enlace=await p.getByRole('link',{name:'Ver invitación',exact:true}).getAttribute('href');
  // invitados
  const invit=async(nom,viene,extra)=>{
    const ci=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});const q=await ci.newPage();oye(q);
    ci.on('request',r=>{const u=new URL(r.url());if(!/localhost|127\.0\.0\.1/.test(u.hostname)&&!/^(blob|data):/.test(r.url()))fuera.push(['/i',u.hostname])});
    await q.goto(enlace);await q.waitForSelector('.inv');await q.waitForTimeout(1500);
    if(nom==='Marta Ruiz'){await foto('invitado',true,q);const a=await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(T+'invitado sin desbordar',a<=0,a);
      ok(T+'título de la pestaña',await q.title()==='Lucía cumple 40',await q.title());ok(T+'cookies ninguna',(await ci.cookies()).length===0);
      const [d]=await Promise.all([q.waitForEvent('download'),q.getByRole('button',{name:/calendario/}).click()]);ok(T+'calendario',/DTSTART/.test(fs.readFileSync(await d.path(),'utf8')));}
    await q.getByLabel('Tu nombre').fill(nom);for(let i=0;i<extra;i++)await q.getByLabel('Añadir uno').click();
    await q.getByRole('button',{name:viene?'Sí, voy':'No puedo ir'}).click();
    await q.waitForSelector(viene?'text=Te esperamos':'text=Gracias por avisar',{timeout:8000});
    if(nom==='Marta Ruiz'){await q.reload();await q.waitForSelector('text=Te esperamos');ok(T+'al volver recuerda su respuesta',true);
      await q.getByRole('button',{name:'Cambiar mi respuesta'}).click();await q.waitForTimeout(1300);await q.getByLabel('Quitar uno').click();await q.getByRole('button',{name:'Sí, voy'}).click();await q.waitForSelector('text=y 1 más')}
    return [ci,q];
  };
  const cifras=()=>p.evaluate(()=>[document.querySelector('.grande b'),...[...document.querySelectorAll('.filtro b')].slice(1)].map(x=>x?.innerText).join());
  const ajuste=async t=>{await p.getByRole('button',{name:'Ajustes'}).click();await p.locator('dialog .fila',{hasText:t}).click()};
  const [ci,q]=await invit('Marta Ruiz',true,2);await (await invit('Pablo',false,0))[0].close();
  await p.reload();await p.waitForSelector('.li');ok(T+'cuentas: 2 personas, 1 sí, 1 no',await cifras()==='2,1,1',await cifras());await foto('panel');await ancho('panel lleno');
  const [csv]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Descargar lista'}).click()]);ok(T+'csv',/Marta Ruiz/.test(fs.readFileSync(await csv.path(),'utf8')));
  // editar
  await p.getByRole('button',{name:'Cambiar datos'}).click();await p.waitForSelector('.pick');await p.getByLabel('Hora').fill('21:15');await p.getByRole('button',{name:'Arcade'}).click();await foto('editar',false);if(n!=='d'){await p.getByRole('button',{name:'Ver',exact:true}).click();ok(T+'editar se puede ver',await p.locator('.phone .t-arcade').isVisible())}
  await p.getByRole('button',{name:'Guardar',exact:true}).click();await p.waitForSelector('.cuenta');await q.reload();await q.waitForSelector('.t-arcade');ok(T+'el invitado ve el cambio',(await q.locator('.inv').innerText()).includes('21:15'));
  // desactivar
  await ajuste('Desactivar');await p.waitForSelector('text=nadie puede abrirla');await q.reload();ok(T+'desactivada no se abre',await q.waitForSelector('text=ya no está disponible',{timeout:8000}).then(()=>1,()=>0));
  await p.getByRole('button',{name:'Activar'}).click();await p.waitForSelector('.enviar');
  // quitar
  await p.getByLabel('Quitar a Pablo').click();await p.getByRole('button',{name:'Cancelar'}).click();ok(T+'cancelar no quita',await p.locator('.li').count()===2);
  await p.getByLabel('Quitar a Pablo').click();await p.getByRole('button',{name:'Quitar de la lista'}).click();await p.waitForFunction(()=>document.querySelectorAll('.li').length===1);ok(T+'quitar cuadra las cifras',await cifras()==='2,1,0',await cifras());
  await p.getByRole('button',{name:/^No pueden/}).click();ok(T+'filtro vacío lo dice',await p.getByText('Nadie por ahora').isVisible());await p.getByRole('button',{name:/^Todos/}).click();
  // correo en otro navegador y anular
  const jm=fs.readdirSync(C).filter(x=>x.includes('invitacion_lista')).sort().map(x=>fs.readFileSync(C+x,'utf8')).filter(t=>t.includes(`prueba-${n}@`)).pop()??'';
  const m=/#t=([\w.-]+)/.exec(jm);ok(T+'correo con la llave',!!m);
  const c3=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});const p3=await c3.newPage();oye(p3);
  await p3.goto(W+'/mis-invitaciones#t='+m[1]);ok(T+'el correo abre el panel',await p3.waitForSelector('.cuenta',{timeout:8000}).then(()=>1,()=>0));ok(T+'sin llave en la barra',!p3.url().includes('#t'));
  await ajuste('Cerrar los accesos');await p.getByRole('button',{name:'Cerrar los accesos',exact:true}).click();await p.waitForTimeout(1500);await p.waitForSelector('.cuenta');
  await p3.reload();ok(T+'el enlace viejo deja de valer',await p3.waitForSelector('text=Enviarme el enlace',{timeout:8000}).then(()=>1,()=>0));await foto('entrar',true,p3);
  await p.reload();ok(T+'y aquí sigue dentro',await p.waitForSelector('.cuenta',{timeout:8000}).then(()=>1,()=>0));
  await ajuste('Borrar para siempre');await p.getByRole('button',{name:'Borrar la invitación'}).click();ok(T+'borrada',await p.waitForSelector('text=Enviarme el enlace',{timeout:8000}).then(()=>1,()=>0));
  await p.goto(W+'/condiciones-invitaciones');await p.waitForSelector('.legal');await ancho('condiciones');await foto('cond');
  const priv=fuera.filter(([a])=>/^\/(i$|i\/|mis-inv|invitaciones\/listo)/.test(a));ok(T+'parte privada sin peticiones fuera',priv.length===0,priv);
  console.log(n,'errores consola',[...new Set(err)]);
}
setTimeout(()=>{console.log('TOPE');process.exit(1)},75000);
const t0=Date.now();
const TODO={m:[390,844],d:[1280,900],s:[360,640]},pide=process.argv.slice(2);
const res=await Promise.allSettled((pide.length?pide:Object.keys(TODO)).map(k=>recorrido(...TODO[k],k)));
res.forEach((r,i)=>r.status==='rejected'&&console.log('ROTO',i,r.reason.message.slice(0,700)));
console.log((Date.now()-t0)/1000,'s');
process.exit(0);
