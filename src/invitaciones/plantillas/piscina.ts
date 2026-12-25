import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'piscina',
  nombre: "Piscina",
  resumen: "Verano, flotadores y crema solar.",
  ejemplo: { tipo: "Cumpleaños", nombre: "Nora", edad: '18', hora: '12:00' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#087089", "--ink": "#fff", "--acc": "#FFF06B", "--ai": "#063F4D", "--r": "99px", "--bf": "'Baloo 2'", "--hf": "400 30px/1.1 'Bagel Fat One'", "--nf": "400 42px/1.1 'Bagel Fat One'", "--campo": "#fff", "--ci": "#063F4D" },
  html: p => `<div class="aw" style="top:-9cqw;right:-14cqw"><div class="aro" style="--s:62cqw;--k:#FF5D8F;position:static"></div></div><div class="aw" style="bottom:-6cqw;left:-12cqw"><div class="aro" style="--s:54cqw;--k:#FFB52E;position:static"></div></div><p class="n" style="font-size:${p.cuerpo(25, 122)}">${p.nombre}</p><p class="sub">${p.frase}</p><p class="f">${p.fecha}, ${p.hora}<span class="lug">${p.lugar}</span></p>`,
  css: `
.t-piscina .c { background:linear-gradient(#ffffff40 .5cqw,#0000 .5cqw) 0 0/100% 10cqw,linear-gradient(90deg,#ffffff40 .5cqw,#0000 .5cqw) 0 0/10cqw 100%,#0FA3C0;color:#fff;font-family:'Bagel Fat One';padding:9cqw;justify-content:center }
.t-piscina .aro { position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:repeating-conic-gradient(var(--k) 0 30deg,#fff 30deg 60deg);mask:radial-gradient(circle,#0000 38%,#000 39%);filter:drop-shadow(0 3cqw 1cqw #0003) }
.t-piscina .aw { position:absolute;filter:drop-shadow(2cqw 4cqw 1.4cqw #06566a80) }
.t-piscina.live .aw { animation:inv-fl 4s ease-in-out infinite alternate }
.t-piscina.live .aw:nth-of-type(2) { animation-delay:-2s }
.t-piscina .n { line-height:.95;position:relative;text-shadow:0 1cqw 0 #075E73 }
.t-piscina .sub { font-size:9cqw;position:relative;color:#FFF06B;text-shadow:0 .6cqw 0 #075E73;margin-top:2cqw }
.t-piscina .f { font-size:5.6cqw;margin-top:5cqw;position:relative;text-shadow:0 .5cqw 0 #075E73 }
@keyframes inv-fl { to{transform:translateY(-2.4cqw) rotate(2deg)} }
`,
};
export default plantilla;
