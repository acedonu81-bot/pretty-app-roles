// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { huellaDePrueba, esPagoReal } from './pruebaTarjeta.ts';

const env = { STRIPE_PRICE_STARTER_MENSUAL: 'p_s', STRIPE_PRICE_BUSINESS_MENSUAL: 'p_b' };
const sub = (o: object = {}, price = 'p_s') => ({
  status: 'trialing', items: { data: [{ price: { id: price } }] },
  default_payment_method: { card: { fingerprint: 'huella1' } }, ...o,
});

describe('mes de prueba: una tarjeta, una prueba', () => {
  it('solo mira la tarjeta de quien está en el mes de prueba, en los dos planes', () => {
    expect(huellaDePrueba(sub(), env)).toBe('huella1');
    expect(huellaDePrueba(sub({ status: 'active' }), env)).toBeNull();
    expect(huellaDePrueba(sub({ status: 'canceled' }), env)).toBeNull();
    expect(huellaDePrueba(sub({}, 'p_b'), env)).toBe('huella1');
    expect(huellaDePrueba(sub({}, 'otro'), env)).toBeNull();
    expect(huellaDePrueba(sub({ default_payment_method: null }), env)).toBeNull();
  });
});

describe('primer pago real', () => {
  const f = { status: 'paid', amount_paid: 699, billing_reason: 'subscription_cycle' };
  it('cuenta la factura pagada, no la de 0 € ni la pendiente', () => {
    expect(esPagoReal(f)).toBe(true);
    expect(esPagoReal({ ...f, amount_paid: 0 })).toBe(false);
    expect(esPagoReal({ ...f, status: 'open' })).toBe(false);
    expect(esPagoReal({ ...f, billing_reason: 'manual' })).toBe(false);
    expect(esPagoReal('in_123')).toBe(false);
    expect(esPagoReal(null)).toBe(false);
  });
});
