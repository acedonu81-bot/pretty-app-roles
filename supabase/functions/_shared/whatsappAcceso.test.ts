// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { leerAcceso } from './accesoParticular';
import { enviarWhatsApp } from './whatsapp';

// 30 dic 2026: el WhatsApp de cada mensaje llevaba al cliente sin contraseña a la pantalla de entrar.
function falso(o: { rol: string; particular?: string; tier?: string; authFalla?: boolean; vale?: string | null }) {
  const consulta = (data: unknown) => {
    const q: Record<string, unknown> = { maybeSingle: async () => ({ data }), then: (r: (v: unknown) => void) => r({ count: 0 }) };
    q.eq = () => q; q.gte = () => q;
    return q;
  };
  return {
    // Lo que responde acceso_enlace en la base: '*' vale; null, el enlace ya no abriría.
    rpc: async (f: string) => ({ data: f === 'whatsapp_turno' ? 7 : o.vale === undefined ? '*' : o.vale, error: null }),
    auth: { admin: { getUserById: async () => {
      if (o.authFalla) throw new Error('x');
      return { data: { user: { user_metadata: { particular: o.particular } } } };
    } } },
    from: (t: string) => ({
      select: () => consulta(t === 'profiles' ? { display_name: 'Ana', subscription_tier: o.tier ?? 'free', role: o.rol }
        : { whatsapp_activo: true, whatsapp_optin_at: '2026-12-25', whatsapp_phone: '611111111' }),
      insert: async () => ({ error: null }),
      update: () => ({ eq: async () => ({ error: null }) }),
    }),
  };
}
const boton = async (o: Parameters<typeof falso>[0]) => {
  const red = vi.fn(async (_u: string, _i: { body: string }) => new Response(JSON.stringify({ messages: [{ id: 'wa1' }] })));
  vi.stubGlobal('fetch', red);
  const r = await enviarWhatsApp(falso(o), { user_id: 'u1', title: 't', body: 'Hola', url: '/dashboard?view=messages' });
  expect(r).toEqual({ enviado: true });
  return JSON.parse(red.mock.calls[0][1].body).template.components[1].parameters[0].text as string;
};

beforeEach(() => {
  vi.stubGlobal('Deno', { env: { get: (k: string) => `clave-${k}` } });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('enlace del WhatsApp de mensajes', () => {
  it('cliente particular: entra directo a sus mensajes, ligado a su teléfono', async () => {
    const t = await boton({ rol: 'pending', particular: 'true' });
    expect(t).toMatch(/^acceso\?t=/);
    const d = await leerAcceso(new URL(`https://xpeak.es/${t}`).searchParams.get('t')!);
    expect(d).toMatchObject({ u: 'u1', d: '/dashboard?view=messages', c: 'w' });
    expect(d?.f).toBeTruthy();
  });
  it.each([
    ['profesional Premium', { rol: 'dj', tier: 'business', particular: 'true' }],
    ['alta a medias que no viene del formulario', { rol: 'pending' }],
    // Eno, 30 dic 2026: entró con Google y su botón habría dicho «Este enlace ya no sirve».
    ['cliente que ya entró con Google', { rol: 'pending', particular: 'true', vale: null }],
    ['no se puede mirar la cuenta', { rol: 'pending', particular: 'true', authFalla: true }],
  ])('%s: enlace normal, sin acceso', async (_n, o) => {
    expect(await boton(o)).toBe('dashboard?view=messages');
  });
});
