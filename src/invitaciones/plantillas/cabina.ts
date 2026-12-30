import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'cabina',
  nombre: "Cabina",
  resumen: "Noche y DJ. El vinilo gira con tu nombre.",
  ejemplo: { tipo: "Cumpleaños", nombre: "Hugo", edad: '25', hora: '23:00' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#08061A", "--ink": "#fff", "--acc": "#FF2E93", "--ai": "#08061A", "--r": "99px", "--hf": "800 22px/1.2 Unbounded", "--nf": "800 30px/1.2 Unbounded", "--campo": "#1D1938", "--ci": "#fff" },
  html: p => `<div class="beam"></div><div class="vin"><div class="lab"><span style="font-size:${p.cuerpo(5, 26)}">${p.nombre}</span></div></div><p class="n" style="font-size:${p.cuerpo(21, 96)}">${p.nombre}</p><p class="sub">${p.frase}</p><p class="f">${p.fecha}, ${p.hora}</p>`,
  css: `
.t-cabina .c { background:#08061A;color:#fff;font-family:Unbounded;padding:8cqw;justify-content:flex-end }
.t-cabina .beam { position:absolute;inset:-20% -40% 20%;background:conic-gradient(from 150deg at 30% 0,#0000 0 8deg,#3D5BFF99 14deg,#0000 24deg),conic-gradient(from 178deg at 72% 0,#0000 0 6deg,#FF2E93aa 13deg,#0000 25deg);filter:blur(2cqw) }
.t-cabina .vin { position:absolute;width:112cqw;height:112cqw;border-radius:50%;right:-26cqw;top:3cqw;background:repeating-radial-gradient(circle,#15131F 0 .5cqw,#0A0910 .5cqw 1.1cqw);box-shadow:0 0 0 .6cqw #2A2740,0 6cqw 20cqw #000 }
.t-cabina .vin:before { content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(#fff0 0 30deg,#ffffff38 45deg,#fff0 62deg 205deg,#ffffff2b 225deg,#fff0 245deg) }
.t-cabina .vin .lab { position:absolute;inset:32%;border-radius:50%;background:#FF2E93;color:#08061A;display:grid;place-items:center;text-align:center;font:800 4.4cqw/1.15 Unbounded;padding:3cqw }
.t-cabina .vin .lab:after { content:"";position:absolute;width:3.4cqw;height:3.4cqw;border-radius:50%;background:#08061A;left:50%;top:50%;translate:-50% -50% }
.t-cabina .vin .lab span { translate:0 -8cqw }
.t-cabina.live .vin { animation:inv-g 5s linear infinite }
.t-cabina .n { font-weight:800;line-height:1;letter-spacing:-.05em;position:relative }
.t-cabina .sub { font-size:5cqw;position:relative;margin-top:3cqw;font-weight:600;color:#FF7DBB }
.t-cabina .f { font-size:4.2cqw;position:relative;margin-top:7cqw;font-weight:400 }
@keyframes inv-g { to{rotate:360deg} }
`,
};
export default plantilla;
