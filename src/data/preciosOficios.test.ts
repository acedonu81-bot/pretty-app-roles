import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STAFF, STAFF_HORA } from '@/data/preciosDjFuentes';
import { MAQUILLAJE, MINIMO_JORNADA, NOVIA, rangoPersonal, respuestaOficio } from '@/data/preciosOficios';

const GUIAS = readdirSync('src/pages').filter(f => /^Blog(Camareros|PrecioAzafatas|Maquillaje)[A-Z]?\w*\.tsx$/.test(f));
/** Guías nacionales: sus descripciones llevan la cifra escrita, y aquí se comprueba. */
const NACIONALES: Record<string, string[]> = {
  'BlogPrecioAzafatas.tsx': ['14,50 a 23,75 €'],
  'BlogMaquillajeBoda.tsx': [MAQUILLAJE.novia.replace('-', ' a '), MAQUILLAJE.prueba.replace('-', ' a ')],
  'BlogCamarerosPrecio.tsx': ['12 a 20 €', '1.250,91 €', '10 a 11 €'], // Qamarero, con enlace en la propia guía
};

describe('guías de camareros, azafatas y maquillaje: ningún precio sin fuente', () => {
  it('están todas', () => expect(GUIAS.length).toBeGreaterThanOrEqual(187));

  it.each(GUIAS)('%s', f => {
    let s = readFileSync(`src/pages/${f}`, 'utf8');
    for (const c of NACIONALES[f] ?? []) s = s.split(c).join('');
    expect(s.match(/\d ?€|€ ?\d|\d ?euros|bodas\.net|cronoshare|media nacional|más baratas?|más caras? (de|que) /gi)).toBeNull();
    expect(s).toMatch(/<Precios(Oficio|Dj)/); // las dos tablas llevan sus fuentes debajo
  });

  it('las cifras calculadas salen como se espera', () => {
    expect(STAFF.rango).toBe('14,50-23,75 €');
    expect([STAFF_HORA.p25, STAFF_HORA.p75]).toEqual([14.5, 23.75]);
    expect(NOVIA).toHaveLength(27);
    expect(MAQUILLAJE.novia).toBe('65-145 €');
    expect(MAQUILLAJE.noviaMadrid).toBe('60-125 €');
    expect(rangoPersonal(8)).toBe('116-190 €');
    expect(respuestaOficio('camareros', 'Cuenca')).toContain(MINIMO_JORNADA.a2027);
    const llms = readFileSync('public/llms.txt', 'utf8');
    expect(llms).toContain(MAQUILLAJE.novia);
    expect(llms).toContain(STAFF.rango);
  });
});
