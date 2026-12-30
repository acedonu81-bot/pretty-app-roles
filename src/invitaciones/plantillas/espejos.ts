import type { Plantilla } from './tipos';

// Reflejos de la bola en la pared: siempre los mismos, repartidos en círculos alrededor de ella.
const REFLEJOS = Array.from({ length: 64 }, (_, i) => {
  const a = i * 2.399963, r = 44 + 13.5 * Math.sqrt(i), t = 1.1 + ((i * 7) % 5) * 0.42;
  return `<i style="left:${(100 + Math.cos(a) * r).toFixed(1)}cqw;top:${(100 + Math.sin(a) * r).toFixed(1)}cqw;width:${t.toFixed(1)}cqw;height:${(t * 1.35).toFixed(1)}cqw;rotate:${(a * 57.3 + 90).toFixed(0)}deg;opacity:${(0.3 + ((i * 11) % 7) / 10).toFixed(1)}"></i>`;
}).join('');

const plantilla: Plantilla = {
  id: 'espejos',
  nombre: 'Bola de espejos',
  resumen: 'Para bailar. Tócala y se enciende la pista.',
  ejemplo: { tipo: 'Cumpleaños', nombre: 'Irene', edad: '30', hora: '22:30' },
  tema: { '--bg': '#B70D24', '--ink': '#FFF1E6', '--acc': '#FFF1E6', '--ai': '#A00A1F', '--r': '4px', '--bf': "'Barlow Condensed'", '--hf': "400 44px/1 'League Gothic'", '--nf': "400 72px/.95 'League Gothic'", '--campo': '#fff', '--ci': '#4A0410' },
  html: p => `<div class="luz">${REFLEJOS}</div><span class="hilo"></span>${p.boton('toca bola', 'Encender la bola de espejos', '<span></span>')}<div class="tx"><p class="s">${p.frase}</p><p class="n" style="font-size:${p.cuerpo(p.segun(74, 43, 29), 226)}">${p.nombre}</p><p class="f">${p.fecha}, ${p.hora}</p></div>`,
  apertura: () => '<button type="button" class="sobre" aria-label="Abrir la invitación"><span>Toca para encender la bola</span></button>',
  css: `
.t-espejos .c { background:radial-gradient(circle at 50% 24%,#F0343F,#C81229 45%,#8E071C);color:#FFF1E6;font-family:'Barlow Condensed' }
.t-espejos .luz { position:absolute;left:-50cqw;top:-56cqw;width:200cqw;height:200cqw }
.t-espejos .luz i { position:absolute;background:#FFE3D2;border-radius:.3cqw;box-shadow:0 0 1.6cqw #ffb9a2 }
.t-espejos.live .luz { animation:inv-giro 90s linear infinite }
.t-espejos .hilo { position:absolute;left:50%;top:0;width:.7cqw;height:10cqw;margin-left:-.35cqw;background:#4A0410 }
.t-espejos .bola { position:absolute;left:7cqw;top:2cqw;width:86cqw;height:86cqw;padding:0;background:none;border-radius:50% }
.t-espejos .bola span { display:block;width:100%;height:100%;background:url(/images/invitaciones/piezas/bola.webp) 0 0/100% 100%;filter:drop-shadow(0 3cqw 6cqw #4a041088) }
.t-espejos.live .bola span { background:url(/images/invitaciones/piezas/bola-giro.webp) 0 0/1200% 100%;animation:inv-bola 1.2s steps(12) infinite }
.t-espejos .tx { position:absolute;left:6cqw;right:6cqw;bottom:8cqw;pointer-events:none }
.t-espejos .n { font-family:'League Gothic';text-transform:uppercase;line-height:.84;letter-spacing:-.01em;margin:1cqw 0 4cqw -.4cqw }
.t-espejos .s { font-size:8cqw;font-weight:600;line-height:1 }
.t-espejos .f { font-size:6.6cqw;font-weight:600;line-height:1.1 }
.t-espejos.live .tocada .bola { animation:inv-late .9s }
.t-espejos.live .tocada .luz i { animation:inv-destello .9s }
.t-espejos.live .tocada:after { content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 24%,#fff,#ffd9c800 75%);opacity:0;animation:inv-foga .9s forwards;pointer-events:none }
.t-espejos .sobre { position:absolute;inset:0;z-index:5;width:100%;background:linear-gradient(#4a0410b8 44%,#4a0410 52%);color:#FFF1E6;font:600 7cqw 'Barlow Condensed';padding-top:36cqw;transition:opacity .5s }
.t-espejos .ab .sobre { opacity:0 }
@keyframes inv-giro { to{transform:rotate(360deg)} }
@keyframes inv-bola { to{background-position:109.0909% 0} }
@keyframes inv-late { 25%{transform:scale(1.06);filter:brightness(1.5)} }
@keyframes inv-destello { 25%{transform:scale(2.4);background:#fff} }
@keyframes inv-foga { from{opacity:.75}to{opacity:0} }
`,
};
export default plantilla;
