import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Dos guías enlazaban a /directorio/peluqueria y /directorio/promotor, que no existen (404). 31 dic 2026. */
it('los blogs solo enlazan a directorios que existen', () => {
  const pagina = readFileSync('src/pages/DirectorioPublico.tsx', 'utf8');
  const config = pagina.slice(pagina.search(/ROL_CONFIG|ROLES|CONFIG/));
  const rotos = readdirSync('src/pages').filter(f => /^Blog.*\.tsx$/.test(f)).flatMap(f =>
    [...readFileSync(`src/pages/${f}`, 'utf8').matchAll(/["'`]\/directorio\/([a-z-]+)/g)]
      .map(m => m[1]).filter(s => !new RegExp(`^  '?${s}'?: \\{`, 'm').test(config)).map(s => `${f}: ${s}`));
  expect(rotos).toEqual([]);
});
