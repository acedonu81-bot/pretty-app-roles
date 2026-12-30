// Ningún nombre corriente debe partirse a mitad de palabra en los diseños que se ofrecen.
import { chromium } from 'playwright';setTimeout(()=>process.exit(1),55000);
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1300,height:900}});
await p.goto('http://localhost:5173/invitaciones?interno=1');await p.waitForSelector('.tpls');await p.waitForTimeout(1500);
const r=await p.evaluate(async()=>{
 const m=await import('/src/invitaciones/plantillas/index.ts');const {hacerPieza}=await import('/src/invitaciones/pieza.ts');
 const N=['Tu nombre','Gemma','Mamen','Marina','Ramón','Guillermo','Montserrat','Emma','Mónica Moreno','Marco','Omar','Ana','Carmen Gómez','Mohamed','William','Maximiliano','María del Mar','Hermanos Domínguez','Ana y Marcos'];
 const o=document.createElement('div');o.className='iv';o.style.cssText='position:fixed;left:0;top:0;width:390px;z-index:9;padding:0';document.body.append(o);const mal=[];
 for(const T of m.EN_LISTA){o.innerHTML=`<div class="cov t-${T.id}"><style>${T.css}</style><div class="c"></div></div>`;const c=o.querySelector('.c');
  for(const nombre of N){c.innerHTML=T.html(hacerPieza({tipo:'Cumpleaños',nombre,edad:'40',fecha:'2027-09-29',hora:'20:30',lugar:'x',mensaje:'',acompanantes:true},false));await document.fonts.ready;
   const w=document.createTreeWalker(c,4);while(w.nextNode()){const t=w.currentNode;if(!t.textContent.includes(nombre.split(' ')[0]))continue;for(const q of t.textContent.matchAll(/\S+/g)){const g=document.createRange();g.setStart(t,q.index);g.setEnd(t,q.index+q[0].length);if(new Set([...g.getClientRects()].map(x=>Math.round(x.top))).size>1)mal.push(T.id+': '+q[0])}}}}
 return mal});
console.log(r.length?r:'ninguna palabra partida');await b.close();process.exit(0);
