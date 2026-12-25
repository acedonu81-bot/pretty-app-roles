import { describe, it, expect, vi, beforeEach } from 'vitest';

const pedir = vi.fn(async () => ({ receive: 'denied' }));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' } }));
vi.mock('@capacitor/push-notifications', () => ({ PushNotifications: { checkPermissions: async () => ({ receive: 'prompt' }), requestPermissions: pedir } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

import { activarAvisosAlEntrar, recordarAvisosApagados } from './pushNative';

describe('avisos por defecto en la app', () => {
  beforeEach(() => { localStorage.clear(); pedir.mockClear(); });

  it('al entrar pide permiso al iPhone', async () => {
    await activarAvisosAlEntrar('u1');
    expect(pedir).toHaveBeenCalled();
  });

  it('no lo pide a quien los apagó en Ajustes', async () => {
    recordarAvisosApagados('u1', true);
    expect(await activarAvisosAlEntrar('u1')).toBe(false);
    expect(pedir).not.toHaveBeenCalled();
  });
});
