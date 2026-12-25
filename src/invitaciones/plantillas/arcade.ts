import type { Plantilla } from './tipos';

// Dibujo por cuadrados: cada letra es un color. Personajes propios, sin parecido a ninguno conocido.
const dibujo = (filas: string[], colores: Record<string, string>) =>
  `<svg viewBox="0 0 ${filas[0].length} ${filas.length}" aria-hidden="true">${filas.flatMap((l, y) => [...l].map((c, x) => (colores[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${colores[c]}"/>` : ''))).join('')}</svg>`;
const ROBOT = ['...rr...', '...hh...', '.bbbbbb.', '.bssssb.', '.bshhsb.', '.bbbbbb.', 'r.bbbb.r', 'r.bhhb.r', '..b..b..', '.hh..hh.'];
const MARCIANO = ['..m..m..', '...mm...', '.mmmmmm.', 'mm.mm.mm', 'mmmmmmmm', 'm.mmmm.m', 'm.m..m.m', '..m..m..'];

const plantilla: Plantilla = {
  id: 'arcade',
  nombre: "Arcade",
  resumen: "Para quien pasa de nivel, no de año.",
  ejemplo: { tipo: "Cumpleaños", nombre: "Leo", edad: '11', hora: '17:30' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#2C179C", "--ink": "#fff", "--acc": "#5CF08A", "--ai": "#1B0D6B", "--r": "0", "--hf": "400 18px/1.5 'Press Start 2P'", "--nf": "400 24px/1.6 'Press Start 2P'", "--campo": "#1B0D6B", "--ci": "#fff" },
  html: p => `<p style="font-size:4cqw">Jugador 1</p><p class="n" style="font-size:${p.cuerpo(13, 82)}">${p.nombre}</p><p class="sub">${p.frase}</p><p class="f">${p.fecha}<br>${p.hora}</p>${p.boton('st', 'Saltar', 'Pulsa para saltar')}<div class="jug">${dibujo(ROBOT, { r: '#FFE14D', h: '#1B0D6B', s: '#7DF9FF', b: '#F2F0FF' })}</div><div class="mons">${dibujo(MARCIANO, { m: '#FF7DBB' })}</div><div class="suelo"></div>`,
  css: `
.t-arcade .c { background:#2C179C;color:#fff;font-family:'Press Start 2P';text-align:center;align-items:center;padding:13cqw 5cqw }
.t-arcade svg { display:block;shape-rendering:crispEdges }
.t-arcade .n { line-height:1.25;color:#FFE14D;margin-top:9cqw }
.t-arcade .sub { font-size:5.4cqw;line-height:1.5;margin-top:5cqw }
.t-arcade .f { font-size:3.9cqw;line-height:1.9;margin-top:8cqw }
.t-arcade .st { font:400 3.9cqw/1.5 'Press Start 2P';color:#2C179C;background:#5CF08A;padding:4cqw 5cqw;margin-top:9cqw;box-shadow:0 1.6cqw 0 #1D9C49 }
.t-arcade.live .st:active { translate:0 1.6cqw;box-shadow:none }
.t-arcade .suelo { position:absolute;bottom:0;left:0;right:0;height:22cqw;background:linear-gradient(#5CF08A 4cqw,#0000 4cqw),repeating-linear-gradient(90deg,#0000 0 9.4cqw,#6B2F12 9.4cqw 10cqw),repeating-linear-gradient(#B8602B 0 8.4cqw,#6B2F12 8.4cqw 9cqw) }
.t-arcade .jug { position:absolute;bottom:22cqw;left:14cqw;width:20cqw }
.t-arcade .jug.salta { animation:inv-sa .5s }
.t-arcade .mons { position:absolute;bottom:22cqw;right:12cqw;width:22cqw }
@keyframes inv-sa { 50%{transform:translateY(-24cqw)} }
`,
};
export default plantilla;
