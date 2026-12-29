import type { Plantilla } from './tipos';

// Cuadro: Abraham Mignon, «Flores en un jarrón de metal», h. 1670, Mauritshuis. Dominio público.
const plantilla: Plantilla = {
  id: 'bodegon',
  nombre: 'Flores de museo',
  resumen: 'Elegante. Un cuadro de 1670 con tu nombre dentro.',
  ejemplo: { tipo: 'Cumpleaños', nombre: 'Elena', edad: '50', hora: '14:00' },
  tema: { '--bg': '#124232', '--ink': '#FFF3E4', '--acc': '#FF6A4D', '--ai': '#2B0A05', '--r': '2px', '--bf': "'Gloock'", '--hf': "400 34px/1.05 'Gloock'", '--nf': "400 46px/1.05 'Gloock'", '--campo': '#FFF9F1', '--ci': '#123' },
  html: p => {
    // La amapola tapa el pie de un nombre grande; con letra pequeña no lo toca, para que se lea.
    const letra = p.cuerpo(p.segun(38, 19, 14), 142), alto = parseFloat(letra);
    return `${p.boton('toca cua', 'Mover las flores', '<span class="fl"></span>')}<p class="n" style="font-size:${letra};bottom:${(alto > 17 ? 147.5 - 0.22 * alto : 151).toFixed(1)}cqw">${p.nombre}</p><span class="ama"></span><div class="tx"><p class="s">${p.frase}</p><p class="f">${p.fecha}, ${p.hora}</p><p class="cr">Abraham Mignon, h. 1670. Mauritshuis</p></div>`;
  },
  css: `
.t-bodegon .c { background:#124232;color:#FFF3E4;font-family:'Gloock';text-align:center }
.t-bodegon .cua { position:absolute;inset:0;width:100%;height:100%;padding:0;background:none;overflow:hidden }
.t-bodegon .fl { position:absolute;left:-15cqw;top:28cqw;width:130cqw;height:141.2cqw;background:url(/images/invitaciones/piezas/flores.webp) 0 0/100% 100% }
.t-bodegon .ama { position:absolute;left:35.8cqw;top:28cqw;width:36.6cqw;height:29.5cqw;background:url(/images/invitaciones/piezas/amapola.webp) 0 0/100% 100%;pointer-events:none }
.t-bodegon .n { position:absolute;left:4cqw;right:4cqw;line-height:.9;letter-spacing:-.03em;pointer-events:none }
.t-bodegon .tx { position:absolute;left:0;right:0;bottom:0;padding:16cqw 6cqw 4cqw;background:linear-gradient(#12423200,#124232 45%);pointer-events:none }
.t-bodegon .s { font-size:9.6cqw;line-height:1 }
.t-bodegon .f { font-size:5.6cqw;margin-top:2.4cqw }
.t-bodegon .cr { font:500 2.6cqw 'Barlow Condensed';opacity:.7;margin-top:4cqw }
.t-bodegon.live .fl,.t-bodegon.live .ama { transform-origin:50% 100%;animation:inv-brisa 7s ease-in-out infinite alternate }
.t-bodegon.live .ama { transform-origin:39.7% 470% }
.t-bodegon.live .tocada .fl,.t-bodegon.live .tocada .ama { animation:inv-viento 2.2s ease-in-out }
@keyframes inv-brisa { from{transform:rotate(-.7deg)}to{transform:rotate(.9deg)} }
@keyframes inv-viento { 20%{transform:rotate(3deg)}45%{transform:rotate(-2.2deg)}70%{transform:rotate(1.2deg)} }
`,
};
export default plantilla;
