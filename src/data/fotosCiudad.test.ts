import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fotoCiudad } from './fotosCiudad';

const usadas = new Set(readdirSync('src/pages').filter(f => /^Blog.*\.tsx$/.test(f))
  .flatMap(f => [...readFileSync(`src/pages/${f}`, 'utf8').matchAll(/fotoCiudad\('([^']+)'\)/g)].map(m => m[1])));

describe('fotoCiudad', () => {
  it('tiene foto, archivo y autor para cada ciudad que usa un blog', () => {
    expect(usadas.size).toBeGreaterThan(50);
    const mal = [...usadas].filter(s => { const f = fotoCiudad(s); return !f?.credito.autor || !existsSync(`public${f.src}`); });
    expect(mal).toEqual([]);
  });
  it('no inventa foto para una ciudad que no tiene', () => { expect(fotoCiudad('atlantida')).toBeUndefined(); });
});
