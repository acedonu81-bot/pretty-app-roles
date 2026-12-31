import { describe, expect, it } from 'vitest';
import { CORDOBA, DIAS_MES, OVIEDO, diasDeLluvia, temperatura } from './climaBodas';

describe('clima de las guías de boda', () => {
  it('el calendario de Oviedo tiene los días de lluvia de AEMET', () => {
    OVIEDO.lluvia.forEach((n, mes) => {
      const s = diasDeLluvia(mes);
      expect(s.size).toBe(Math.round(n));
      expect(Math.max(...s)).toBeLessThan(DIAS_MES[mes]);
    });
  });
  it('la temperatura toca la máxima a las 17:00 y la mínima a las 7:00, sin saltos', () => {
    const [max, min] = [CORDOBA.max[6], CORDOBA.min[6]];
    expect(temperatura(max, min, 17 * 60)).toBeCloseTo(max);
    expect(temperatura(max, min, 7 * 60)).toBeCloseTo(min);
    for (let m = 0; m < 1440; m += 15) expect(Math.abs(temperatura(max, min, m + 15) - temperatura(max, min, m))).toBeLessThan(1);
  });
});
