// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firmarAcceso, firmarRespuesta, leerAcceso, leerRespuesta } from './accesoParticular';
import { deQuienEs, enviarWhatsApp, soltarAplazados } from './whatsapp';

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

describe('cuánto duran los enlaces del cliente', () => {
  const U = '11111111-1111-4111-8111-111111111111', DIA = 86_400_000;
  afterEach(() => { vi.useRealTimers(); });
  it('el que abre el chat, 30 días; el de responder, 7', async () => {
    vi.stubGlobal('Deno', { env: { get: (k: string) => (k === 'SUPABASE_SERVICE_ROLE_KEY' ? 'clave-de-prueba' : undefined) } });
    vi.useFakeTimers({ toFake: ['Date'], now: Date.parse('2027-01-01T10:00:00Z') });
    const acceso = new URL((await firmarAcceso(U, '/dashboard?view=messages'))!).searchParams.get('t')!, resp = (await firmarRespuesta(U, U))!;
    vi.setSystemTime(Date.now() + 6 * DIA); expect(await leerRespuesta(resp)).not.toBeNull();
    vi.setSystemTime(Date.now() + 2 * DIA); expect(await leerRespuesta(resp)).toBeNull(); expect(await leerAcceso(acceso)).not.toBeNull();
    vi.setSystemTime(Date.now() + 21 * DIA); expect(await leerAcceso(acceso)).not.toBeNull();
    vi.setSystemTime(Date.now() + 2 * DIA); expect(await leerAcceso(acceso)).toBeNull();
  });
});

// 1 ene 2027: los 10 minutos contaban por cliente y el segundo que escribía se quedaba sin aviso.
describe('de quién es cada WhatsApp', () => {
  const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222';
  it.each([
    ['mensaje del chat', { body: 'Hola', url: '/dashboard?view=messages', de: A }, A],
    ['da precio: lo dice el enlace', { body: 'Jonny puede', url: `/dashboard?view=messages&con=${B}&nombre=Jonny` }, B],
    ['aviso general', { body: 'Hola', url: '/dashboard?view=messages' }, null],
    ['texto que pone XPEAK: su precio ya avisó', { body: 'Sí, puedo. Mi precio: 300 €.', de: A }, null],
    ['identificador roto', { body: 'Hola', de: 'x; drop' }, null],
  ])('%s', (_n, aviso, de) => { expect(deQuienEs(aviso)).toBe(de); });

  const conTurno = (turno: number | null) => {
    const llamadas: [string, Record<string, unknown>][] = [], base = falso({ rol: 'pending', particular: 'true' });
    return { llamadas, admin: { ...base, rpc: async (f: string, p: Record<string, unknown>) => { llamadas.push([f, p]); return { data: f === 'whatsapp_turno' ? turno : '*', error: null }; } } };
  };
  const aviso = { user_id: 'u1', title: 'Jonny te ha escrito', body: 'Hola', url: '/dashboard?view=messages', mensaje_id: B };
  it('el mismo antes de 10 minutos: se guarda para después, no se pierde', async () => {
    const { admin, llamadas } = conTurno(null);
    expect(await enviarWhatsApp(admin as never, { ...aviso, de: A })).toEqual({ enviado: false, motivo: 'aplazado' });
    expect(llamadas.map(([f]) => f)).toEqual(['whatsapp_turno', 'whatsapp_aplazar']);
    expect(llamadas[0][1].p_de).toBe(A);
    expect(llamadas[1][1]).toMatchObject({ p_de: A, p_mensaje: B, p_aviso: { body: 'Hola' } });
  });
  it('sin saber quién escribe, como antes: no se guarda', async () => {
    const { admin, llamadas } = conTurno(null);
    expect(await enviarWhatsApp(admin as never, aviso)).toEqual({ enviado: false, motivo: 'reciente' });
    expect(llamadas.map(([f]) => f)).toEqual(['whatsapp_turno']);
  });
  it('sin credenciales no se cogen los que esperan: cogerlos los borra', async () => {
    vi.stubGlobal('Deno', { env: { get: () => undefined } });
    const { admin, llamadas } = conTurno(1);
    expect(await soltarAplazados(admin as never)).toBe(0);
    expect(llamadas).toEqual([]);
  });
});
