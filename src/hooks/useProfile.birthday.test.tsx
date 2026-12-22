import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import type { ReactNode } from 'react';

// La fecha de nacimiento era legible sin login en profiles (auditoría 22 dic 2026):
// se lee y se guarda solo en profile_private_data.
const llamadas: { tabla: string; op: string; datos?: any }[] = [];
let errorPrivado: { message: string } | null = null;

function consulta(tabla: string) {
  let op = 'select';
  const fila = tabla === 'profile_private_data' ? { phone: '600', birthday: '1990-05-01' } : null;
  const q: any = {
    select: (cols: string) => { llamadas.push({ tabla, op: 'select', datos: cols }); return q; },
    update: (d: unknown) => { op = 'update'; llamadas.push({ tabla, op, datos: d }); return q; },
    upsert: (d: unknown) => { op = 'upsert'; llamadas.push({ tabla, op, datos: d }); return q; },
    eq: () => q, order: () => q,
    maybeSingle: async () => ({ data: fila, error: null }),
    then: (ok: any, ko: any) => Promise.resolve({
      data: tabla === 'profiles' && op === 'select' ? [{ id: 'p1', user_id: 'u1', is_primary: true, role: 'dj', roles: ['dj'], birthday: null }] : null,
      error: tabla === 'profile_private_data' && op === 'upsert' ? errorPrivado : null,
    }).then(ok, ko),
  };
  return q;
}
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: (t: string) => consulta(t), rpc: async () => ({ data: null, error: null }) },
}));
const usuario = { id: 'u1' };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: usuario }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { ProfileProvider, useProfile } from './useProfile';
const wrapper = ({ children }: { children: ReactNode }) => <ProfileProvider>{children}</ProfileProvider>;
const montar = async () => {
  const h = renderHook(() => useProfile(), { wrapper });
  await waitFor(() => expect(h.result.current.loading).toBe(false));
  return h;
};

describe('useProfile: teléfono y fecha de nacimiento privados', () => {
  beforeEach(() => { llamadas.length = 0; errorPrivado = null; });

  it('la lee de profile_private_data y no la pide a profiles', async () => {
    const { result } = await montar();
    expect(result.current.birthday).toBe('1990-05-01');
    expect(result.current.phone).toBe('600');
    llamadas.filter(l => l.tabla === 'profiles' && l.op === 'select').forEach(l => expect(l.datos).not.toMatch(/birthday/));
  });

  it('la guarda en la tabla privada y el resto en profiles', async () => {
    const { result } = await montar();
    let ok = false;
    await act(async () => { ok = await result.current.updateField({ birthday: '1991-01-02', zone: 'Madrid' }); });
    expect(ok).toBe(true);
    expect(llamadas).toContainEqual({ tabla: 'profile_private_data', op: 'upsert', datos: { user_id: 'u1', birthday: '1991-01-02' } });
    expect(llamadas).toContainEqual({ tabla: 'profiles', op: 'update', datos: { zone: 'Madrid' } });
    expect(result.current.birthday).toBe('1991-01-02');
  });

  it('se puede borrar', async () => {
    const { result } = await montar();
    await act(async () => { await result.current.updateField({ birthday: null }); });
    expect(llamadas).toContainEqual({ tabla: 'profile_private_data', op: 'upsert', datos: { user_id: 'u1', birthday: null } });
    expect(llamadas.some(l => l.tabla === 'profiles' && l.op === 'update')).toBe(false);
  });

  it('el teléfono también se puede borrar', async () => {
    const { result } = await montar();
    await act(async () => { await result.current.updateField({ phone: null }); });
    expect(llamadas).toContainEqual({ tabla: 'profile_private_data', op: 'upsert', datos: { user_id: 'u1', phone: null } });
    expect(llamadas.some(l => l.tabla === 'profiles' && l.op === 'update')).toBe(false);
    expect(result.current.phone).toBeNull();
  });

  it('si falla al guardar, avisa y no la da por guardada', async () => {
    const { result } = await montar();
    errorPrivado = { message: 'fallo' };
    let ok = true;
    await act(async () => { ok = await result.current.updateField({ birthday: '1991-01-02' }); });
    expect(ok).toBe(false);
    expect(result.current.birthday).toBe('1990-05-01');
  });
});
