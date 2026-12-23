import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

// 23 dic 2026 (Daniel): a un profesional no se le dice "gratis" en ningún sitio. Madrid y
// Barcelona ya son de pago y se irán sumando ciudades. Pedir, para el cliente, sí es gratis.
describe('/para-djs', () => {
  it('no promete nada gratis, ni en la página ni en sus metadatos', () => {
    const pagina = readFileSync('src/pages/ParaDjs.tsx', 'utf8').replace(/^\s*\/\/.*$/gm, '');
    const meta = readFileSync('scripts/prerender-meta.mjs', 'utf8').split('\n').filter(l => l.includes("path: '/para-djs'"));
    expect(meta).toHaveLength(1);
    expect(pagina + meta[0]).not.toMatch(/gratis|gratuit/i);
  });
});
