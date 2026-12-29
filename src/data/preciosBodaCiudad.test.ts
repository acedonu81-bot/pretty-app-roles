import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GUIAS_DJ_BODA } from '@/data/guiasCiudad';
import { PRECIOS_BODA, respuestaPrecioBoda, type CiudadBoda } from '@/data/preciosBodaCiudad';
import { euros } from '@/data/tarifasDj';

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
    for (const [c, t] of Object.entries(PRECIOS_BODA)) {
      expect(t.p25, c).toBeLessThan(t.p75);
      const r = respuestaPrecioBoda(c as CiudadBoda);
      expect(r).toContain('XPEAK');
      expect(r).toContain('470-590 €');
    }
    expect(euros(1250)).toBe('1.250');
  });

  it('las guías de DJ y sus datos no citan a Bodas.net: es competencia', () => {
    const paginas = readdirSync('src/pages').filter(f => /DJ|Disco|Musica|Saxo|Cantante|Grupo/.test(f) && f.endsWith('.tsx')).map(f => `src/pages/${f}`);
    const datos = ['tarifasDj', 'preciosDjFuentes', 'preciosBodaCiudad'].map(d => `src/data/${d}.ts`);
    for (const f of [...paginas, ...datos, 'src/components/PreciosDj.tsx', 'src/components/PreciosBodaCiudad.tsx', 'public/llms.txt']) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/bodas\.net/i);
    }
  });
});
