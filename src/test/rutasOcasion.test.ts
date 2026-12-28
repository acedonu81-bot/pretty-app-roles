import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROLES_POR_OCASION } from '@/pages/OccasionLanding';

// El sitemap, el HTML previo y los enlaces entre páginas salen de ROLES_POR_OCASION, pero la
// página solo existe si tiene su <Route>. Con técnico de sonido faltaba: 14 páginas enlazaban
// a un «Página no encontrada» que además se anunciaba a Google (28 dic 2026).
describe('páginas por ocasión', () => {
  const app = readFileSync('src/App.tsx', 'utf8');
  const rutas = Object.entries(ROLES_POR_OCASION).flatMap(([o, roles]) => roles.map(r => `/${o}/contratar-${r}`));

  it.each(rutas)('%s tiene ruta en App.tsx', ruta => {
    expect(app).toContain(`path="${ruta}"`);
  });

  it('las dos retiradas redirigen a la página nacional', () => {
    const { routes } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { routes: { src?: string; status?: number; headers?: Record<string, string> }[] };
    for (const ruta of ['/boda/contratar-tecnico-sonido', '/evento-empresa/contratar-tecnico-sonido']) {
      const r = routes.find(x => x.status === 301 && x.src && new RegExp(`^${x.src}$`).test(ruta));
      expect(r?.headers?.Location).toBe('/contratar-tecnico-sonido');
    }
  });
});
