// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { argsDeCompra, planDeProducto } from './appleCompras.ts';

const U = '11111111-2222-3333-4444-555555555555';
const tx = {
  bundleId: 'com.xpeak.app', productId: 'com.xpeak.app.premium.anual', originalTransactionId: '200',
  purchaseDate: 1000, expiresDate: 5000, signedDate: 2000, appAccountToken: U.toUpperCase(), environment: 'Sandbox',
};

describe('compras de Apple', () => {
  it('traduce cada producto a su plan y rechaza los demás', () => {
    expect(planDeProducto('com.xpeak.app.profesional.mensual')).toEqual({ plan: 'starter', ciclo: 'mensual' });
    expect(planDeProducto('com.xpeak.app.premium.anual')).toEqual({ plan: 'business', ciclo: 'anual' });
    for (const x of ['com.xpeak.app.premium', 'x.com.xpeak.app.premium.anual', null]) expect(planDeProducto(x)).toBeNull();
  });
  it('prepara la compra con la cuenta que la hizo', () => {
    expect(argsDeCompra(tx, U)).toMatchObject({ p_user: U, p_token: U, p_original: '200', p_plan: 'business', p_ciclo: 'anual',
      p_expira: new Date(5000).toISOString(), p_revocada: null, p_renueva: null, p_entorno: 'Sandbox' });
  });
  it('recoge el reembolso y la baja', () => {
    expect(argsDeCompra({ ...tx, revocationDate: 3000 }, null, { autoRenewStatus: 0 })).toMatchObject({ p_user: null, p_revocada: new Date(3000).toISOString(), p_renueva: false });
  });
  it('rechaza un entorno que no sea de Apple o que falte', () => {
    for (const environment of [undefined, 'Xcode', 'LocalTesting']) expect(argsDeCompra({ ...tx, environment }, U)).toEqual({ error: 'compra_incompleta' });
  });
  it('rechaza otra app, otro producto, la sustituida y la incompleta', () => {
    expect(argsDeCompra({ ...tx, bundleId: 'com.otra' }, U)).toEqual({ error: 'otra_app' });
    expect(argsDeCompra({ ...tx, productId: 'x' }, U)).toEqual({ error: 'producto_desconocido' });
    expect(argsDeCompra({ ...tx, isUpgraded: true }, U)).toEqual({ error: 'sustituida' });
    expect(argsDeCompra({ ...tx, expiresDate: undefined }, U)).toEqual({ error: 'compra_incompleta' });
  });
});
