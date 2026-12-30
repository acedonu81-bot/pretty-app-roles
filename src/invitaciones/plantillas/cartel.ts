import type { Plantilla } from './tipos';

const plantilla: Plantilla = {
  id: 'cartel',
  nombre: "Cartel",
  resumen: "Moderna. El día manda.",
  ejemplo: { tipo: "Evento de empresa", nombre: "Estudio Norte", edad: '', hora: '19:30' },
  // Colores y letra de la página del invitado, debajo de la portada.
  tema: { "--bg": "#C9B6FF", "--ink": "#1B1036", "--acc": "#1B1036", "--ai": "#C9B6FF", "--r": "0", "--bf": "Archivo", "--hf": "900 30px/1 Archivo", "--nf": "900 44px/1 Archivo", "--campo": "#E9E1FF" },
  html: p => `<div><p class="d" style="font-size:${p.dia({ day: 'numeric' }).length > 1 ? 70 : 78}cqw">${p.dia({ day: 'numeric' })}</p><p class="m" style="font-size:${p.dia({ month: 'long' }).length > 7 ? 13.4 : 17}cqw">${p.dia({ month: 'long' })}</p></div><div><p class="n" style="font-size:${p.cuerpo(16, 128)}">${p.nombre}<br>${p.frase}</p><p class="f">${p.dia({ weekday: 'long' }, true)}, ${p.hora}<span class="lug">${p.lugar}</span></p></div>`,
  css: `
.t-cartel .c { background:#C9B6FF;color:#1B1036;font-family:Archivo;padding:7cqw;justify-content:space-between }
.t-cartel .d { white-space:nowrap;line-height:.74;font-weight:900;font-stretch:100%;letter-spacing:-.075em;margin:4cqw 0 0 -5cqw }
.t-cartel .m { font-weight:900;font-stretch:112%;letter-spacing:-.04em;line-height:1;margin-top:7cqw }
.t-cartel .n { font-weight:800;letter-spacing:-.03em;line-height:1 }
.t-cartel .f { font-size:5cqw;font-weight:500;margin-top:4cqw }
`,
};
export default plantilla;
