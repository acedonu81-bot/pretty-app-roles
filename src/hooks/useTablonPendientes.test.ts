import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import { useTablonPendientes } from './useTablonPendientes';

beforeEach(() => { rpc.mockReset(); rpc.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }], error: null }); });

describe('useTablonPendientes', () => {
  it('cuenta los anuncios por aprobar', async () => {
    const { result } = renderHook(() => useTablonPendientes(true));
    await waitFor(() => expect(result.current).toBe(2));
  });
  it('quien no es admin no pregunta', () => {
    const { result } = renderHook(() => useTablonPendientes(false));
    expect(result.current).toBe(0);
    expect(rpc).not.toHaveBeenCalled();
  });
});
