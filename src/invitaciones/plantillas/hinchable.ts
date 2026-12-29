import type { Pieza, Plantilla } from './tipos';

// La edad en globos. Si no es un cumpleaños, las iniciales; y si ni eso tiene globo, en letra.
const globos = (p: Pieza) => {
  const signos = [...(p.edad || p.iniciales.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))];
  if (!signos.every(c => /^[0-9A-Z]$/.test(c))) return `<span class="txt">${p.iniciales}</span>`;
  return signos.map((c, i) => `<i style="background-image:url(/images/invitaciones/piezas/g-${c.toLowerCase()}.webp);rotate:${[-5, 4, -3][i]}deg;translate:0 ${[0, 5, 1][i]}cqw"></i>`).join('');
};

const plantilla: Plantilla = {
  id: 'hinchable',
  nombre: 'Globo gigante',
  resumen: 'La edad en globos enormes. Tócalos y botan.',
  ejemplo: { tipo: 'Cumpleaños', nombre: 'Mateo', edad: '18', hora: '21:00' },
  tema: { '--bg': '#C9D4FF', '--ink': '#14209B', '--acc': '#1F33E0', '--ai': '#fff', '--r': '16px', '--bf': "'Archivo'", '--hf': "900 30px/1.02 'Archivo'", '--nf': "900 42px/1 'Archivo'" },
  html: p => `${p.boton(`toca cifra${p.edad ? '' : ' ini'} n${[...(p.edad || p.iniciales)].length}`, 'Botar los globos', globos(p))}<div class="tx"><p class="n" style="font-size:${p.cuerpo(p.segun(25, 22, 16), 104)}">${p.nombre}</p><p class="s">${p.frase}</p><p class="f">${p.fecha}<br>${p.hora}</p></div>`,
  css: `
.t-hinchable .c { background:linear-gradient(#DCE4FF,#B4C3FF);color:#14209B;font-family:'Archivo' }
.t-hinchable .cifra { position:absolute;left:-4cqw;right:-4cqw;width:108cqw;top:9cqw;height:80cqw;display:flex;justify-content:center;align-items:center;padding:0;background:none }
.t-hinchable .cifra i { flex:none;width:var(--w);aspect-ratio:3/4;background:center/100% 100% no-repeat;margin:0 calc(var(--w)*-.06);filter:drop-shadow(1.6cqw 4cqw 3.4cqw #2b3bc06b) }
.t-hinchable .n1 { --w:66cqw } .t-hinchable .n2 { --w:57cqw } .t-hinchable .n3 { --w:38cqw } .t-hinchable .ini.n2 { --w:51cqw }
.t-hinchable .txt { font:900 48cqw/1 'Archivo';color:#1F33E0 }
.t-hinchable .tx { position:absolute;left:7cqw;right:7cqw;bottom:9cqw;pointer-events:none }
.t-hinchable .n { font-weight:900;font-stretch:115%;line-height:.92;letter-spacing:-.045em;margin-left:-.5cqw }
.t-hinchable .s { font-size:7.4cqw;font-weight:700;letter-spacing:-.02em;margin-top:2cqw }
.t-hinchable .f { font-size:5.4cqw;font-weight:600;line-height:1.3;margin-top:6cqw }
.t-hinchable.live .cifra i { animation:inv-aire 4s ease-in-out infinite alternate }
.t-hinchable.live .cifra i:nth-child(2) { animation-delay:-1.7s } .t-hinchable.live .cifra i:nth-child(3) { animation-delay:-3s }
.t-hinchable.live .tocada .cifra i { animation:inv-bota 1.1s cubic-bezier(.3,.6,.4,1) }
.t-hinchable.live .tocada .cifra i:nth-child(2) { animation-delay:.09s } .t-hinchable.live .tocada .cifra i:nth-child(3) { animation-delay:.18s }
@keyframes inv-aire { to{transform:translateY(-3cqw) rotate(2.5deg)} }
@keyframes inv-bota { 14%{transform:scale(1.13,.82)}36%{transform:translateY(-13cqw) scale(.94,1.08) rotate(6deg)}58%{transform:scale(1.07,.92)}76%{transform:translateY(-3cqw) scale(.98,1.02) rotate(-2deg)} }
`,
};
export default plantilla;
