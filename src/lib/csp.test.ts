// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// La barra reproduce hearthis con <audio> propio: sin estos orígenes la web
// publicada lo bloquea, y en local no se nota porque no hay cabeceras (14 dic 2026).
describe('reglas de seguridad de la web', () => {
  const texto = readFileSync('vercel.json', 'utf8');
  const medios = [...texto.matchAll(/media-src ([^;"]+)/g)].map(m => m[1].split(' '));

  it('dejan sonar el audio de hearthis, incluidos sus servidores', () => {
    expect(medios.length).toBeGreaterThan(0);
    for (const m of medios) expect(m).toEqual(expect.arrayContaining(['https://hearthis.app', 'https://hearthis.at', 'https://*.hearthis.at']));
  });
});
