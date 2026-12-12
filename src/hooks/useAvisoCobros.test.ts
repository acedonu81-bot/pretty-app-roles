import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

let movimientos: { tipo: string; fecha: string; importe: number; persona: null }[] = [];
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: { invoke: vi.fn(async () => ({ data: { movimientos, suscripciones: [] } })) },
    auth: { getUser: vi.fn(async () => ({ data: { user: { user_metadata: {} } } })), updateUser: vi.fn() },
  },
}));

import { useAvisoCobros } from './useAvisoCobros';

const cobroNuevo = () => { movimientos = [{ tipo: 'cobro', fecha: new Date().toISOString(), importe: 1999, persona: null }]; };

beforeEach(() => { vi.useFakeTimers(); movimientos = []; });
afterEach(() => { vi.useRealTimers(); });

describe('useAvisoCobros', () => {
  it('se entera de un cobro nuevo en menos de dos minutos, sin recargar', async () => {
    const { result } = renderHook(() => useAvisoCobros(true));
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    expect(result.current.hayCobro).toBe(false);
    cobroNuevo();
    await act(async () => { await vi.advanceTimersByTimeAsync(120_000); });
    expect(result.current.hayCobro).toBe(true);
  });

  it('al volver a la pestaña vuelve a mirar al momento', async () => {
    const { result } = renderHook(() => useAvisoCobros(true));
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    cobroNuevo();
    await act(async () => { await vi.advanceTimersByTimeAsync(31_000); }); // caduca la lectura guardada
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); await vi.advanceTimersByTimeAsync(100); });
    expect(result.current.hayCobro).toBe(true);
  });
});
