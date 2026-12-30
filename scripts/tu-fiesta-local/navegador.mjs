import { createRequire } from 'node:module'; import os from 'node:os'; import path from 'node:path'; import { AQUI } from './comun.mjs';
const pw = createRequire(path.join(os.homedir(), 'xpeak-portada-solicitudes/x.js'))('playwright');
export const CAP = path.join(AQUI, 'capturas');
export const abre = (motor = 'chromium') => (motor === 'webkit' ? pw.webkit.launch() : pw.chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=user-gesture-required', '--mute-audio'] }));
/** Página de móvil. Junta los errores de consola y de red en pag.fallos. */
export async function movil(nav, alto = 664, o = {}) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: alto }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'es-ES', ...o });
  const pag = await ctx.newPage(); pag.fallos = [];
  pag.on('pageerror', e => pag.fallos.push(`js: ${e.message}`));
  pag.on('console', m => { if (m.type() === 'error') pag.fallos.push(`consola: ${m.text()}`); });
  pag.setDefaultTimeout(6000);
  return pag;
}
export const foto = (pag, n) => pag.screenshot({ path: path.join(CAP, `${n}.png`) });
