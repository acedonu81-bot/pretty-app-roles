// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';

type Ruta = { src?: string; headers?: Record<string, string>; continue?: boolean };
const rutas: Ruta[] = JSON.parse(readFileSync('vercel.json', 'utf8')).routes;
// En vercel.json gana la última regla con `continue` que coincide.
const cache = (url: string) => rutas
  .filter(r => r.continue && r.src && r.headers?.['Cache-Control'] && new RegExp(`^${r.src.replace(/^\^|\$$/g, '')}$`).test(url))
  .map(r => r.headers!['Cache-Control']).pop();

// 28 dic 2026: la regla de imágenes pisaba la de /assets y las fuentes propias salían con max-age=0.
describe('caché de archivos', () => {
  it('lo de /assets lleva huella en el nombre: un año, también fuentes e imágenes', () => {
    for (const u of ['/assets/index-abc.js', '/assets/inter-latin-abc.woff2', '/assets/foto-abc.webp']) expect(cache(u)).toContain('immutable');
  });
  it('lo de fuera de /assets se revisa en cada visita', () => {
    expect(cache('/videos/hero-poster.webp')).toContain('max-age=0');
    expect(cache('/favicon.ico')).toContain('max-age=0');
  });
});
