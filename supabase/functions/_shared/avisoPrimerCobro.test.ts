// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { fechaPrimerCobro } from './avisoPrimerCobro.ts';

const ev = (o: object, type = 'customer.subscription.trial_will_end') => ({ type, data: { object: { trial_end: 1804550400, ...o } } });

describe('aviso del primer cobro', () => {
  it('da la fecha en hora de Madrid', () => {
    expect(fechaPrimerCobro(ev({}))).toBe('9 de marzo de 2027');
  });
  it('no avisa si ya ha cancelado ni en otros eventos', () => {
    expect(fechaPrimerCobro(ev({ cancel_at_period_end: true }))).toBeNull();
    expect(fechaPrimerCobro(ev({ cancel_at: 1804550400 }))).toBeNull();
    expect(fechaPrimerCobro(ev({}, 'customer.subscription.updated'))).toBeNull();
  });
});
