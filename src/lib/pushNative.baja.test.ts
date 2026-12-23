import { beforeEach, expect, it, vi } from 'vitest';

const pasos = vi.hoisted(() => [] as string[]);
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true, getPlatform: () => 'ios' }, registerPlugin: () => ({}) }));
vi.mock('@capacitor/push-notifications', () => ({ PushNotifications: { unregister: async () => { pasos.push('unregister'); } } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ delete: () => ({ eq: async (_c: string, v: string) => { pasos.push(`borra ${v}`); } }) }) } }));
import { desregistrarPushNativo, pushNativoActivo } from './pushNative';

beforeEach(() => { pasos.length = 0; localStorage.setItem('xpeak_push_nativo', JSON.stringify({ endpoint: 'apns://t', userId: 'ana' })); });

it('los avisos son de quien los activó, no de quien entra después', () => {
  expect(pushNativoActivo('ana')).toBe(true);
  expect(pushNativoActivo('luis')).toBe(false);
  expect(pushNativoActivo(undefined)).toBe(false);
});
it('al salir, el móvil deja de recibir y se borra su fila', async () => {
  await desregistrarPushNativo();
  expect(pasos).toEqual(['unregister', 'borra apns://t']);
  expect(pushNativoActivo('ana')).toBe(false);
});
