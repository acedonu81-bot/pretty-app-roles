import { describe, expect, it } from 'vitest';
import { rangoMes } from './AdminEntregasPremium';

describe('rangoMes', () => {
  it('mes natural en hora de Madrid', () => {
    const r = rangoMes(new Date('2026-12-07T10:00:00Z'));
    expect(r.desde).toBe('2026-12-01');
    expect(r.hasta).toBe('2027-01-01');
  });
  it('el último minuto de noviembre en Madrid aún es noviembre', () => {
    const r = rangoMes(new Date('2026-11-30T22:59:00Z'));
    expect(r.desde).toBe('2026-11-01');
    expect(r.hasta).toBe('2026-12-01');
  });
  it('a medianoche de Madrid entra el mes nuevo', () => {
    expect(rangoMes(new Date('2026-11-30T23:30:00Z')).desde).toBe('2026-12-01');
  });
});
