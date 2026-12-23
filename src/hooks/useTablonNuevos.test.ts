import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));
import { useTablonNuevos, CLAVE_VISTO } from './useTablonNuevos';

beforeEach(() => { rpc.mockReset(); localStorage.clear(); });

describe('useTablonNuevos', () => {
  it('sin visita guardada cuenta los publicados de los últimos 14 días', async () => {
    rpc.mockResolvedValue({ data: 3, error: null });
    const { result } = renderHook(() => useTablonNuevos('yo'));
    await waitFor(() => expect(result.current.nuevos).toBe(3));
    const desde = Date.parse(rpc.mock.calls[0][1].p_desde);
    expect(Math.round((Date.now() - desde) / 86400000)).toBe(14);
  });

  it('sin sesión no pregunta nada', () => {
    renderHook(() => useTablonNuevos(undefined));
    expect(rpc).not.toHaveBeenCalled();
  });

  it('marcarVisto apaga el verde y guarda la hora', async () => {
    rpc.mockResolvedValue({ data: 2, error: null });
    const { result } = renderHook(() => useTablonNuevos('yo'));
    await waitFor(() => expect(result.current.nuevos).toBe(2));
    act(() => result.current.marcarVisto());
    expect(result.current.nuevos).toBe(0);
    expect(localStorage.getItem(CLAVE_VISTO)).toBeTruthy();
  });
});
