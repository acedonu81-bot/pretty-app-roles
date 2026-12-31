// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { huellaTelefono, type DatosAcceso } from './accesoParticular';
import { fiestaDeEnlaceViejo, leerFiesta } from './tuFiesta';
import { normalizarTelefono } from './whatsapp';

// 31 dic 2026: Bianca pulsó el WhatsApp del día anterior y acabó en los chats, no con sus 4 DJs.
const U = '11111111-1111-4111-8111-111111111111', DJ = '22222222-2222-4222-8222-222222222222';
const VIEJO = Date.parse('2026-12-30T13:27:04Z'), NUEVO = Date.parse('2026-12-31T13:46:08Z');

function base(o: { activo?: boolean; tel?: string | null; filas?: unknown[]; vale?: string | null } = {}) {
  const datos: Record<string, unknown> = {
    interruptores: { activo: o.activo ?? true },
    alert_preferences: { whatsapp_phone: o.tel === undefined ? '611111111' : o.tel },
    flash_bookings: o.filas ?? [{ event_date: '2027-01-02', professional_user_id: DJ }],
    conversations: [],
  };
  return {
    rpc: async () => ({ data: o.vale === undefined ? '*' : o.vale, error: null }),
    from: (t: string) => {
      const q: Record<string, unknown> = { maybeSingle: async () => ({ data: datos[t] }), then: (r: (v: unknown) => void) => r({ data: datos[t], error: null }) };
      for (const m of ['select', 'eq', 'in', 'not', 'or']) q[m] = () => q;
      return q;
    },
  };
}
const enlace = async (o: Partial<DatosAcceso> = {}): Promise<DatosAcceso> =>
  ({ u: U, d: '/dashboard?view=messages', iat: VIEJO, c: 'w', f: await huellaTelefono(normalizarTelefono('611111111')!), ...o });

beforeAll(() => {
  vi.stubGlobal('Deno', { env: { get: () => 'clave-de-prueba' } });
  vi.useFakeTimers({ toFake: ['Date'], now: NUEVO });
});
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('WhatsApp mandado antes de «Tu fiesta»', () => {
  it('abre la página de su fiesta, atada a su teléfono', async () => {
    const url = await fiestaDeEnlaceViejo(base(), await enlace(), normalizarTelefono);
    expect(url).toMatch(/^https:\/\/xpeak\.es\/mi-fiesta\?t=/);
    expect(await leerFiesta(new URL(url!).searchParams.get('t')!)).toMatchObject({ ok: true, d: { u: U, f: '2027-01-02', c: 'w' } });
  });
  it.each<[string, Partial<DatosAcceso>, Parameters<typeof base>[0]]>([
    ['mandado después', { iat: NUEVO - 1000 }, {}],
    ['de correo', { c: 'e', f: undefined }, {}],
    ['antiguo sin huella', { f: undefined }, {}],
    ['a otra parte del panel', { d: '/dashboard?view=resenas' }, {}],
    ['a un teléfono que ya no es el suyo', {}, { tel: '622222222' }],
    ['sin teléfono guardado', {}, { tel: null }],
    ['con la página apagada', {}, { activo: false }],
    ['sin propuestas', {}, { filas: [] }],
    ['con dos fiestas abiertas', {}, { filas: [{ event_date: '2027-01-02', professional_user_id: DJ }, { event_date: '2027-01-09', professional_user_id: DJ }] }],
    ['si ya no abre la cuenta', {}, { vale: null }],
  ])('%s: sigue yendo a sus mensajes', async (_n, d, b) => {
    expect(await fiestaDeEnlaceViejo(base(b), await enlace(d), normalizarTelefono)).toBeNull();
  });
});
