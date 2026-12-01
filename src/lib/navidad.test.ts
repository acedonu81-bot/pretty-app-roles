// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { navidadActiva } from './navidad';
import { dia25nActivo } from './dia25n';
import { esBlackFriday } from './subscriptions';

describe('navidadActiva', () => {
  it('se enciende el 1 dic, incluye Reyes y se apaga el 7 ene', () => {
    expect(navidadActiva(new Date('2026-11-30T23:59:00+01:00'))).toBe(false);
    expect(navidadActiva(new Date('2026-12-01T00:00:00+01:00'))).toBe(true);
    expect(navidadActiva(new Date('2026-12-31T23:30:00+01:00'))).toBe(true);
    expect(navidadActiva(new Date('2027-01-06T23:59:00+01:00'))).toBe(true);
    expect(navidadActiva(new Date('2027-01-07T00:00:00+01:00'))).toBe(false);
  });
  it('nunca coincide con el 25N ni con Black Friday', () => {
    for (let d = 1; d <= 30; d++) {
      const f = new Date(`2026-11-${String(d).padStart(2, '0')}T12:00:00+01:00`);
      expect(navidadActiva(f) && (dia25nActivo(f) || esBlackFriday(f))).toBe(false);
    }
  });
});

import { faseNavidad } from './navidad';
describe('faseNavidad', () => {
  it('Papá Noel hasta el 25 dic, Reyes desde el 26', () => {
    expect(faseNavidad(new Date('2026-12-01T10:00:00+01:00'))).toBe('papanoel');
    expect(faseNavidad(new Date('2026-12-25T23:59:00+01:00'))).toBe('papanoel');
    expect(faseNavidad(new Date('2026-12-26T00:00:00+01:00'))).toBe('reyes');
    expect(faseNavidad(new Date('2027-01-06T20:00:00+01:00'))).toBe('reyes');
  });
});
