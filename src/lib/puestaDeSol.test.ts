import { describe, expect, it } from 'vitest';
import { alturaSol, enHora, puestaDeSol } from './puestaDeSol';

const cerca = (min: number, h: number, m: number) => expect(Math.abs(min - (h * 60 + m))).toBeLessThanOrEqual(4);

describe('puesta de sol', () => {
  // Horas del Observatorio Astronómico Nacional para Madrid.
  it('Madrid en los solsticios', () => {
    cerca(puestaDeSol(new Date('2027-06-21'), 40.42, -3.7), 21, 48);
    cerca(puestaDeSol(new Date('2027-12-21'), 40.42, -3.7), 17, 51);
  });
  it('Canarias va con su hora', () => {
    const tenerife = puestaDeSol(new Date('2027-06-21'), 28.47, -16.25, 'Atlantic/Canary');
    cerca(tenerife, 21, 4);
  });
  it('la altura del sol cuadra con la puesta y con el mediodía', () => {
    const d = new Date('2027-05-15');
    expect(alturaSol(d, 14 * 60 + 11, 40.42, -3.7)).toBeCloseTo(68.4, 0);
    expect(Math.abs(alturaSol(d, puestaDeSol(d, 40.42, -3.7), 40.42, -3.7) + 0.83)).toBeLessThan(0.5);
    const t = puestaDeSol(d, 28.47, -16.25, 'Atlantic/Canary');
    expect(Math.abs(alturaSol(d, t, 28.47, -16.25, 'Atlantic/Canary') + 0.83)).toBeLessThan(0.5);
  });
  it('escribe la hora', () => { expect(enHora(21 * 60 + 5)).toBe('21:05'); });
});
