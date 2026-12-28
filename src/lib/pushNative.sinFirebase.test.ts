import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Android sin google-services.json: el plugin lanza dentro del hilo nativo y cierra
// la app de golpe, así que no vale con capturar el error en JS: no hay que llamarlo.
const plataforma = vi.hoisted(() => ({ valor: 'android' }));
const push = vi.hoisted(() => ({
  checkPermissions: vi.fn(async () => ({ receive: 'granted' })),
  requestPermissions: vi.fn(async () => ({ receive: 'granted' })),
  register: vi.fn(async () => {}),
  unregister: vi.fn(async () => {}),
  addListener: vi.fn(async (evento: string, fn: (t: { value: string }) => void) => {
    if (evento === 'registration') setTimeout(() => fn({ value: 'tok' }), 0);
  }),
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true, getPlatform: () => plataforma.valor },
}));
vi.mock('@capacitor/push-notifications', () => ({ PushNotifications: push }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { onAuthStateChange: vi.fn() },
    from: () => ({
      upsert: async () => ({ error: null }),
      delete: () => ({ eq: async () => ({ error: null }) }),
    }),
  },
}));

import { activarAvisosAlEntrar, desregistrarPushNativo, registrarPushNativo } from './pushNative';

describe('avisos en Android sin Firebase', () => {
  beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); plataforma.valor = 'android'; });
  afterEach(() => vi.unstubAllGlobals());

  it('no toca el plugin al entrar ni al cerrar sesión', async () => {
    vi.stubGlobal('__FCM_LISTO__', false);
    expect(await activarAvisosAlEntrar('u1')).toBe(false);
    await desregistrarPushNativo();
    expect(push.requestPermissions).not.toHaveBeenCalled();
    expect(push.register).not.toHaveBeenCalled();
    expect(push.unregister).not.toHaveBeenCalled();
  });

  it('con Firebase, Android se registra y se da de baja', async () => {
    vi.stubGlobal('__FCM_LISTO__', true);
    expect(await registrarPushNativo('u1')).toBe(true);
    await desregistrarPushNativo();
    expect(push.register).toHaveBeenCalledOnce();
    expect(push.unregister).toHaveBeenCalledOnce();
  });

  it('el iPhone no depende de Firebase', async () => {
    vi.stubGlobal('__FCM_LISTO__', false);
    plataforma.valor = 'ios';
    expect(await registrarPushNativo('u1')).toBe(true);
    await desregistrarPushNativo();
    expect(push.unregister).toHaveBeenCalledOnce();
  });
});
