// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { ofertaPremium, extrasOfertaPremium, FIN_OFERTA_PREMIUM } from './stripePlanes.ts';
import { FIN_OFERTA_PREMIUM as FIN_WEB, restanteOferta } from '../../../src/lib/ofertaPremium';

const base = { plan: 'business' as const, ciclo: 'mensual' as const, ahora: new Date('2027-01-10T10:00:00Z'), yaTuvoPlan: false };

describe('oferta de Premium', () => {
  it('vale solo para quien no ha tenido plan, Premium mensual y dentro de plazo', () => {
    expect(ofertaPremium(base)).toBe(true);
    expect(ofertaPremium({ ...base, yaTuvoPlan: true })).toBe(false);
    expect(ofertaPremium({ ...base, ciclo: 'anual' })).toBe(false);
    expect(ofertaPremium({ ...base, plan: 'starter' })).toBe(false);
    expect(ofertaPremium({ ...base, ahora: FIN_OFERTA_PREMIUM })).toBe(false);
  });

  it('cobra 6,99 ahora y empieza la cuota 60 días después', () => {
    const x = extrasOfertaPremium('txr_1');
    expect(x.linea.price_data.unit_amount).toBe(699);
    expect(x.linea.tax_rates).toEqual(['txr_1']);
    expect(x.trial_period_days).toBe(60);
    expect(x.mensaje).not.toMatch(/grat/i);
  });

  it('la web y el cobro acaban el mismo día: 31 ene 2027 a las 23:59 de Madrid', () => {
    expect(FIN_WEB.getTime()).toBe(FIN_OFERTA_PREMIUM.getTime());
    expect(FIN_OFERTA_PREMIUM.toISOString()).toBe('2027-01-31T23:00:00.000Z');
  });

  it('cuenta atrás en días, horas, minutos y segundos; nada al terminar', () => {
    const t = new Date(FIN_WEB.getTime() - (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000);
    expect(restanteOferta(t)).toEqual({ dias: 2, horas: 3, minutos: 4, segundos: 5 });
    expect(restanteOferta(FIN_WEB)).toBeNull();
  });
});
