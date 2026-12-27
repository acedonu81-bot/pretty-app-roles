import { beforeEach, describe, expect, it, vi } from 'vitest';

const { nativo, invoke } = vi.hoisted(() => ({
  nativo: { productos: vi.fn(), comprar: vi.fn(), pendientes: vi.fn(), restaurar: vi.fn(), terminar: vi.fn(), gestionar: vi.fn(), addListener: vi.fn() },
  invoke: vi.fn(),
}));
vi.mock('@capacitor/core', () => ({ registerPlugin: () => nativo }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));

import { comprar, idProducto, presentarPendientes, restaurar } from './comprasApple';

const falla = (error: string) => ({ data: null, error: { context: { json: async () => ({ error }) } } });
beforeEach(() => {
  vi.clearAllMocks();
  nativo.terminar.mockResolvedValue(undefined);
  nativo.comprar.mockResolvedValue({ estado: 'comprada', firma: 'f1', transaccion: '1' });
});

describe('compras de Apple', () => {
  it('compra con la cuenta de XPEAK y la cierra cuando el servidor la guarda', async () => {
    invoke.mockResolvedValue({ data: { resultado: 'ok' }, error: null });
    expect(await comprar('business', 'anual', 'u1')).toBe('activa');
    expect(nativo.comprar).toHaveBeenCalledWith({ id: 'com.xpeak.app.premium.anual', usuario: 'u1' });
    expect(invoke).toHaveBeenCalledWith('apple-compra', expect.objectContaining({ body: { firma: 'f1' } }));
    expect(nativo.terminar).toHaveBeenCalledWith({ transaccion: '1' });
  });
  it('si el servidor falla, no la cierra: Apple la volverá a entregar', async () => {
    invoke.mockResolvedValue(falla('no_guardada'));
    expect(await comprar('starter', 'mensual', 'u1')).toBe('sin_guardar');
    expect(nativo.terminar).not.toHaveBeenCalled();
  });
  it('cancelar o quedar pendiente no llama al servidor', async () => {
    for (const estado of ['cancelada', 'pendiente']) {
      nativo.comprar.mockResolvedValue({ estado });
      expect(await comprar('starter', 'mensual', 'u1')).toBe(estado);
    }
    expect(invoke).not.toHaveBeenCalled();
  });
  it('avisa si la compra es de otra cuenta y no la cierra', async () => {
    nativo.restaurar.mockResolvedValue({ compras: [{ firma: 'f', transaccion: '9' }] });
    invoke.mockResolvedValue(falla('otra_cuenta'));
    expect(await restaurar()).toBe('otra_cuenta');
    expect(nativo.terminar).not.toHaveBeenCalled();
  });
  it('presenta todas las pendientes aunque una falle', async () => {
    nativo.pendientes.mockResolvedValue({ compras: [{ firma: 'a', transaccion: '1' }, { firma: 'b', transaccion: '2' }] });
    invoke.mockRejectedValueOnce(new Error('red')).mockResolvedValueOnce({ data: { resultado: 'ok' }, error: null });
    expect(await presentarPendientes()).toBe('activa');
    expect(nativo.terminar).toHaveBeenCalledTimes(1);
  });
  it('sin compras que restaurar lo dice', async () => {
    nativo.restaurar.mockResolvedValue({ compras: [] });
    expect(await restaurar()).toBeNull();
    nativo.restaurar.mockRejectedValue({ code: 'CANCELADO' });
    expect(await restaurar()).toBe('cancelada');
  });
  it('los nombres coinciden con los del servidor', () => {
    expect(idProducto('starter', 'mensual')).toBe('com.xpeak.app.profesional.mensual');
  });
});
