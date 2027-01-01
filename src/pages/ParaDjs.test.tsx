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

  // 27 dic 2026 (Daniel): nombrar solo las zonas de pago espantaba a los DJs de otras ciudades.
  it('se dirige a toda España, no solo a las zonas de pago', () => {
    const pagina = readFileSync('src/pages/ParaDjs.tsx', 'utf8');
    const meta = readFileSync('scripts/prerender-meta.mjs', 'utf8').split('\n').find(l => l.includes("path: '/para-djs'")) ?? '';
    expect(meta).toContain('toda España');
    expect(meta).not.toMatch(/Barcelona|Andalucía/);
    // 1 ene 2027: se publica sin plan en todas partes; no puede volver la frase de antes.
    expect(pagina).toContain('Publicas tu ficha sin tarjeta');
    expect(pagina).not.toMatch(/se publica al activar un plan/);
  });
});
