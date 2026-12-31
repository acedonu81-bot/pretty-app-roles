import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Un artículo rehecho a mano no sirve de nada si vercel.json lo sigue mandando a
// otra página: pasó el 31 dic con tres de maquillaje.
describe('artículos rehechos a mano', () => {
  it('ninguno está redirigido en vercel.json', () => {
    const v = readFileSync('vercel.json', 'utf8');
    const malos = readdirSync('src/pages').filter(f => f.startsWith('Blog') && f.endsWith('.tsx'))
      .map(f => readFileSync(`src/pages/${f}`, 'utf8')).filter(t => t.includes('<GuiaRevista'))
      .map(t => t.match(/const path = '([^']+)'/)?.[1]).filter((p): p is string => !!p && v.includes(`"src": "${p}", "status": 301`));
    expect(malos).toEqual([]);
  });
});
