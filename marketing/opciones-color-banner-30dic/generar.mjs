// Genera opciones.html y opciones-2.html con el CSS del banner anterior al cambio (89374bf2).
// Elegida la 1 de la segunda ronda: nueva en azul humo, pasadas en azul empolvado.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url));
const tsx = execFileSync('git', ['show', '89374bf2:src/components/dashboard/views/MovimientoReciente.tsx'], { cwd: join(aqui, '../..'), encoding: 'utf8' });
const css = tsx.match(/const CSS = `([\s\S]*?)`;/)[1].replace('@media(max-width:760px)', '@container (max-width:760px)');

// fondo, borde, letra, profundo (óvalo), línea, botón, letra del botón, bocadillo
export const OPCIONES = [
  ['A', 'Azul empolvado', 'El azul de siempre, bajado al tono del salvia.', '#D5DFE9', '#B4C4D4', '#1A2533', '#2F4F70', '#5F7D9B', '#22405F', '#F2F6FA', '#FAFCFE'],
  ['B', 'Azul humo', 'Sigue siendo un banner oscuro con letra blanca, sin el azul eléctrico.', '#4A6282', '#5C7494', '#FFFFFF', '#F3E6BF', '#D9C68C', '#F7F3E8', '#2B3F5A', '#FFFFFF'],
  ['C', 'Arena', 'De la familia del dorado de XPEAK; el más callado.', '#E6D8BA', '#CDBB93', '#2A2210', '#6A5012', '#9A7B2E', '#43350F', '#FBF6E9', '#FFFDF7'],
  ['D', 'Lavanda gris', 'Enlaza con el morado del botón Comunidad.', '#DDD8E8', '#C0B8D2', '#241F33', '#4F4178', '#7A6BA3', '#3B3060', '#F6F3FB', '#FCFBFE'],
  ['E', 'Rosa palo', 'El más cálido, recoge el rosa del óvalo actual.', '#ECD9D2', '#D3B7AD', '#33201B', '#7D4336', '#A96A5B', '#5A2C22', '#FCF4F1', '#FFFBFA'],
  ['F', 'Salvia en todas', 'Un solo color; la nueva se distingue solo por la palabra NUEVA.', '#D9E2D3', '#B9C9B4', '#1C2B22', '#35573F', '#5E8069', '#1F3A2B', '#F3F7F0', '#FAFCF7'],
];
const estilo = ([id, , , bg, borde, tinta, hondo, linea, btn, btnT, globo]) => `
.op-${id}{background:${bg};color:${tinta};box-shadow:inset 0 0 0 1px ${borde},0 14px 34px -20px rgba(60,45,15,.55)}
.op-${id} .mov-titular{font-weight:700}
.op-${id} .mov-marca{background:linear-gradient(${linea},${linea}) no-repeat 0 92%/100% 2px;color:inherit;padding:0 1px;animation-name:movLinea}
.op-${id} .mov-aro{color:${hondo}}.op-${id} .mov-aro path{stroke:${linea};stroke-width:1.6}
.op-${id} .mov-boton{background:${btn};color:${btnT};font-weight:700}.op-${id} .mov-pie{font-weight:500}
.op-${id} .mov-globo{background:${globo};color:#1C1C1C}.op-${id} .mov-globo::after{border-left-color:${globo}}`;

const banner = (clase, nueva) => `<div class="caja"><div class="mov-banner ${clase}"><div class="mov-lista"><span class="mov-fila">
${nueva ? '<span class="mov-nueva"><i></i>NUEVA</span>' : ''}<span class="mov-titular">Alguien en Madrid busca <span class="mov-marca">DJ</span> para ${nueva ? 'una' : 'un'} <span class="mov-aro">${nueva ? 'boda' : 'cumpleaños'}<svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M178 12C140-2 40 0 12 18-8 36 30 57 108 56c70-1 100-18 84-36C182 8 130 3 70 7"/></svg></span></span>
<span class="mov-pie"><span class="mov-boton">Ver qué piden</span><span><span class="mov-punto"></span>10 solicitudes de clientes en el último mes</span><span style="opacity:.85">hace ${nueva ? '2' : '8'} h</span></span></span></div>
<div class="mov-x"><div class="mov-globo">${nueva ? '¡Que se casan! ¿Quién pone la música?' : '¡Que alguien cumple años y quiere bailar!'}</div><div class="mov-muneco"><img src="../../public/xpeaky/xpeaky.png" alt=""></div></div></div></div>`;

const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>XPEAK · color del banner</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Instrument+Serif:ital@1&family=Inter:wght@400;500;600;700;800&display=swap">
<style>
@font-face{font-family:Syne;font-weight:700 800;src:url(../../src/assets/fonts/syne-latin.woff2)}
*{box-sizing:border-box}body{margin:0;background:#F4ECDD;color:#1b1710;font:500 15px/1.5 Inter,sans-serif}
main{max-width:1360px;margin:auto;padding:36px 24px 80px}
h1{font:800 26px/1.2 Syne;margin:0 0 6px}h2{font:700 19px/1.3 Syne;margin:0}p{margin:0;color:#5d543f}
section{margin-top:44px}.cab{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin-bottom:12px}
.caja{container-type:inline-size}.par{display:grid;gap:10px}
.moviles{display:grid;grid-template-columns:repeat(auto-fill,358px);gap:26px 22px;margin-top:14px}.moviles p{margin-bottom:6px;font-weight:700;color:#1b1710}
${css}${OPCIONES.map(estilo).join('')}
</style><main>
<h1>Color del banner de solicitudes</h1><p>En cada pareja, arriba la solicitud nueva (el salvia de hoy, no cambia) y debajo el resto, que es lo que hay que elegir.</p>
<section><div class="cab"><h2>Ahora</h2><p>El azul publicado.</p></div><div class="par">${banner('mov-banner-nueva', true)}${banner('', false)}</div></section>
${OPCIONES.map(o => `<section id="${o[0]}"><div class="cab"><h2>${o[0]}. ${o[1]}</h2><p>${o[2]}</p></div><div class="par">${banner('mov-banner-nueva', true)}${banner('op-' + o[0], false)}</div></section>`).join('')}
<section id="movil"><h2>En el móvil</h2><div class="moviles"><div><p>Ahora</p>${banner('', false)}</div>${OPCIONES.map(o => `<div><p>${o[0]}. ${o[1]}</p>${banner('op-' + o[0], false)}</div>`).join('')}</div></section>
</main></html>`;
writeFileSync(join(aqui, 'opciones.html'), html);

// Segunda ronda: la nueva en azul humo y las pasadas en tonos suaves.
const PASADAS = [
  ['un', 'cumpleaños', 'hace 8 h', '¡Que alguien cumple años y quiere bailar!'],
  ['una', 'fiesta', 'ayer', '¡Eh, mira! Un cliente buscando.'],
  ['una', 'comunión', 'ayer', '¡Hay comunión a la vista!'],
  ['un', 'cumpleaños', 'ayer', '¡Que alguien cumple años y quiere bailar!'],
];
const pasada = (id, n) => { const [art, ev, h, g] = PASADAS[n]; return banner('op-' + id, false).replace('para un ', `para ${art} `).replace('>cumpleaños<svg', `>${ev}<svg`).replace('hace 8 h', h).replace('¡Que alguien cumple años y quiere bailar!', g); };
const nuevaHumo = banner('op-B', true);
const COMBOS = [
  ['1', 'Humo y azul empolvado', 'Todo en azul: fuerte la nueva, suave las pasadas.', ['A', 'A', 'A', 'A']],
  ['2', 'Humo y verde salvia', 'El verde de hoy pasa a las que ya no son nuevas.', ['F', 'F', 'F', 'F']],
  ['3', 'Humo y un tono suave para cada una', 'Las pasadas van cambiando: azul, verde, lavanda y arena.', ['A', 'F', 'D', 'C']],
];
const html2 = html.slice(0, html.indexOf('<main>')).replace('</style>', `
.op-B .mov-nueva{color:#F3E6BF}.op-B .mov-nueva i{background:#F3E6BF}
.giro{display:grid}.giro>*{grid-area:1/1;opacity:0;transition:opacity .7s;pointer-events:none}.giro>.ve{opacity:1;pointer-events:auto}
.giro .mov-banner{height:100%}h3{font:700 13px/1.4 Inter;margin:16px 0 6px;color:#5d543f}
.giro *{animation:none!important}</style>`) + `<main>
<h1>La nueva en humo, las pasadas en suave</h1><p>En cada opción, primero cómo gira en la portada (más rápido que en la web) y debajo los colores quietos.</p>
${COMBOS.map(([n, t, d, ids]) => { const todas = [nuevaHumo, ...ids.map(pasada)]; const quietas = [...new Set(ids)].map(pasada);
  return `<section id="c${n}"><div class="cab"><h2>${n}. ${t}</h2><p>${d}</p></div><h3>Girando</h3><div class="giro">${todas.map((b, i) => b.replace('class="caja"', `class="caja${i ? '' : ' ve'}"`)).join('')}</div><h3>Quietas</h3><div class="par">${nuevaHumo}${quietas.join('')}</div></section>`; }).join('')}
<section><h2>En el móvil</h2><div class="moviles"><div><p>Nueva, humo</p>${nuevaHumo}</div>${[['A', 'Azul empolvado'], ['F', 'Verde salvia'], ['D', 'Lavanda gris'], ['C', 'Arena']].map(([id, n], i) => `<div><p>Pasada, ${n.toLowerCase()}</p>${pasada(id, i)}</div>`).join('')}</div></section>
</main><script>document.querySelectorAll('.giro').forEach(g=>{const h=[...g.children];let i=0;const paso=()=>setTimeout(()=>{h[i].classList.remove('ve');i=(i+1)%h.length;h[i].classList.add('ve');paso()},i?2500:5000);paso()})</script></html>`;
writeFileSync(join(aqui, 'opciones-2.html'), html2);

const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + .05) / (y + .05)).toFixed(1); };
for (const [id, n, , bg, , t, h, , b, bt] of OPCIONES) console.log(id, n, '| letra', con(t, bg), '| óvalo', con(h, bg), '| botón', con(bt, b));
