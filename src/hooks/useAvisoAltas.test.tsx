import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { toast, sonarAlta, bd } = vi.hoisted(() => ({
  toast: vi.fn(), sonarAlta: vi.fn(async () => true),
  bd: { altas: [] as { user_id: string; created_at: string }[], piden: [] as string[], fallo: null as object | null },
}));
vi.mock('sonner', () => ({ toast }));
vi.mock('@/lib/timbreDj', async original => ({ ...(await original<object>()), sonarAlta, prepararAudio: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => {
  let desde = ''; let hasta = '';
  const perfiles: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'order']) perfiles[m] = () => perfiles;
  perfiles.gt = (_: string, d: string) => { desde = d; return perfiles; };
  perfiles.lte = (_: string, d: string) => { hasta = d; return perfiles; };
  perfiles.limit = async () => ({ data: bd.altas.filter(a => a.created_at > desde && a.created_at <= hasta) });
  const solicitudes: Record<string, unknown> = {};
  for (const m of ['select', 'eq']) solicitudes[m] = () => solicitudes;
  solicitudes.in = async (_: string, ids: string[]) => bd.fallo
    ? { data: null, error: bd.fallo }
    : { data: bd.piden.filter(p => ids.includes(p)).map(created_by => ({ created_by })), error: null };
  return { supabase: { from: (t: string) => (t === 'profiles' ? perfiles : solicitudes) } };
});

import { textoAltas, useAvisoAltas } from './useAvisoAltas';

const alta = (user_id: string, role: string, seg: number, zone = 'Madrid') =>
  ({ user_id, role, zone, created_at: new Date(Date.UTC(2027, 0, 1, 15, 26, seg)).toISOString() });
const visible = (v: boolean) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: v ? 'visible' : 'hidden' });
};
const pasan20s = () => act(() => vi.advanceTimersByTimeAsync(20_000));

describe('voz de alta nueva en el panel admin', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: Date.UTC(2027, 0, 1, 15, 26, 0) });
    localStorage.clear(); toast.mockClear(); sonarAlta.mockClear(); visible(true);
    bd.altas = []; bd.piden = []; bd.fallo = null;
  });
  afterEach(() => vi.useRealTimers());

  it('suena una sola vez por alta, aunque haya dos pestañas', async () => {
    renderHook(() => useAvisoAltas(true));
    renderHook(() => useAvisoAltas(true));
    bd.altas = [alta('a', 'dj', 3)];
    await pasan20s(); await pasan20s();
    expect(sonarAlta).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toBe('Alta nueva: DJ / Artista / Música en Vivo · Madrid');
  });

  it('el particular que pide presupuesto no es un alta; quien se registra sin elegir oficio sí', async () => {
    renderHook(() => useAvisoAltas(true));
    bd.altas = [alta('cliente', 'pending', 3)]; bd.piden = ['cliente'];
    await pasan20s();
    expect(sonarAlta).not.toHaveBeenCalled();
    bd.altas.push(alta('nuevo', 'pending', 25, 'España'));
    await pasan20s();
    expect(sonarAlta).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toBe('Alta nueva: todavía sin oficio');
  });

  it('si no puede saber si es un cliente, espera y lo mira otra vez', async () => {
    renderHook(() => useAvisoAltas(true));
    bd.altas = [alta('a', 'pending', 3)]; bd.fallo = { message: 'red' };
    await pasan20s();
    expect(sonarAlta).not.toHaveBeenCalled();
    bd.fallo = null;
    await pasan20s();
    expect(sonarAlta).toHaveBeenCalledTimes(1);
  });

  it('una recién creada espera a la siguiente vuelta, por si llega su solicitud', async () => {
    renderHook(() => useAvisoAltas(true));
    bd.altas = [alta('a', 'pending', 15)];
    await pasan20s();
    expect(sonarAlta).not.toHaveBeenCalled();
    await pasan20s();
    expect(sonarAlta).toHaveBeenCalledTimes(1);
  });

  it('a quien no es admin no le suena', async () => {
    renderHook(() => useAvisoAltas(false));
    bd.altas = [alta('a', 'dj', 3)];
    await pasan20s();
    expect(sonarAlta).not.toHaveBeenCalled();
  });

  it('varias de golpe se cuentan', () => {
    expect(textoAltas([{ role: 'dj', zone: null }, { role: 'mago', zone: null }])).toBe('2 altas nuevas');
  });
});
