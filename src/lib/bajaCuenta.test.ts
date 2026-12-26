import { describe, it, expect, vi, beforeEach } from 'vitest';

const invoke = vi.fn();
const getUser = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) }, auth: { getUser: () => getUser() } },
}));

import { darDeBaja } from './bajaCuenta';

const sigueViva = { data: { user: { id: 'u' } }, error: null };

describe('darDeBaja', () => {
  beforeEach(() => { invoke.mockReset(); getUser.mockReset(); getUser.mockResolvedValue(sigueViva); });

  it('pone un límite de espera y manda el código de Apple', async () => {
    invoke.mockResolvedValue({ error: null });
    expect(await darDeBaja('abc')).toBe(true);
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith('delete-account', { body: { codigo_apple: 'abc' }, timeout: 20000 });
  });

  it('si la primera orden no llega, lo repite', async () => {
    invoke.mockResolvedValueOnce({ error: new Error('abort') }).mockResolvedValueOnce({ error: null });
    expect(await darDeBaja('')).toBe(true);
    expect(invoke).toHaveBeenCalledTimes(2);
  });

  it('si la cuenta ya no existe, la baja está hecha aunque se perdiera la respuesta', async () => {
    invoke.mockResolvedValue({ error: new Error('abort') });
    getUser.mockResolvedValue({ data: { user: null }, error: { code: 'user_not_found' } });
    expect(await darDeBaja('')).toBe(true);
    expect(invoke).toHaveBeenCalledTimes(1);
  });

  it('sin conexión devuelve false tras dos intentos, sin darla por hecha', async () => {
    invoke.mockResolvedValue({ error: new Error('abort') });
    getUser.mockResolvedValue({ data: { user: null }, error: { name: 'AuthRetryableFetchError' } });
    expect(await darDeBaja('')).toBe(false);
    expect(invoke).toHaveBeenCalledTimes(2);
  });
});
