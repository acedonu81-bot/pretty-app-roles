import { describe, expect, it } from 'vitest';
import { FIESTA_EJEMPLO } from './unEvento';
import { PRECIOS_ANUALES, subscriptionPlans } from './subscriptions';

describe('con un solo evento pagas todo el año', () => {
  it('sigue siendo verdad en los dos planes, por años y mes a mes', () => {
    expect(FIESTA_EJEMPLO.horas * FIESTA_EJEMPLO.hora).toBe(FIESTA_EJEMPLO.total);
    for (const id of ['starter', 'business'] as const) {
      expect(FIESTA_EJEMPLO.total).toBeGreaterThan(PRECIOS_ANUALES[id]);
      expect(FIESTA_EJEMPLO.total).toBeGreaterThan(subscriptionPlans.find(p => p.id === id)!.monthlyPrice * 12);
    }
  });
});
