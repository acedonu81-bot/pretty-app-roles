import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GUIAS_DJ_BODA } from '@/data/guiasCiudad';
import { PRECIOS_BODA, euros, respuestaPrecioBoda, type CiudadBoda } from '@/data/preciosBodaCiudad';

const APARTE = ['BlogDJBodaMadrid.tsx', 'BlogDJBodaCivil.tsx', 'BlogDJBodaVsDiscoteca.tsx'];
const guias = readdirSync('src/pages').filter(f => /^BlogDJBoda.*\.tsx$/.test(f) && !APARTE.includes(f));

describe('precios de las guías de boda por ciudad', () => {
  it('hay datos para todas las ciudades menos Madrid, que tiene los suyos', () => {
    expect(Object.keys(PRECIOS_BODA).sort()).toEqual(GUIAS_DJ_BODA.map(([s]) => s).filter(s => s !== 'madrid').sort());
    expect(guias).toHaveLength(Object.keys(PRECIOS_BODA).length);
  });

  it('cada guía usa los de su ciudad y no lleva euros ni comparaciones escritos a mano', () => {
    for (const f of guias) {
      const s = readFileSync(`src/pages/${f}`, 'utf8');
      const slug = s.match(/ciudad="([a-z-]+)"/)?.[1];
      expect(s, f).toContain(`/blog/dj-bodas-${slug}`);
      expect(s, f).toContain(`respuestaPrecioBoda('${slug}')`);
      expect(s.match(/\d ?€|media nacional|más económic|muy competitiv/g), f).toBeNull();
    }
  });

  it('las cifras tienen sentido y la respuesta dice de dónde salen', () => {
    for (const [c, p] of Object.entries(PRECIOS_BODA)) {
      expect(p.desde, c).toBeLessThan(p.hasta);
      const r = respuestaPrecioBoda(c as CiudadBoda);
      expect(r).toContain('XPEAK');
      expect(r).toContain('Bodas.net');
    }
    expect(euros(1250)).toBe('1.250');
  });
});
