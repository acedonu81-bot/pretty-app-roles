import type { Plantilla } from './tipos';

const TELAS = ['#FFC93C', '#F7A1C4', '#FFF1D0', '#3FA7A0'];
const banderines = (arriba: number, giro: number) =>
  `<div class="row" style="top:${arriba}cqw;rotate:${giro}deg">${Array.from({ length: 10 }, (_, i) => `<i style="--k:${TELAS[i % 4]}"></i>`).join('')}</div>`;

const plantilla: Plantilla = {
  id: 'verbena',
  nombre: "Verbena",
  resumen: "Adultos con ganas de fiesta.",
  ejemplo: { tipo: "Cumpleaños", nombre: "Lucía", edad: '40', hora: '20:30' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#C42D1A", "--ink": "#FFF1D0", "--acc": "#FFC93C", "--ai": "#5E130A", "--r": "14px", "--bf": "Archivo", "--hf": "400 30px/1.1 Shrikhand", "--nf": "400 42px/1.1 Shrikhand", "--campo": "#FFF1D0" },
  html: p => `${banderines(0, -5)}${banderines(17, 4)}${banderines(36, -3)}<p class="n" style="font-size:${p.cuerpo(30, 130)}">${p.nombre}</p><p class="sub">${p.frase}</p><p class="f">${p.fecha}, ${p.hora}<span class="lug">${p.lugar}</span></p><div class="bul">${'<i></i>'.repeat(9)}</div>`,
  css: `
.t-verbena .c { background:#C42D1A;color:#FFF1D0;font-family:Shrikhand;text-align:center;align-items:center;justify-content:center;padding:50cqw 6cqw 10cqw }
.t-verbena .row { position:absolute;left:-6cqw;right:-6cqw;display:flex;justify-content:center;border-top:.6cqw solid #6D150C }
.t-verbena .row i { width:11cqw;height:13cqw;background:var(--k);clip-path:polygon(0 0,100% 0,100% 100%,50% 76%,0 100%);margin:0 .6cqw }
.t-verbena.live .row i { animation:inv-fg 2.6s ease-in-out infinite alternate;transform-origin:top }
.t-verbena.live .row i:nth-child(3n) { animation-delay:-1.3s }
.t-verbena .n { line-height:1;text-shadow:.9cqw .9cqw 0 #8F1D10;rotate:-4deg }
.t-verbena .sub { font-size:8.4cqw;margin-top:6cqw;color:#FFC93C }
.t-verbena .f { font:700 5cqw/1.4 Archivo;margin-top:9cqw }
.t-verbena .bul { position:absolute;bottom:8cqw;left:0;right:0;display:flex;justify-content:space-around }
.t-verbena .bul i { width:3.6cqw;height:3.6cqw;border-radius:50%;background:#FFC93C;box-shadow:0 0 4cqw #FFC93C }
.t-verbena.live .bul i:nth-child(even) { animation:inv-bl 1.4s steps(2) infinite }
@keyframes inv-bl { 50%{opacity:.35} }
@keyframes inv-fg { to{transform:skewX(7deg)} }
`,
};
export default plantilla;
