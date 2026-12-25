import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'gala',
  nombre: "Sobre lacrado",
  resumen: "Elegante. Se abre rompiendo el lacre.",
  ejemplo: { tipo: "Cumpleaños", nombre: "Carmen", edad: '60', hora: '14:00' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#F3F7FA", "--ink": "#1D2D45", "--acc": "#86172B", "--ai": "#fff", "--r": "2px", "--hf": "italic 400 34px/1.1 'Bodoni Moda'", "--nf": "400 42px/1.1 'Bodoni Moda'" },
  html: p => `<div class="card"><p class="n" style="font-size:${p.cuerpo(25, 104)}">${p.nombre}</p><p class="sub">${p.frase}</p><p class="f">${p.fecha}<br>a las ${p.hora}</p></div><span class="seal">${p.iniciales}</span>`,
  apertura: p => `<button type="button" class="sobre" aria-label="Abrir la invitación"><span class="fl"></span><span class="seal">${p.iniciales.slice(0, 1)}</span><span class="dice">Toca el lacre para abrir</span></button>`,
  css: `
.t-gala .c { background:#CBD8E2;color:#1D2D45;font-family:'Bodoni Moda';align-items:center;text-align:center;padding:9cqw }
.t-gala .card { flex:1;width:100%;background:#F3F7FA;box-shadow:inset 0 0 0 1cqw #F3F7FA,inset 0 0 0 1.4cqw #8FA5B8,0 2cqw 5cqw #1d2d4530;display:flex;flex-direction:column;justify-content:center;gap:6cqw;padding:8cqw 6cqw 26cqw }
.t-gala .n { font-style:italic;font-weight:400;line-height:1.02;letter-spacing:-.02em }
.t-gala .sub { font-size:5.6cqw }
.t-gala .f { font-size:5.2cqw }
.t-gala .seal { position:absolute;left:50%;translate:-50% 0;bottom:17cqw;width:23cqw;height:23cqw;border-radius:47% 53% 50% 50%/52% 48% 53% 47%;background:radial-gradient(circle at 35% 30%,#B93247,#86172B 60%,#6A0F20);color:#F0C9CF;display:grid;place-items:center;font:italic 500 9cqw 'Bodoni Moda';box-shadow:inset 0 0 0 1.6cqw #7A1427,inset 0 0 0 2.1cqw #B0364A,0 1cqw 2cqw #0004 }
.t-gala .sobre { position:absolute;inset:0;z-index:5;background:#B4C6D4;display:grid;place-items:center;transition:opacity .5s .55s;color:#1D2D45;font-family:'Bodoni Moda' }
.t-gala .sobre .fl { position:absolute;top:0;left:0;right:0;height:62%;background:#C3D2DE;clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 2px 3px #0003);transform-origin:top;transition:transform .7s cubic-bezier(.6,0,.3,1) }
.t-gala .sobre .seal { bottom:auto;top:62%;translate:-50% -50%;width:22cqw;height:22cqw;font-size:8cqw;transition:opacity .25s }
.t-gala .sobre .dice { position:absolute;bottom:14%;font-size:4.6cqw;font-style:italic }
.t-gala .ab .sobre { opacity:0;pointer-events:none }
.t-gala .ab .sobre .fl { transform:rotateX(180deg) }
.t-gala .ab .sobre .seal { opacity:0 }
`,
};
export default plantilla;
