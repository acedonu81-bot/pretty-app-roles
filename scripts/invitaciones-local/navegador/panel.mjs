// Capturas del panel con los datos de sembrar.mjs. Uso: node navegador/panel.mjs [ancho] [plantilla,plantilla]
import { chromium } from 'playwright';import fs from 'node:fs';
const S=new URL('../capturas/',import.meta.url).pathname,M=JSON.parse(fs.readFileSync(new URL('../datos/muestra.json',import.meta.url)));
const w=+(process.argv[2]??390),ids=process.argv[3]?.split(',')??Object.keys(M);setTimeout(()=>{console.log('TOPE');process.exit(1)},50000);
const b=await chromium.launch({channel:'chrome'});
await Promise.all(ids.map(async id=>{const c=await b.newContext({viewport:{width:w,height:w<700?760:900},deviceScaleFactor:w<700?2:1,isMobile:w<700,hasTouch:w<700});const p=await c.newPage();p.on('pageerror',e=>console.log(id,'PE',e.message));p.on('console',m=>m.type()==='error'&&console.log(id,m.text().slice(0,200)));
await p.goto('http://localhost:5173/mis-invitaciones#t='+M[id].llave);await p.waitForSelector('.cuenta');await p.waitForTimeout(1200);
const r=await p.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,peq:[...document.querySelectorAll('.pan a,.pan button')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.height<44||q.width<44)}).map(e=>e.className+':'+(e.innerText||e.ariaLabel)).join('|')}));if(r.x>0||r.peq)console.log(id,JSON.stringify(r));
await p.screenshot({path:S+`pn-${w}-${id}.png`});
if(id===ids[0]){await p.screenshot({path:S+`pn-${w}-entero.png`,fullPage:true});await p.getByRole('button',{name:'Ajustes'}).click();await p.waitForTimeout(400);await p.screenshot({path:S+`pn-${w}-ajustes.png`});await p.getByRole('button',{name:'Cerrar',exact:true}).click();
await p.getByRole('button',{name:'Cambiar datos'}).click();await p.waitForSelector('.pick');await p.waitForTimeout(500);await p.screenshot({path:S+`pn-${w}-editar.png`})}
}));process.exit(0);
