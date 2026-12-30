// La versión de muestra: todo se puede tocar y nada llega al servidor. node probar-muestra.mjs [webkit] [url]
import { abre, foto, movil } from './navegador.mjs';
const motor = process.argv.includes('webkit') ? 'webkit' : 'chromium', web = process.argv.find(x => x.startsWith('http')) ?? 'http://localhost:54480';
const n = await abre(motor), p = await movil(n), A = '.pan:not([inert])'; let mal = 0; const al = [];
const ok = (c, q) => { if (!c) mal++; console.log(c ? '  bien' : '  MAL', q); };
p.on('request', r => { if (/\/functions\/|\/rest\/|\/auth\/v1/.test(r.url())) al.push(r.url()); });
const pausa = (ms = 650) => p.waitForTimeout(ms), aviso = t => p.waitForFunction(x => new RegExp(x).test(document.querySelector('.aviso.on')?.textContent ?? ''), t, { timeout: 14000 });
await p.goto(`${web}/mi-fiesta?t=muestra`); await p.waitForSelector('.nom'); await pausa(1500); await foto(p, `muestra-${motor}-1`);
ok(await p.locator('.muestra').isVisible(), 'dice que es una muestra');
await p.click(`${A} .pulsa`); await p.waitForSelector(`${A} .avance`, { timeout: 20000 }); const b = await p.locator(`${A} .avance`).boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + 20); await pausa();
ok(Number(await p.locator(`${A} .avance`).getAttribute('aria-valuenow')) > 60, 'la sesión se avanza');
await p.click(`${A} .dos button >> nth=0`); await pausa(); await p.click('.opc >> nth=0'); await p.click('.hoja .oro'); await aviso('Enviado'); ok(true, 'duda');
await p.click(`${A} .dos button >> nth=1`); await pausa(); await p.click('.opc >> nth=0'); await p.click('.hoja .oro'); await aviso('Pedido'); await p.waitForSelector('.dice', { timeout: 14000 }); ok(true, 'ajuste: el DJ contesta con otro precio');
await p.click('.inf button'); await pausa(); await foto(p, `muestra-${motor}-2`); await p.click('.nin'); await pausa(); await p.click('.hoja .oro'); await p.waitForSelector('.crema h1'); await pausa(); await foto(p, `muestra-${motor}-3`); ok(true, 'no me convence ninguno'); await p.click('.oro');
await p.waitForSelector('.nom'); await p.click('.inf button'); await pausa(); await p.click('.fi:nth-of-type(2) .q'); await p.waitForSelector('.fin'); await pausa(900); await foto(p, `muestra-${motor}-4`); await aviso('ha confirmado'); ok(/Ya tienes a/.test(await p.locator('.tt').innerText()), 'elegir y que confirme');
ok(/calendar\.google/.test(await p.locator('.dos a').first().getAttribute('href')), 'guardar la fecha');
ok(!al.length, `ninguna llamada al servidor ${al.join(' ')}`); ok(!p.fallos.length, `sin errores ${p.fallos.join(' | ').slice(0, 300)}`);
await n.close(); process.exit(mal ? 1 : 0);
