// La página en un navegador, tocándola como un cliente. node probar-pagina.mjs [webkit] [filtro]
import { K, acepta, acuerdos, barras, chat, como, dia, escribe, espera, firmar, ok, pruebas, q } from './comun.mjs';
import { WEB, monta } from './muestras.mjs';
import { abre, foto, movil } from './navegador.mjs';
const motor = process.argv.includes('webkit') ? 'webkit' : 'chromium', filtro = process.argv.slice(2).find(x => x !== 'webkit');
const nav = await abre(motor);
const A = '.pan:not([inert])', n = motor === 'webkit' ? 'wk-' : '';
const actual = p => p.locator(`${A} .nom`).innerText();
const quieto = p => p.waitForTimeout(650);
const nadaFuera = p => p.evaluate(() => { const w = innerWidth; return document.documentElement.scrollWidth <= w && [...document.querySelectorAll('button,h1,h2,h3,p,.dat b')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('[inert]') && getComputedStyle(e).visibility !== 'hidden' && (r.left < -1 || r.right > w + 1); }).map(e => e.textContent.slice(0, 30)).join('|') === ''; });
const entra = async (url, alto, o) => { const p = await movil(nav, alto, o); await p.goto(url); await p.waitForSelector('.nom,.crema h1,.fin'); await quieto(p); return p; };
const limpia = (p, que, vale = /^$/) => ok(!p.fallos.filter(f => !vale.test(f)).length, `${que}: sin errores`, p.fallos);
const arrastra = async (p, dx, dy = 0, desde = [200, 200]) => { await p.mouse.move(...desde); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(desde[0] + dx * i / 8, desde[1] + dy * i / 8); await p.mouse.up(); await quieto(p); };
const simple = (nombre, perfil = {}, oferta = {}, rol) => ({ nombre, perfil, oferta, rol });
const titulo = p => p.locator('.crema h1').innerText();
const corta = v => fetch(`${K.api}/_cortar`, { method: 'POST', body: String(v) });
// Las fechas de las pruebas se cuentan desde hoy.
const largo = n => new Date(`${dia(n)}T12:00:00Z`).toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
const corto = n => largo(n).split(' de ')[0];
const propone = (pro, c, { f = dia(17), ci = 'Madrid', p = 300 }) => escribe(pro, c, `[[acuerdo:aceptado|ACUERDO|f=${barras(f)};c=${ci};p=${p};e=Cumpleaños]]`);

// Estas cambian algo común a todas: van solas.
const solas = [
  ['red', async () => {
    const m = await monta(), p = await entra(m.url);
    await corta(1); await p.click(`${A} .oro`); await p.waitForSelector('.fin');
    ok((await acuerdos(m.c.u, m.pros[0].u)).length === 1, 'red: un corte se salva solo, sin repetir');
    await p.click('.vol'); await arrastra(p, -200);
    await corta(20); await p.click(`${A} .oro`); await p.waitForSelector('.aviso.on', { timeout: 9000 });
    ok(/No ha llegado/.test(await p.locator('.aviso').innerText()) && !(await p.locator('.fin').count()), 'red: sin conexión lo dice y no da por elegido');
    await corta(0); await foto(p, `${n}red`);
    await p.click(`${A} .oro`); await p.waitForSelector('.fin');
    ok((await acuerdos(m.c.u, m.pros[1].u)).length === 1, 'red: al volver a tocar, funciona');
    await corta(20); const z = await movil(nav); await z.goto(m.url); await z.waitForSelector('.crema h1');
    ok(await titulo(z) === 'No se ha podido abrir', 'red: al abrir sin conexión'); await foto(z, `${n}sinred`);
    await corta(0); await z.click('.oro'); await z.waitForSelector('.fin'); ok(true, 'red: probar otra vez');
  }],
  ['apagado', async () => {
    const m = await monta();
    await q("update interruptores set activo=false where clave='tu_fiesta'");
    const p = await entra(m.url); await q("update interruptores set activo=true where clave='tu_fiesta'");
    ok(/chat/.test(await titulo(p)) && await p.locator('a.oro').getAttribute('href') === '/dashboard?view=messages', 'apagado: manda al chat');
  }],
];
const juntas = [
  ['pasar', async () => {
    const m = await monta(), p = await entra(m.url);
    ok(await actual(p) === 'Alvany Music' || await actual(p) === 'jonny', 'pasar: abre en el primero'); const primero = await actual(p);
    await arrastra(p, 200); ok(await actual(p) === primero, 'pasar: hacia atrás en el primero no se va');
    await arrastra(p, -40); ok(await actual(p) === primero, 'pasar: un roce no cambia');
    await arrastra(p, 0, 160); ok(await actual(p) === primero, 'pasar: arriba y abajo no cambia');
    const b = await p.locator(`${A} .oro`).boundingBox(); await arrastra(p, -200, 0, [b.x + b.width - 60, b.y + 20]);
    ok(await actual(p) !== primero && !(await p.locator('.fin').count()), 'pasar: arrastrar sobre «Lo quiero» no elige');
    await arrastra(p, -200); await arrastra(p, -200); ok(await p.locator('.jun h2').innerText() === 'Los tres juntos', 'pasar: al final, los tres');
    ok(await p.locator('.pan').evaluateAll(l => l.filter(x => !x.inert).length) === 1, 'pasar: solo se puede tocar lo que se ve');
    await arrastra(p, -200); ok(await p.locator('.jun:not([inert])').count() === 1, 'pasar: no se sale');
    await p.click('.inf button'); await quieto(p); ok(await actual(p) === primero, 'pasar: volver');
    await p.keyboard.press('ArrowRight'); await quieto(p); ok(await actual(p) !== primero, 'pasar: con el teclado');
    ok(await nadaFuera(p), 'pasar: nada se sale por los lados'); limpia(p, 'pasar'); await p.context().close();
  }],
  ['elegir', async () => {
    const m = await monta(), p = await entra(m.url);
    const quien = await actual(p), i = m.pros.findIndex(x => x.nombre === quien);
    await p.locator(`${A} .oro`).dblclick({ delay: 20 }); await p.waitForSelector('.fin'); await quieto(p);
    ok((await acuerdos(m.c.u, m.pros[i].u)).length === 1, 'elegir: doble toque, una sola propuesta');
    ok(await p.locator('.fin h2').innerText() === quien && /avisado/.test(await p.locator('.tt p').innerText()), 'elegir: se ve a quién'); await foto(p, `${n}elegido`);
    ok(await nadaFuera(p), 'elegir: nada se sale');
    await p.reload(); await p.waitForSelector('.fin'); ok(await p.locator('.fin h2').innerText() === quien, 'elegir: al volver a abrir sigue');
    await p.click('.vol'); await quieto(p); ok(/Le has elegido/.test(await p.locator(`${A} .oro`).innerText()), 'elegir: su tarjeta lo dice');
    await p.click('.inf button'); await quieto(p); await p.locator('.jun .fi', { hasNotText: quien }).first().locator('.q').click(); await p.waitForSelector('.fin');
    ok(await p.locator('.fin h2').innerText() !== quien && (await acuerdos(m.c.u, m.pros[i].u))[0].deleted_at, 'elegir: cambiar retira la primera');
    limpia(p, 'elegir'); await p.context().close();
  }],
  ['confirma', async () => {
    const m = await monta(['jonny', 'Djjaf']), p = await entra(m.url), quien = await actual(p), i = m.pros.findIndex(x => x.nombre === quien);
    await p.click(`${A} .oro`); await p.waitForSelector('.fin');
    await acepta(m.pros[i], m.c); await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForSelector('.aviso.on');
    ok(new RegExp(`${quien} ha confirmado`).test(await p.locator('.aviso').innerText()) && /Ya tienes a/.test(await p.locator('.tt').innerText()), 'confirma: se entera sin recargar');
    ok(!(await p.locator('.fin').getByText('Elegir a otro').count()), 'confirma: ya no invita a cambiar'); await foto(p, `${n}confirmado`);
    const otro = await p.context().newPage(); await otro.goto(m.url); await otro.waitForSelector('.fin h2'); ok(/Ya tienes a/.test(await otro.locator('.tt').innerText()), 'confirma: al abrir, lo primero');
    await otro.click('.vol'); await quieto(otro); await arrastra(otro, -200); await foto(otro, `${n}cubierto`);
    ok(await otro.locator('.cub:visible').count() === 1 && !(await otro.locator(`${A} .oro`, { hasText: 'Lo quiero' }).count()), 'confirma: al otro ya no se le puede elegir');
    limpia(p, 'confirma'); await p.context().close();
  }],
  ['calendario', async () => {
    const m = await monta(['jonny']);
    const a = await entra(m.url, 664, { userAgent: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36' }); await a.click(`${A} .oro`); await a.waitForSelector('.fin');
    ok(/^https:\/\/calendar\.google\.com\/.*2027/.test(await a.locator('.dos a').first().getAttribute('href')), 'calendario: Android');
    const b = await entra(m.url, 664, { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1' });
    ok(/BEGIN:VEVENT/.test(await (await fetch(await b.locator('.dos a').first().getAttribute('href'))).text()), 'calendario: iPhone');
    await a.context().close(); await b.context().close();
  }],
  ['propone', async () => {
    const m = await monta(['jonny', 'Djjaf']); await propone(m.pros[1], m.c, { f: dia(18), ci: 'Toledo', p: 410 });
    const p = await entra(m.url); ok(await actual(p) === 'Djjaf', 'propone: abre en quien le ha propuesto algo');
    ok((await p.locator(`${A} .inc`).innerText()).includes(`${largo(18)} en Toledo`) && /Acepto 410 €/.test(await p.locator(`${A} .oro`).innerText()), 'propone: se ve el cambio'); await foto(p, `${n}propone`);
    await p.click(`${A} .oro`); await p.waitForSelector('.hoja'); await quieto(p); await foto(p, `${n}propuesta`);
    ok((await p.locator('.hoja').innerText()).includes(`Tú pediste el ${corto(17)}`) && /Tú pediste Madrid/.test(await p.locator('.hoja').innerText()), 'propone: compara con lo que pidió');
    await p.click('.hoja .oro'); await p.waitForSelector('.fin'); ok((await p.locator('.fin .dat').innerText()).toLowerCase().includes(corto(18)) && /Toledo/.test(await p.locator('.fin .dat').innerText()), 'propone: aceptado con lo nuevo');
    ok((await q('select status from flash_bookings where id=$1', [m.r[1]]))[0].status === 'confirmed', 'propone: queda confirmado'); limpia(p, 'propone'); await p.context().close();
  }],
  ['cambia mientras mira', async () => {
    const m = await monta(['jonny']), p = await entra(m.url);
    await como(m.pros[0].u, `flash_bookings?id=eq.${m.r[0]}`, { precio_orientativo: 380 }, 'PATCH');
    await p.click(`${A} .oro`); await p.waitForSelector('.aviso.on');
    ok(/cambiar su propuesta/.test(await p.locator('.aviso').innerText()) && /380/.test(await p.locator(`${A} .pre`).innerText()) && !(await acuerdos(m.c.u, m.pros[0].u)).length, 'cambia: enseña el nuevo y no acepta');
    await foto(p, `${n}cambia`); await p.click(`${A} .oro`); await p.waitForSelector('.fin'); ok(/380/.test(await p.locator('.fin .dat').innerText()), 'cambia: aceptado con el nuevo'); await p.context().close();
  }],
  ['otro precio en el chat', async () => {
    const m = await monta(['jonny']); await escribe(m.pros[0], m.c, 'Hola Ana, si son tres horas te lo dejo en 250 €'); const p = await entra(m.url); await foto(p, `${n}mensaje`);
    await p.click(`${A} .oro`); await p.waitForSelector('.hoja'); await quieto(p); await foto(p, `${n}dosprecios`);
    await p.click('.hoja .oro >> text=250'); await p.waitForSelector('.fin'); ok(/250/.test(await p.locator('.fin .dat').innerText()), 'otro precio: elige el hablado'); limpia(p, 'otro precio'); await p.context().close();
  }],
  ['duda y ajuste', async () => {
    const m = await monta(['jonny']), p = await entra(m.url), leidos = async () => q('select content from messages where conversation_id=$1 and sender_id=$2 order by created_at', [await chat(m.c.u, m.pros[0].u), m.c.u]);
    await p.click(`${A} .dos button >> nth=0`); await quieto(p); ok(await p.locator('.hoja .oro').isDisabled(), 'duda: vacía no se envía');
    await p.click('.opc >> nth=0'); await p.fill('.hoja textarea', '¿Llevas micro?\n<b>gracias</b>'); await foto(p, `${n}duda`); await p.click('.hoja .oro'); await p.waitForSelector('.aviso.on');
    ok(/Enviado\. jonny te contesta por WhatsApp/.test(await p.locator('.aviso').innerText()), 'duda: enviado'); const t = await leidos(); ok(t.length === 1 && /micro/.test(t[0].content), 'duda: le llega', t);
    await p.click(`${A} .dos button >> nth=1`); await quieto(p); await p.click('.opc >> nth=3'); ok(await p.locator('.hoja .oro').isDisabled(), 'ajuste: sin cifra no se envía');
    for (const [x, v] of [['0', false], ['abc', false], ['1.200', true], ['200', true]]) { await p.fill('.tope input', x); ok(await p.locator('.hoja .oro').isEnabled() === v, `ajuste: tope ${x}`); }
    await foto(p, `${n}ajuste`); await p.click('.hoja .oro'); await p.waitForSelector('.hoja', { state: 'detached' }); ok(/200/.test((await leidos()).at(-1).content), 'ajuste: le llega el tope');
    await p.click(`${A} .dos button >> nth=0`); await p.keyboard.press('Escape'); ok(!(await p.locator('.hoja').count()), 'hoja: se cierra con Escape');
    await p.click(`${A} .dos button >> nth=0`); await p.mouse.click(200, 40); ok(!(await p.locator('.hoja').count()), 'hoja: se cierra tocando fuera'); limpia(p, 'duda'); await p.context().close();
  }],
  ['ninguno', async () => {
    const m = await monta(['jonny', 'Djjaf']), p = await entra(m.url); await p.click('.inf button'); await quieto(p); await p.click('.nin'); await quieto(p); await foto(p, `${n}ninguno`);
    await p.click('.opc >> nth=0'); await p.click('.hoja .oro'); await p.waitForSelector('.crema h1'); await quieto(p); ok(await titulo(p) === 'Te buscamos más', 'ninguno: buscando'); await foto(p, `${n}buscando`);
    await p.reload(); await p.waitForSelector('.crema h1'); ok(await titulo(p) === 'Te buscamos más', 'ninguno: al volver sigue');
    await p.click('.oro'); await p.waitForSelector('.nom'); await quieto(p); await p.click(`${A} .oro`); await p.waitForSelector('.fin'); ok(true, 'ninguno: puede recuperar a uno'); limpia(p, 'ninguno'); await p.context().close();
  }],
  ['sonido', async () => {
    const m = await monta(), p = await entra(m.url); while (await actual(p) !== 'jonny') await arrastra(p, -200);
    await p.click(`${A} .pulsa`); await p.waitForSelector(`${A} .avance`, { timeout: 15000 }); ok(true, 'sonido: suena');
    const av = p.locator(`${A} .avance`), ahora = async () => Number(await av.getAttribute('aria-valuenow')), total = Number(await av.getAttribute('aria-valuemax')), caja = await av.boundingBox(), y = caja.y + caja.height / 2;
    const cerca = async (parte, que) => { await p.waitForTimeout(500); const v = await ahora(); ok(Math.abs(v / total - parte) < 0.04, que, [v, total]); };
    await p.mouse.click(caja.x + caja.width * 0.6, y); await cerca(0.6, 'sonido: tocar en la onda avanza');
    await p.touchscreen.tap(caja.x + caja.width * 0.3, y); await cerca(0.3, 'sonido: con el dedo vuelve atrás');
    await p.mouse.move(caja.x + caja.width * 0.3, y); await p.mouse.down(); for (const k of [0.4, 0.6, 0.8]) await p.mouse.move(caja.x + caja.width * k, y); await foto(p, `${n}avance`); await p.mouse.up(); await cerca(0.8, 'sonido: arrastrar avanza');
    ok(await actual(p) === 'jonny', 'sonido: arrastrar la onda no cambia de DJ'); const antes = await ahora(); await p.waitForFunction(x => Number(document.querySelector('.pan:not([inert]) .avance').getAttribute('aria-valuenow')) > x, antes, { timeout: 12000 }); ok(true, 'sonido: sigue sonando desde ahí');
    await p.click(`${A} .pulsa`); await quieto(p); await p.click(`${A} .pulsa`); await p.waitForSelector(`${A} .avance`, { timeout: 9000 }); await cerca(0.8, 'sonido: tras la pausa sigue donde estaba');
    await arrastra(p, -200); ok(!(await p.locator('.play.on').count()), 'sonido: pasar de DJ lo para');
    await p.click('.inf button'); await quieto(p);
    await p.locator('.fi', { hasText: 'Alvany' }).locator('.im').click(); await quieto(p); await p.click(`${A} .pulsa`); await p.waitForSelector('.fuera iframe', { timeout: 12000 });
    ok(/w\.soundcloud\.com\/player/.test(await p.locator('.fuera iframe').getAttribute('src')), 'sonido: SoundCloud en su reproductor'); await p.waitForTimeout(3000); await foto(p, `${n}soundcloud`); await p.click('.cerrar'); ok(!(await p.locator('iframe').count()), 'sonido: al cerrar se quita');
    limpia(p, 'sonido', /soundcloud|sndcdn|cookie|third-party|w\.sound|Permissions|ERR_|403|401|404/i); await p.context().close();
  }],
  ['raros', async () => {
    const uno = await monta([simple('Al', { photo_url: null }, { precio_orientativo: null, precio_total: false, precio_horas: null })]), p = await entra(uno.url); await foto(p, `${n}pelado`);
    ok(/no ha puesto precio/.test(await p.locator('.ab').innerText()) && await p.locator('.oro').innerText() === 'Pedirle precio' && !(await p.locator('.ray').count()), 'raros: sin foto, sin sesión y sin precio');
    const largo = 'Llevo dos altavoces de 15 pulgadas, mesa, micro inalámbrico y luces. Pincho comercial, reggaetón, house, remember y pachanga según pida la gente. Si queréis canciones concretas me pasáis la lista una semana antes y las preparo.';
    const cinco = await monta([simple('Maximiliano Fernández de Córdoba y su Orquesta', { photo_url: 'https://auth.xpeak.es/no-existe.jpg' }, { professional_note: largo, precio_orientativo: 12500 }, 'grupo-musical'), 'jonny', 'Djjaf', simple('DJ Ñoño', {}, {}), simple('Supercalifragilistico', {}, {}, 'animador')]);
    await escribe(cinco.pros[0], cinco.c, largo.repeat(2)); const c = await entra(cinco.url); while (!/Maximiliano/.test(await actual(c))) await arrastra(c, -200); await c.waitForSelector(`${A} .fotos.sin`); await foto(c, `${n}largo`);
    ok(await nadaFuera(c) && (await c.locator(`${A} .oro`).boundingBox()).y < 664, 'raros: nombre y texto largos caben'); await c.click(`${A} button.inc`); await quieto(c); await foto(c, `${n}largo2`);
    await c.click('.inf button'); await quieto(c); ok(await c.locator('.jun h2').innerText() === 'Los cinco juntos' && await nadaFuera(c), 'raros: cinco'); await foto(c, `${n}cinco`);
    await p.context().close(); await c.context().close();
  }],
  ['enlaces', async () => {
    const m = await monta(['jonny']), ve = async (u, t, f) => { const p = await entra(u); ok(await titulo(p) === t, `enlaces: ${t}`, await titulo(p)); if (f) await foto(p, n + f); ok(await p.locator('.oro').count() === 1 || f === 'esperando', `enlaces: ${t}, con salida`); await p.context().close(); };
    await ve(`${WEB}/mi-fiesta`, 'Este enlace ya no sirve', 'invalido'); await ve(`${WEB}/mi-fiesta?t=hola`, 'Este enlace ya no sirve');
    await ve(`${WEB}/mi-fiesta?t=${firmar(m.c.u, dia(-5))}`, 'Esta fiesta ya ha pasado', 'pasada');
    await q("update flash_bookings set status='pending' where id=$1", [m.r[0]]); await ve(m.url, 'Todavía no ha contestado nadie', 'esperando');
    await q("update flash_bookings set status='rejected' where id=$1", [m.r[0]]); await ve(m.url, 'Ninguno puede ese día');
    await q("update flash_bookings set status='cancelled' where id=$1", [m.r[0]]); await ve(m.url, 'Has cancelado esta solicitud');
  }],
  ['escritorio', async () => { const m = await monta(), p = await entra(m.url, 800, { viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false }); await foto(p, `${n}escritorio`); await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.tagName) === 'BUTTON' || motor === 'webkit' /* Safari solo pasa por los botones si se activa en sus ajustes */, 'escritorio: teclado'); await p.context().close(); }],
].map(([a, f]) => [a, f]);
const pide = l => l.filter(([a]) => !filtro || a.includes(filtro));
await pruebas([...pide(solas), ['a la vez', async () => {
  const cola = pide(juntas); // de cuatro en cuatro, para no ahogar el ordenador
  await Promise.all(Array.from({ length: 4 }, async () => { for (let x; (x = cola.shift());) { try { await x[1](); } catch (e) { ok(false, `${x[0]}: ${e.message.split('\n').slice(0, 4).join(' ')} ${e.stack.match(/probar-pagina\.mjs:\d+:\d+/)?.[0]}`); } } }));
  await nav.close();
}]]);
