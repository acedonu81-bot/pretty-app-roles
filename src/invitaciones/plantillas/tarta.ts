import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'tarta',
  nombre: "Tarta",
  resumen: "Cumpleaños. Se soplan las velas tocándolas.",
  ejemplo: { tipo: "Cumpleaños", nombre: "Vega", edad: '9', hora: '18:00' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#FFC2D4", "--ink": "#5A1230", "--acc": "#A3123F", "--ai": "#fff", "--r": "18px", "--bf": "'Baloo 2'", "--hf": "400 32px/1.1 'Lilita One'", "--nf": "400 44px/1.1 'Lilita One'" },
  html: p => `<p class="n" style="font-size:${p.cuerpo(24, 125)}">${p.nombre}</p><p class="sub">${p.frase}</p><p class="f">${p.fecha}, ${p.hora}</p><div class="tk"><div class="p1"></div><div class="p2"></div><div class="vs">${Array.from({ length: 5 }, () => p.boton('v', 'Soplar vela', '')).join('')}</div></div>`,
  css: `
.t-tarta .c { background:#FFC2D4;color:#5A1230;font-family:'Lilita One';text-align:center;align-items:center;padding:15cqw 6cqw }
.t-tarta .n { line-height:.95 }
.t-tarta .sub { font-size:9cqw;margin-top:3cqw;color:#A3123F }
.t-tarta .f { font-size:5.4cqw;margin-top:6cqw }
.t-tarta .tk { position:absolute;bottom:0;left:0;right:0 }
.t-tarta .tk>div { position:absolute }
.t-tarta .tk .p1 { bottom:0;left:7cqw;right:7cqw;height:36cqw;background:#7A2E1D;border-radius:5cqw 5cqw 0 0 }
.t-tarta .tk .p2 { bottom:36cqw;left:21cqw;right:21cqw;height:25cqw;background:#D92E5F;border-radius:5cqw 5cqw 0 0 }
.t-tarta .tk .p1:before, .t-tarta .tk .p2:before { content:"";position:absolute;inset:0 0 auto;height:14cqw;border-radius:5cqw 5cqw 0 0;background:radial-gradient(circle at 50% 4cqw,#FFF4E3 4.9cqw,#0000 5.1cqw) 50% 0/9.6cqw 14cqw repeat-x,linear-gradient(#FFF4E3 5cqw,#0000 5cqw) no-repeat }
.t-tarta .tk .vs { bottom:61cqw;left:0;right:0;display:flex;justify-content:center;gap:5cqw }
.t-tarta .v { width:4cqw;height:15cqw;padding:0;position:relative;background:repeating-linear-gradient(135deg,#fff 0 2cqw,#2A9FD6 2cqw 4cqw);border-radius:1cqw 1cqw 0 0 }
.t-tarta .v:before { content:"";position:absolute;bottom:104%;left:50%;translate:-50% 0;width:4.6cqw;height:7.6cqw;background:radial-gradient(circle at 50% 70%,#FFF3B0 20%,#FF9F1C 65%);border-radius:50% 50% 50% 50%/70% 70% 34% 34%;transition:.25s }
.t-tarta .v:after { content:"";position:absolute;inset:-10cqw -2.4cqw 0 }
.t-tarta.live .v:before { animation:inv-ll .5s ease-in-out infinite alternate }
.t-tarta .v.off:before { opacity:0;transform:translateY(-3cqw) scale(.3);animation:none }
@keyframes inv-ll { to{transform:scaleY(1.12) rotate(3deg)} }
`,
};
export default plantilla;
