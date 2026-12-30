import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'embarque',
  nombre: "Embarque",
  resumen: "Escapadas, despedidas y viajeros.",
  ejemplo: { tipo: "Despedida", nombre: "Álvaro", edad: '', hora: '10:30' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#F4F8F2", "--ink": "#142B2A", "--acc": "#FF7A2F", "--ai": "#142B2A", "--r": "8px", "--bf": "'Barlow Condensed'", "--hf": "800 34px/1 'Barlow Condensed'", "--nf": "800 48px/1 'Barlow Condensed'" },
  html: p => `<div class="bp"><div class="hd"><span>Tarjeta de embarque</span></div><div class="bd"><div><small>Pasajero principal</small><p class="n" style="font-size:${p.cuerpo(20, 150)}">${p.nombre}</p><p style="font-size:6.4cqw;font-weight:600;margin-top:2cqw">${p.frase}</p></div><div><small>Destino</small><b class="lug" style="font-size:${p.lugar.length > 26 ? 6 : 7.6}cqw">${p.lugar}</b></div></div><div class="ct"><div class="g2"><div><small>Día</small><b>${p.dia({ day: 'numeric', month: 'short' })}</b></div><div><small>Embarque</small><b>${p.hora}</b></div></div><div class="bars"></div></div></div>`,
  css: `
.t-embarque .c { background:#0B5F5C;color:#142B2A;font-family:'Barlow Condensed';padding:9cqw 7cqw }
.t-embarque .bp { flex:1;background:radial-gradient(circle at 0 66%,#0B5F5C 4cqw,#0000 4.2cqw),radial-gradient(circle at 100% 66%,#0B5F5C 4cqw,#0000 4.2cqw),#F4F8F2;border-radius:4cqw;display:flex;flex-direction:column;overflow:hidden }
.t-embarque .bp .hd { background:#FF7A2F;padding:4cqw 6cqw;font-size:6.6cqw;font-weight:800;display:flex;justify-content:space-between;align-items:center }
.t-embarque .bp .bd { padding:6cqw;display:flex;flex-direction:column;gap:5cqw;height:86cqw }
.t-embarque .bp small { display:block;font-size:4.4cqw;font-weight:500;color:#41605E;line-height:1.2 }
.t-embarque .bp b { font-weight:800;font-size:8cqw;line-height:1 }
.t-embarque .bp .n { font-weight:800;line-height:1.08 }
.t-embarque .bp .g2 { display:grid;grid-template-columns:1.5fr 1fr;gap:4cqw }
.t-embarque .bp .ct { border-top:.6cqw dashed #41605E;margin:0 5cqw;padding:7cqw 1cqw 0;flex:1 }
.t-embarque .bars { height:17cqw;margin-top:5cqw;background:repeating-linear-gradient(90deg,#142B2A 0 .8cqw,#0000 .8cqw 1.7cqw,#142B2A 1.7cqw 3.3cqw,#0000 3.3cqw 4.1cqw,#142B2A 4.1cqw 4.6cqw,#0000 4.6cqw 6cqw) }
`,
};
export default plantilla;
