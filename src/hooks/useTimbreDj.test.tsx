import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { toast, sonarTimbre, filas } = vi.hoisted(() => ({
  toast: vi.fn(), sonarTimbre: vi.fn(async () => true), filas: { actual: [] as object[] },
}));
vi.mock('sonner', () => ({ toast }));
vi.mock('@/lib/timbreDj', async original => ({ ...(await original<object>()), sonarTimbre, prepararAudio: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  const consulta: Record<string, unknown> = {};
  let desde = '';
  for (const m of ['select', 'eq', 'or', 'order']) consulta[m] = () => consulta;
  consulta.gt = (_: string, d: string) => { desde = d; return consulta; };
  consulta.limit = async () => ({ data: (filas.actual as { created_at: string }[]).filter(f => f.created_at > desde) });
  return { supabase: { from: () => consulta, auth: { getSession: async () => ({ data: { session: { user: { id: 'admin' } } } }) } } };
});

import { useTimbreDj } from './useTimbreDj';

const paso = (session_id: string, detalle: string, seg: number) =>
  ({ session_id, user_id: null, detalle, created_at: new Date(Date.UTC(2027, 0, 1, 15, 26, seg)).toISOString() });
const visible = (v: boolean) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: v ? 'visible' : 'hidden' });
};
const pasan20s = () => act(() => vi.advanceTimersByTimeAsync(20_000));

describe('aviso de solicitud en el panel admin', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2027, 0, 1, 15, 26, 0) });
    localStorage.clear(); toast.mockClear(); sonarTimbre.mockClear(); filas.actual = []; visible(true);
  });
  afterEach(() => vi.useRealTimers());

  it('con el panel abierto dos veces, avisa una sola vez por visita', async () => {
    renderHook(() => useTimbreDj(true));
    renderHook(() => useTimbreDj(true));
    filas.actual = [paso('a', 'formulario servicio elegido=Catering ads=si', 3)];
    await pasan20s();
    expect(toast).toHaveBeenCalledTimes(1);
    expect(sonarTimbre).toHaveBeenCalledTimes(1);
  });

  it('dice el último oficio elegido, no el primero', async () => {
    renderHook(() => useTimbreDj(true));
    filas.actual = [paso('a', 'formulario servicio elegido=Catering ads=si', 3), paso('a', 'formulario servicio elegido=DJ ads=si', 5)];
    await pasan20s();
    expect(toast.mock.calls[0][0]).toBe('Alguien está empezando una solicitud: DJ');
  });

  it('otra visita distinta sí avisa', async () => {
    renderHook(() => useTimbreDj(true));
    filas.actual = [paso('a', 'formulario servicio elegido=DJ ads=si', 3)];
    await pasan20s();
    filas.actual = [...filas.actual, paso('b', 'formulario servicio elegido=Mago ads=no', 25)];
    await pasan20s();
    expect(toast).toHaveBeenCalledTimes(2);
  });

  it('una pestaña tapada no se queda el aviso: lo enseña al volver si nadie lo ha visto', async () => {
    visible(false);
    renderHook(() => useTimbreDj(true));
    filas.actual = [paso('a', 'formulario servicio elegido=DJ ads=si', 3)];
    await pasan20s();
    expect(sonarTimbre).toHaveBeenCalledTimes(1);
    expect(toast).not.toHaveBeenCalled();
    visible(true);
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it('si esta pestaña no puede sonar, deja que suene en otra', async () => {
    sonarTimbre.mockResolvedValueOnce(false);
    renderHook(() => useTimbreDj(true));
    filas.actual = [paso('a', 'formulario servicio elegido=DJ ads=si', 3)];
    await pasan20s();
    expect(localStorage.getItem('xpeak_timbre_voz')).toBeNull();
  });
});
