// Dibujo de «Cuestan lo mismo» (registro, 31 dic 2026): se comen un desayuno mientras XPEAK sigue
// ahí. pinta(t) solo depende de t, y el primer fotograma y el último se entienden parados.
type Piezas = Record<string, HTMLElement>;
type Pose = { r?: number; s?: number; a?: number };

export const DURACION = 10;
/** Donde se queda quieta: desayuno acabado, XPEAK con la solicitud contestada. */
export const PARADA = 8.9;

const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const back = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const bounce = (x: number) => {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x - 1.5 / d) ** 2 + 0.75;
  if (x < 2.5 / d) return n * (x - 2.25 / d) ** 2 + 0.9375;
  return n * (x - 2.625 / d) ** 2 + 0.984375;
};

const pone = (e: HTMLElement, x: number, y: number, o: Pose = {}) => {
  e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${(o.r ?? 0).toFixed(2)}deg) scale(${(o.s ?? 1).toFixed(3)})`;
  e.style.opacity = String(o.a ?? 1);
};
const ojo = (e: HTMLElement, x: number, y: number, s: number, dx: number, dy: number, cerrado: boolean, a: number, r = 0) => {
  pone(e, x, y, { s, a, r });
  e.style.transformOrigin = '17px 7px';
  e.querySelectorAll<HTMLElement>('.ojo').forEach(q => {
    q.classList.toggle('zz', cerrado);
    (q.firstElementChild as HTMLElement).style.transform = `translate(${dx}px,${dy}px)`;
  });
};

// Cada bocado son varios círculos, para que se noten los dientes: [x, y, radio].
const BOC = [
  [[96, -6, 20], [84, 18, 17], [64, 2, 16], [98, 38, 16], [70, 24, 8]],
  [[-4, 0, 22], [10, 24, 18], [26, 10, 16], [42, 6, 15], [0, 46, 15], [54, 16, 12], [66, 26, 10]],
  [[0, 40, 60], [46, 40, 60], [92, 60, 60]],
];
const TB = [1.9, 2.5, 3.1];

export function crearEscena(raiz: HTMLElement, fotoPan: string) {
  const N: Piezas = {};
  raiz.querySelectorAll<HTMLElement>('[data-n]').forEach(e => { N[e.dataset.n!] = e; });
  const g = (N.pan as HTMLCanvasElement).getContext('2d');
  if (!g) return null;
  let ult = 0;
  const pi = new Image();
  const pinta = (t: number) => {
    ult=t;
    const vuelve=seg(t,9.3,9.8),b=TB.map(x=>t>=x&&t<9.3),nb=b.filter(Boolean).length,comida=b[2];
    const bai=t<1.75,fa=t*Math.PI*2*(124/60)/2,bt=bai?Math.abs(Math.sin(fa)):0,la=bai?Math.sin(fa):0,susto=seg(t,1.9,2)*(1-seg(t,4.4,4.6)),mie=susto*Math.sin(t*75);
    let go=0;
    TB.forEach(x=>{if(t>x&&t<x+.28)go=Math.sin((t-x)*40)*4*(1-(t-x)/.28)});
    const cae=t>9.3?bounce(vuelve):1,py=mix(-120,82,cae)-bt*4,px=31+go;
    g.globalCompositeOperation='source-over';g.clearRect(0,0,276,255);if(!comida&&pi.complete&&pi.naturalWidth){g.drawImage(pi,0,0,276,255);g.globalCompositeOperation='destination-out';BOC.slice(0,nb).flat().forEach(([x,y,r])=>{g.beginPath();g.arc(x*3,y*3,r*3,0,7);g.fill()})}
    pone(N.pan,px,py,{r:la*5});
    ojo(N.o2,px+27,py+45,mix(1,1.25,susto),t<1.9?la*2.4:t<2.5?3.2:-3.2,t<1.9?0:-2.6,t>1.1&&t<1.22,comida?0:1,la*5);
    const cc=t<9.3?seg(t,3.1,3.75):0;
    pone(N.cascos,27+go*(1-cc)+cc*70,t>9.3?mix(-120,85,cae):py+3-Math.sin(cc*2)*150,{r:la*5+cc*260,a:cc>=1&&t<9.3?0:1-seg(cc,.55,1)*(t<9.3?1:0)});
    const b1=seg(t,3.5,3.9),b3=seg(t,3.9,4.3),v1=t>3.7&&t<9.3,v3=t>4.1&&t<9.3;
    const at1=t<9.3?seg(t,3.1,3.45):0,at3=at1,tx=1+mie+at1*3,ty=mix(-90,141,cae)-bt*3-Math.sin(b1*Math.PI)*24-at1*46,zx=103-mie-at3*4,zy=mix(-110,118,cae)-bt*3-Math.sin(b3*Math.PI)*18-at3*46;
    pone(N.tz,tx,ty,{r:Math.sin(b1*Math.PI)*24-la*4});N.tz.style.transformOrigin='35px 42px';N.taza.style.opacity=v1?0:1;N.taza0.style.opacity=v1?1:0;
    pone(N.zm,zx,zy,{r:-Math.sin(b3*Math.PI)*22-la*4});N.zm.style.transformOrigin='23px 66px';N.zumo.style.opacity=v3?0:1;N.zumo0.style.opacity=v3?1:0;
    const mira=susto>.5&&t<3.5;
    ojo(N.o1,tx+11,ty+18,mix(.8,.98,susto*(1-b1)),v1?2.4:mira?3:la*2,v1?3:mira?-2:0,t>6&&t<6.14,1,0);
    ojo(N.o3,zx+11,zy+31,mix(.72,.88,susto*(1-b3)),v3?-2.4:mira?-3:la*2,v3?3:mira?-2:0,t>6.9&&t<7.04,1,0);
    for(let i=0;i<12;i++){const x0=[108,48,76][i%3],k=seg(t,TB[i%3],TB[i%3]+.6),an=i*2.4;
    pone(N['m'+i],x0+Math.cos(an)*38*k,100+Math.sin(an)*18*k+k*k*62,{r:k*300,s:1+(i%3)*.4,a:k>0&&k<1?1:0})}
    const so=back(seg(t,3.1,3.45));
    pone(N.plato,8,150,{a:comida?0:1});
    pone(N.sobras,22,mix(140,131,comida?so:0),{s:comida?mix(.8,1,so):1,a:comida?1:0});
    pone(N.s2,12,186);
    // El tiempo: el del desayuno se tacha al acabarse, el de XPEAK da un salto.
    const fin=t>4.35&&t<9.3;
    N.d1.textContent=fin?'Se acabó':'10 minutos';const pl=fin?Math.sin(seg(t,4.35,4.7)*Math.PI)*.16:0;
    pone(N.d1,0,0,{s:1+pl});
    N.d1.style.transformOrigin='76px 15px';
    const su=seg(t,4.7,5.1),bd=t>5&&t<9.2?Math.sin((t-5)*Math.PI*2*(124/60)/2):0;
    pone(N.d2,0,0,{s:1+Math.sin(su*Math.PI)*.22});N.d2.style.transformOrigin='76px 15px';
    const zu=t>5.2&&t<5.6?Math.sin(t*95)*2.4:0;
    pone(N.tel,30+zu,80-Math.abs(bd)*4,{r:bd*2.5});
    const a1=t<4.9||t>9.3?1:back(seg(t,5.2,5.5)),a2=t<4.9||t>9.3?1:back(seg(t,6.2,6.5));
    pone(N.b1,0,0,{s:a1});
    pone(N.b2,0,0,{s:a2});
    pone(N.ig,137,75,{s:1+Math.sin(seg(t,.3,.8)*Math.PI)*.35})};
  pi.onload = () => pinta(ult);
  pi.src = fotoPan;
  return pinta;
}
