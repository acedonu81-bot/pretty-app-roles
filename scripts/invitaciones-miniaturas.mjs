// Miniaturas de los diseños de invitación para la portada y el formulario (30 dic 2026).
// Pintar los diseños de verdad ahí costaba 780 KB de fuentes y fotos por visita.
// Al añadir o cambiar un diseño: arrancar la web con VITE_INVITACIONES=1 y lanzar
//   node scripts/invitaciones-miniaturas.mjs http://localhost:5290
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const web = process.argv[2] ?? 'http://localhost:8080';
const destino = 'public/images/invitaciones/mini';
mkdirSync(destino, { recursive: true });
const nav = await chromium.launch({ channel: 'chrome' });
const pag = await nav.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
// Fecha fija para que el ejemplo salga siempre igual: «Sábado, 12 de junio».
await pag.clock.setFixedTime(new Date('2027-05-01T12:00:00Z'));
await pag.goto(`${web}/invitaciones`, { waitUntil: 'networkidle' });
await pag.addStyleTag({ content: '.tpls .cov{width:280px!important;max-width:none!important;border-radius:0!important;box-shadow:none!important;transform:none!important}.tpls{grid-template-columns:repeat(3,300px)!important}.cov *,.cov *::before,.cov *::after{animation:none!important}[data-agente-voz],[class*="fixed"]{display:none!important}' });
await pag.evaluate(() => document.fonts.ready);
await pag.waitForTimeout(1500);
for (const cov of await pag.locator('.tpls .cov').all()) {
  const id = /\bt-([a-z]+)/.exec(await cov.getAttribute('class'))[1];
  const { size } = await sharp(await cov.screenshot()).resize(280).webp({ quality: 74 }).toFile(`${destino}/${id}.webp`);
  console.log(id, Math.round(size / 1024), 'KB');
}
await nav.close();
