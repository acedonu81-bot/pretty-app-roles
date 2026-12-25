import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'marquesina',
  nombre: "Marquesina",
  resumen: "Tu nombre en la puerta del cine.",
  ejemplo: { tipo: "Graduación", nombre: "Rocío", edad: '', hora: '21:00' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#8A0B15", "--ink": "#FFF9E8", "--acc": "#FFB52E", "--ai": "#2A0A0A", "--r": "6px", "--bf": "Archivo", "--hf": "400 34px/1.1 Anton", "--nf": "400 46px/1.1 Anton", "--campo": "#FFF9E8" },
  html: p => `<div class="mq"><div><p class="n" style="font-size:${p.cuerpo(26, 150)}">${p.nombre}</p><p class="sub">${p.frase}</p><p class="f">${p.fecha}</p></div></div><p class="ses">Sesión única, ${p.hora}</p>`,
  css: `
.t-marquesina .c { background:#A8101C;color:#16100C;font-family:Anton;padding:0;text-align:center;background:repeating-conic-gradient(from 0deg at 50% 118%,#A8101C 0 6deg,#8A0B15 6deg 12deg) }
.t-marquesina .mq { margin:22cqw 6cqw 0;padding:4.5cqw;background:radial-gradient(circle,#FFE9A3 1.1cqw,#FFB52E 1.3cqw 1.6cqw,#0000 1.8cqw) 0 0/6.29cqw 6.29cqw,#2A0A0A;border-radius:2cqw;box-shadow:0 3cqw 0 #5C060D }
.t-marquesina.live .mq { animation:inv-mq 1s steps(2) infinite }
.t-marquesina .mq>div { background:repeating-linear-gradient(#FFF9E8 0 13.4cqw,#D9CDB0 13.4cqw 14cqw);padding:4cqw 3cqw;min-height:84cqw;display:flex;flex-direction:column;justify-content:center;gap:4cqw }
.t-marquesina .n { line-height:1.02 }
.t-marquesina .sub { font-size:11cqw;line-height:1.1;color:#A8101C }
.t-marquesina .f { font-size:7.4cqw;line-height:1.2 }
.t-marquesina .ses { color:#FFE9A3;font-size:8cqw;margin-top:13cqw }
@keyframes inv-mq { 50%{background-position:3.1cqw 0} }
`,
};
export default plantilla;
