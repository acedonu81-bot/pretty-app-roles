import type { Plantilla } from './tipos';

const GLOBOS = ['#E5383B', '#FF9F1C', '#2A6FDB', '#8E44AD', '#12A67C', '#EC4899'];

// Globos por fila y su ancho: cinco letras caben en una y ninguna se queda sola abajo.
const fila = (n: number) => (n <= 5 ? n : n === 6 ? 3 : n <= 8 || n > 10 ? 4 : 5);
const ancho = (n: number) => { const f = fila(n), g = f > 4 ? 16.4 : 19.5; return `--g:${g}cqw;max-width:${(f * g + (f - 1) * 1.5 + 0.4).toFixed(1)}cqw`; };

const plantilla: Plantilla = {
  id: 'globos',
  nombre: "Globos",
  resumen: "Infantil. Cada letra es un globo que explota.",
  ejemplo: { tipo: "Cumpleaños", nombre: "Martina", edad: '6', hora: '17:00' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#C7EDFF", "--ink": "#123A6B", "--acc": "#E5383B", "--ai": "#fff", "--r": "24px", "--bf": "'Baloo 2'", "--hf": "800 32px/1 'Baloo 2'", "--nf": "800 44px/1.1 'Baloo 2'" },
  html: p => `<div class="hill"></div><div class="gl" style="${ancho(p.letras.length)}">${p.letras.map((c, i) => p.boton('g', `Explotar globo ${c}`, c, `--k:${GLOBOS[i % 6]}`)).join('')}</div><p class="n" style="font-size:${p.resto.length > 20 ? 9.4 : 12}cqw">${p.resto}${p.frase}</p><p class="f">${p.fecha}, ${p.hora}</p>`,
  css: `
.t-globos .c { background:linear-gradient(#6CC8F5,#C7EDFF 72%);color:#123A6B;font-family:'Baloo 2';text-align:center;align-items:center;padding:9cqw 5cqw }
.t-globos .hill { position:absolute;bottom:-34cqw;left:-20cqw;width:140cqw;height:66cqw;border-radius:50%;background:#5DBB4A }
.t-globos .gl { display:flex;flex-wrap:wrap;justify-content:center;gap:3cqw 1.5cqw;min-height:92cqw;align-content:center }
.t-globos .g { width:var(--g);height:calc(var(--g)*1.23);border-radius:50% 50% 50% 50%/46% 46% 54% 54%;display:grid;place-items:center;font:800 calc(var(--g)*.667)/1 'Baloo 2';color:#fff;position:relative;background:radial-gradient(circle at 32% 26%,#fff9 0 7%,#fff0 22%),var(--k);padding:0 }
.t-globos .g:after { content:"";position:absolute;top:99%;left:50%;width:.5cqw;height:15cqw;background:#123A6B66;z-index:-1;rotate:4deg;transform-origin:top }
.t-globos .g:nth-child(even) { translate:0 5cqw }
.t-globos.live .g { animation:inv-fl 3.4s ease-in-out infinite alternate }
.t-globos.live .g:nth-child(even) { animation-delay:-1.6s }
.t-globos .g.pop { animation:inv-pop .5s!important }
.t-globos .n { font-weight:800;line-height:1;position:relative }
.t-globos .f { font-size:6cqw;font-weight:700;position:relative;margin-top:3cqw }
@keyframes inv-fl { to{transform:translateY(-2.4cqw) rotate(2deg)} }
@keyframes inv-pop { 40%{transform:scale(1.35)}70%{transform:scale(.1);opacity:0} }
`,
};
export default plantilla;
