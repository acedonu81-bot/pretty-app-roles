import { chromium } from 'playwright';
const S=new URL('../capturas',import.meta.url).pathname;setTimeout(()=>process.exit(1),70000);
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:3300,height:1500}});
await p.goto('http://localhost:5173/invitaciones?interno=1');await p.waitForSelector('.tpls');await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{
 const m=await import('/src/invitaciones/plantillas/index.ts');const {hacerPieza}=await import('/src/invitaciones/pieza.ts');
 const casos=[['Cumpleaños','Maximilianoalejandrofernando','100'],['Cumpleaños','María del Carmen Fernández V.','40'],['Evento de empresa','Construcciones y Reformas SL',''],['Cumpleaños','👨‍👩‍👧 Ñ','1']];
 const o=document.createElement('div');o.className='iv';o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fff;display:grid;grid-template-columns:repeat(15,210px);gap:8px;padding:0;align-content:start';
 const mal=[];
 for(const [tipo,nombre,edad] of casos)for(const T of m.TODAS){const w=document.createElement('div');w.innerHTML=`<div class="cov t-${T.id}"><style>${T.css}</style><div class="c">${T.html(hacerPieza({tipo,nombre,edad,fecha:'2027-09-29',hora:'20:30',lugar:'Salón de Celebraciones Los Jardines del Alberche, Calle Mayor 123, San Martín de Valdeiglesias',mensaje:'',acompanantes:true},false))}</div></div>`;o.append(w);w.dataset.q=T.id+' · '+nombre}
 document.body.append(o);await document.fonts.ready;await new Promise(r=>setTimeout(r,1200));
 for(const w of o.children){const c=w.querySelector('.cov').getBoundingClientRect();const t=document.createTreeWalker(w.querySelector('.c'),4);while(t.nextNode()){if(!t.currentNode.textContent.trim())continue;const g=document.createRange();g.selectNodeContents(t.currentNode);const q=g.getBoundingClientRect();if(q.left<c.left-1||q.right>c.right+1||q.bottom>c.bottom+1||q.top<c.top-1)mal.push(w.dataset.q+': '+t.currentNode.textContent.slice(0,40))}}
 return mal});
console.log(r);await p.setViewportSize({width:3300,height:1580});await p.screenshot({path:S+'/largos.png'});await b.close();process.exit(0)
