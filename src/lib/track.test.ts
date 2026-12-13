import { describe, it, expect, vi, beforeEach } from 'vitest';

const rpc = vi.fn().mockResolvedValue({ error: null });
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import { logPageView } from './track';

/** Detalle con el que se guardó la visita. */
async function detalleDe(path: string, search: string) {
  rpc.mockClear();
  logPageView(path, search);
  await vi.waitFor(() => expect(rpc).toHaveBeenCalledWith('log_analytics_event', expect.anything()));
  return rpc.mock.calls.find(c => c[0] === 'log_analytics_event')![1].p_detalle;
}

describe('logPageView: de dónde viene la visita', () => {
  beforeEach(() => {
    // En jsdom el host es localhost y el agente lleva "jsdom": se finge un navegador real.
    vi.stubGlobal('location', new URL('https://xpeak.es/') as unknown as Location);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));
    Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Mozilla/5.0 (iPhone) Mobile' });
  });

  it('guarda el origen de un enlace marcado, como el del perfil de Wallapop', async () => {
    expect(await detalleDe('/cumpleanos/contratar-dj', '?utm_source=wallapop&utm_medium=perfil')).toBe('origen=wallapop/perfil');
  });

  it('sin medio guarda solo la fuente, y sin marca no guarda nada', async () => {
    expect(await detalleDe('/', '?utm_source=wallapop')).toBe('origen=wallapop');
    expect(await detalleDe('/', '')).toBeNull();
  });

  it('no cambia lo que ya se guardaba en /auth y en el directorio', async () => {
    expect(await detalleDe('/auth', '?mode=signup&utm_source=blog')).toBe('mode=signup&utm_source=blog');
    expect(await detalleDe('/directorio/dj', '?genero=house&utm_source=blog')).toBe('genero=house');
  });
});

describe('logPageView: huella del visitante', () => {
  it('la manda de verdad: sin esperarla, Supabase no envía nada y cada pestaña cuenta como una persona', async () => {
    vi.stubGlobal('location', new URL('https://xpeak.es/') as unknown as Location);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ region: null, visitante: '0123456789abcdef' }) }));
    Object.defineProperty(navigator, 'userAgent', { configurable: true, value: 'Mozilla/5.0 (iPhone) Mobile' });
    sessionStorage.clear();
    const enviadas: string[] = [];
    // Como el cliente real: la petición solo sale cuando alguien hace then().
    rpc.mockImplementation((fn: string) => ({ then: (ok: (r: unknown) => unknown) => { enviadas.push(fn); return Promise.resolve({ error: null }).then(ok); } }));
    logPageView('/', '');
    await vi.waitFor(() => expect(enviadas).toContain('registrar_visitante_sesion'));
  });
});
