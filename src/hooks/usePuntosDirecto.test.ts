import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import { usePuntosDirecto } from './usePuntosDirecto';

describe('usePuntosDirecto', () => {
  beforeEach(() => rpc.mockReset());
  it('lee la primera fila', async () => {
    rpc.mockResolvedValue({ data: [{ total: 300, meta: 1000, pendiente: false }], error: null });
    const { result } = renderHook(() => usePuntosDirecto());
    await waitFor(() => expect(result.current.cargado).toBe(true));
    expect(result.current.total).toBe(300);
    expect(rpc).toHaveBeenCalledWith('mis_puntos_directo');
  });
  it('error: total 0 y cargado', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'x' } });
    const { result } = renderHook(() => usePuntosDirecto());
    await waitFor(() => expect(result.current.cargado).toBe(true));
    expect(result.current).toEqual({ total: 0, pendiente: false, cargado: true });
  });
  it('array vacío: valores por defecto', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const { result } = renderHook(() => usePuntosDirecto());
    await waitFor(() => expect(result.current.cargado).toBe(true));
    expect(result.current).toEqual({ total: 0, pendiente: false, cargado: true });
  });
  it('rpc que lanza: mismo respaldo, sin lanzar', async () => {
    rpc.mockImplementation(() => { throw new Error('red'); });
    const { result } = renderHook(() => usePuntosDirecto());
    await waitFor(() => expect(result.current.cargado).toBe(true));
    expect(result.current).toEqual({ total: 0, pendiente: false, cargado: true });
  });
  it('pendiente true se respeta', async () => {
    rpc.mockResolvedValue({ data: [{ total: 100, meta: 1000, pendiente: true }], error: null });
    const { result } = renderHook(() => usePuntosDirecto());
    await waitFor(() => expect(result.current.cargado).toBe(true));
    expect(result.current).toEqual({ total: 100, pendiente: true, cargado: true });
  });
});
