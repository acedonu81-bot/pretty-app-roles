import { describe, expect, it } from 'vitest';
import { NOCHE, teSobran } from './unEvento';
import { EVENTO_MINIMO } from '@/components/UnEvento';
import { subscriptionPlans } from './subscriptions';

describe('con un solo evento pagas todo el año', () => {
  it('es verdad en los dos planes, por años y mes a mes', () => {
    expect(NOCHE.horas * NOCHE.hora).toBe(NOCHE.total);
    expect(teSobran(NOCHE.total, 'starter')).toBe(320.1);
    for (const id of ['starter', 'business'] as const) {
      expect(NOCHE.total).toBeGreaterThan(subscriptionPlans.find(p => p.id === id)!.monthlyPrice * 12);
      // Ni moviendo la barra al mínimo deja de cumplirse el titular.
      expect(teSobran(EVENTO_MINIMO, id)).toBeGreaterThan(0);
    }
  });
});
