// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PortadaIbiza, TiraCalas, AtardecerIbiza, FOTOS_IBIZA } from './Ibiza';

const html = renderToStaticMarkup(createElement('div', null,
  createElement(PortadaIbiza, { titulo: 'Contratar Disco Móvil en Ibiza' }), createElement(TiraCalas), createElement(AtardecerIbiza)));

describe('páginas de Ibiza', () => {
  it('mantiene el titular de la página como h1', () => {
    expect(html).toMatch(/<h1[^>]*>Contratar Disco Móvil en Ibiza<\/h1>/);
  });

  it('todas las fotos existen', () => {
    const fotos = [...html.matchAll(/src="(\/images\/[^"]+)"/g)].map(m => m[1]);
    expect(fotos.length).toBeGreaterThan(FOTOS_IBIZA.length);
    for (const f of fotos) expect(fs.existsSync(`public${f}`), f).toBe(true);
  });

  it('cada foto lleva su crédito con licencia', () => {
    expect(html.match(/Foto: [^<]*(<!-- -->)?[^<]*/g)!.length).toBe(FOTOS_IBIZA.length + 2);
    expect(html.match(/commons\.wikimedia\.org/g)!.length).toBe(FOTOS_IBIZA.length + 2);
  });
});
