// Reparto de los globos según las letras del nombre.
import { chromium } from 'playwright';
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:1400,height:760}});
await p.goto('http://localhost:5173/invitaciones?interno=1');await p.waitForSelector('.tpls');
console.log(await p.evaluate(async()=>{const m=await import('/src/invitaciones/plantillas/index.ts');const {hacerPieza}=await import('/src/invitaciones/pieza.ts');const T=m.PLANTILLA.globos;
 const o=document.createElement('div');o.className='iv';o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#fff;display:grid;grid-template-columns:repeat(6,215px);gap:8px;align-content:start';document.body.append(o);const r=[];
 for(const nombre of ['Ana','Hugo','Lucía','Martín','Martina','Leonardo','Alejandra','Maximilian','Maximiliana','Maximilianos']){const w=document.createElement('div');w.innerHTML=`<div class="cov t-globos"><style>${T.css}</style><div class="c">${T.html(hacerPieza({tipo:'Cumpleaños',nombre,edad:'40',fecha:'2027-09-29',hora:'20:30',lugar:'x',mensaje:'',acompanantes:true},false))}</div></div>`;o.append(w);
  await document.fonts.ready;const c=w.querySelector('.cov').getBoundingClientRect(),g=[...w.querySelectorAll('.g')].map(e=>e.getBoundingClientRect());const filas=[];let y=-99;for(const q of g){if(q.top-y>q.height*.6){filas.push(0);y=q.top}filas[filas.length-1]++}
  r.push(nombre+' '+filas.join('+')+(g.some(q=>q.left<c.left||q.right>c.right)?' SE SALE':''))}return r}));
await p.screenshot({path:new URL('../capturas/globos.png',import.meta.url).pathname});await b.close();
