import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

const estado = vi.hoisted(() => ({ fila: null as { role: string } | null }));
const usuario = vi.hoisted(() => ({ user: { id: 'u1' }, loading: false }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => usuario }));
vi.mock('@/integrations/supabase/client', () => {
  const q = { select: () => q, eq: () => q, maybeSingle: () => Promise.resolve({ data: estado.fila, error: null }) };
  return { supabase: { from: () => q } };
});
import { useIsAdmin } from '../useIsAdmin';

beforeEach(() => localStorage.clear());

it('el navegador de un admin deja de contar en las visitas', async () => {
  estado.fila = { role: 'admin' };
  const { result } = renderHook(() => useIsAdmin());
  await waitFor(() => expect(result.current.isAdmin).toBe(true));
  expect(localStorage.getItem('xpeak_interno')).toBe('1');
});

it('el de un usuario normal sigue contando', async () => {
  estado.fila = null;
  const { result } = renderHook(() => useIsAdmin());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(localStorage.getItem('xpeak_interno')).toBeNull();
});
