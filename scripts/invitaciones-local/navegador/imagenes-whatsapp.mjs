import { chromium } from 'playwright';
const O=new URL('../../../public/images/invitaciones',import.meta.url).pathname;
const b=await chromium.launch({channel:'chrome'});
const p=await b.newPage({viewport:{width:1200,height:630}});
await p.goto('http://localhost:5173/invitaciones?interno=1');await p.waitForSelector('.tpls');await p.waitForTimeout(3000);
const ids=await p.$$eval('.tpls .cov',e=>e.map(x=>x.className.match(/t-(\w+)/)[1]));
// Sin argumentos, todas; con nombres detrás, solo esas.
const solo=process.argv.slice(2);
for(const id of ids.filter(i=>!solo.length||solo.includes(i))){
  await p.evaluate(async id=>{
    const m=await import('/src/invitaciones/plantillas/index.ts');const {hacerPieza}=await import('/src/invitaciones/pieza.ts');
    const T=m.PLANTILLA[id];document.getElementById('og')?.remove();
    const d={tipo:'Fiesta privada',nombre:'Fiesta',edad:'',fecha:'2027-02-06',hora:'20:30',lugar:'LUGARX',mensaje:'',acompanantes:true};
    const o=document.createElement('div');o.id='og';o.className='iv';
    const bg=getComputedStyle(document.querySelector('.tpls .t-'+id+' .c')).backgroundColor;
    o.style.cssText='position:fixed;inset:0;z-index:2147483647;overflow:hidden;padding:0;background:'+T.tema['--bg'];
    o.innerHTML=`<div class="cov t-${id}" style="position:absolute;left:90px;top:-60px;width:430px;rotate:-5deg;box-shadow:0 20px 60px #0006"><style>${T.css}</style><div class="c">${T.html(hacerPieza(d,false))}</div></div><p style="position:absolute;left:600px;right:20px;top:0;bottom:0;display:flex;align-items:center;margin:0;color:${T.tema['--ink']};font:${T.tema['--nf']};font-size:${id==='arcade'?56:id==='cabina'?84:104}px;line-height:1.2">¿Vienes?</p>`;
    document.body.append(o);
    const w=document.createTreeWalker(o.querySelector('.c'),4);const n=[];while(w.nextNode())n.push(w.currentNode);
    for(const x of n){const t=x.textContent.trim();
      if(id==='cartel'&&t==='6'){x.textContent='Ven';x.parentElement.style.fontSize='44cqw';continue}
      if(id==='eclipse'&&t==='6'){x.textContent='Ven';x.parentElement.style.fontSize='34cqw';continue}
      if(/febrero|feb|sábado|20:30|LUGARX|^Día$|^Embarque$|^Destino$|Sesión|a las|^Hora$/i.test(t)||/fiesta/i.test(t)&&t!=='Fiesta'&&t!=='Fiesta ')x.textContent='\u00a0';}
    await document.fonts.ready;await new Promise(r=>setTimeout(r,400));
  },id);
  await p.screenshot({path:`${O}/${id}.jpg`,type:'jpeg',quality:84});
}
await b.close();
