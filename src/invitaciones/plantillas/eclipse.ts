import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'eclipse',
  nombre: 'Eclipse',
  resumen: 'Elegante. La luna tapa el sol al abrirla.',
  ejemplo: { tipo: 'Aniversario', nombre: 'Ana y Luis', edad: '', hora: '20:00' },
  tema: { '--bg': '#FFD2A0', '--ink': '#25184F', '--acc': '#25184F', '--ai': '#FFE7C8', '--r': '999px', '--bf': "'Tenor Sans'", '--hf': "400 32px/1.1 'Tenor Sans'", '--nf': "400 44px/1.1 'Tenor Sans'" },
  html: p => `<span class="cor"></span>${p.boton('toca luna', 'Mover la luna', `<b>${p.dia({ day: 'numeric' })}</b><span>${p.dia({ month: 'long' })}</span>`)}<span class="ani"></span><div class="tx"><p class="n" style="font-size:${p.cuerpo(p.segun(26, 22, 16), 140)}">${p.nombre}</p><p class="s">${p.frase}</p><p class="f">${p.dia({ weekday: 'long' }, true)}, ${p.hora}</p></div>`,
  apertura: () => '<button type="button" class="sobre" aria-label="Abrir la invitación"><span class="sol"></span><span class="som"></span><span class="dice">Toca el sol</span></button>',
  css: `
.t-eclipse .c { background:linear-gradient(#151A52,#2C2673 30%,#6A3580 56%,#D9596A 78%,#FF9A5B 91%,#FFC988);color:#FFF3E2;font-family:'Tenor Sans';text-align:center }
.t-eclipse .cor { position:absolute;left:-26cqw;top:-20cqw;width:152cqw;height:152cqw;background:url(/images/invitaciones/piezas/corona.webp) center/100% 100% }
.t-eclipse .luna { position:absolute;left:12cqw;top:18cqw;width:76cqw;height:76cqw;border-radius:50%;padding:0;background:radial-gradient(circle at 50% 40%,#1D1E5C,#12123F 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Tenor Sans';color:#FFF3E2 }
.t-eclipse .luna b { font-size:44cqw;font-weight:400;line-height:.95;letter-spacing:-.05em;font-variant-numeric:lining-nums }
.t-eclipse .luna span { font-size:7.4cqw;line-height:1.2 }
.t-eclipse .ani { position:absolute;left:74cqw;top:21cqw;width:16cqw;height:16cqw;border-radius:50%;background:radial-gradient(#fff 10%,#ffe9c9cc 24%,#ffce8c55 45%,#ffce8c00 70%);opacity:.0 }
.t-eclipse .tx { position:absolute;left:6cqw;right:6cqw;bottom:10cqw;pointer-events:none }
.t-eclipse .n { line-height:1;letter-spacing:-.03em }
.t-eclipse .s { font-size:6.4cqw;margin-top:3cqw }
.t-eclipse .f { font-size:6cqw;margin-top:9cqw;color:#25184F }
.t-eclipse.live .cor { animation:inv-cor 9s ease-in-out infinite alternate }
.t-eclipse.live .tocada .ani { animation:inv-ani 1.8s }
.t-eclipse.live .tocada .luna { animation:inv-luna 1.8s ease-in-out }
.t-eclipse .sobre { position:absolute;inset:0;z-index:5;width:100%;background:linear-gradient(#3E8FD8,#9CD2F2 60%,#FFE3B0);color:#173B63;font-family:'Tenor Sans';transition:opacity .45s .75s }
.t-eclipse .sol { position:absolute;left:12cqw;top:18cqw;width:76cqw;height:76cqw;border-radius:50%;background:#FFF6DC;box-shadow:0 0 14cqw 5cqw #FFF1C4 }
.t-eclipse .som { position:absolute;left:12cqw;top:18cqw;width:76cqw;height:76cqw;border-radius:50%;background:#1B1C58;transform:translate(74cqw,-62cqw);transition:transform .85s cubic-bezier(.4,0,.2,1) }
.t-eclipse .dice { position:absolute;left:0;right:0;top:116cqw;font-size:6.4cqw }
.t-eclipse .sobre:after { content:"";position:absolute;inset:0;background:#151A52;opacity:0;transition:opacity .7s .1s;z-index:-1 }
.t-eclipse .ab .sobre { opacity:0 } .t-eclipse .ab .som { transform:none } .t-eclipse .ab .sobre:after { opacity:1 }
@keyframes inv-cor { from{transform:rotate(-5deg) scale(.985)}to{transform:rotate(6deg) scale(1.03)} }
@keyframes inv-ani { 35%{opacity:1;transform:scale(2.1)}60%{opacity:1;transform:scale(1.7)} }
@keyframes inv-luna { 35%,60%{transform:translate(-1.6cqw,1.6cqw)} }
`,
};
export default plantilla;
