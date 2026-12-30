// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cuentaParticular, datosCuenta } from './cuentaParticular';
import { accesoVale, firmarAcceso, leerAcceso } from './accesoParticular';
import { enviarWhatsAppCliente, normalizarTelefono } from './whatsapp';

// 28 dic 2026: nada de la persona (solicitud, teléfono) puede ir a una cuenta que abrió otro
// con su correo sin haber cerrado antes lo que ese otro dejó.
type Fila = Record<string, unknown> | null;
function falso(o: { existe?: boolean; rpc?: { data?: unknown; error?: unknown }; pref?: Fila; priv?: Fila; rol?: string }) {
  const pasos: string[] = [];
  const guardado: Record<string, Record<string, unknown>> = {};
  const admin = {
    auth: { admin: {
      createUser: async () => o.existe
        ? { data: { user: null }, error: { message: 'A user with this email address has already been registered' } }
        : { data: { user: { id: 'u1' } }, error: null },
      generateLink: async () => ({ data: { user: { id: 'u1' } } }),
    } },
    rpc: async (n: string, a: Record<string, unknown>) => { pasos.push(`${n}:${a.p_user}:${a.p_via}`); return { data: null, error: null, ...o.rpc }; },
    from: (t: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({
        data: t === 'profiles' ? { role: o.rol ?? 'pending' } : t === 'alert_preferences' ? o.pref ?? null : o.priv ?? null }) }) }),
      upsert: async (f: Record<string, unknown>) => { pasos.push(`guarda:${t}`); guardado[t] = f; return { error: null }; },
    }),
  };
  return { admin, pasos, guardado };
}
const D = { email: 'ana@example.invalid', name: 'Ana', canal: 'whatsapp' };
const nueva = (x = {}) => ({ data: { ok: true, nueva: true, clave_anulada: false, telefono_libre: true, desde: '2020-01-01T00:00:00Z', ...x } });

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('cuentaParticular', () => {
  it('confirmada: primero cierra lo anterior y luego guarda el teléfono, aunque hubiera otro', async () => {
    const f = falso({ existe: true, rpc: nueva({ clave_anulada: true }), pref: { whatsapp_phone: '+34600000000' }, priv: { phone: '+34600000000' } });
    expect(await cuentaParticular(f.admin, D, '+34611111111', true)).toEqual({ userId: 'u1', claveAnulada: true });
    expect(f.pasos).toEqual(['demostrar_correo:u1:formulario', 'guarda:alert_preferences', 'guarda:profile_private_data']);
    expect(f.guardado.alert_preferences).toMatchObject({ whatsapp_phone: '+34611111111', whatsapp_activo: true });
    expect(f.guardado.profile_private_data).toMatchObject({ phone: '+34611111111' });
  });
  it.each([
    ['la base da error', { error: { message: 'x' } }],
    ['la cuenta no aparece', { data: { ok: false } }],
    ['respuesta vacía', { data: null }],
  ])('si no se puede comprobar (%s) no guarda nada', async (_n, rpc) => {
    const f = falso({ existe: true, rpc });
    expect(await cuentaParticular(f.admin, D, '+34611111111', true)).toBeNull();
    expect(f.pasos).toEqual(['demostrar_correo:u1:formulario']);
  });
  it('sin confirmar: no da el correo por demostrado ni pisa un número', async () => {
    const f = falso({ existe: true, pref: { whatsapp_phone: '+34600000000' }, priv: { phone: '+34600000000' } });
    expect(await cuentaParticular(f.admin, D, '+34611111111', false)).toEqual({ userId: 'u1', claveAnulada: false });
    expect(f.pasos).toEqual([]);
  });
  it('correo ya demostrado: conserva el número que puso su dueña', async () => {
    const f = falso({ existe: true, rpc: nueva({ nueva: false, telefono_libre: false }), pref: { whatsapp_phone: '+34600000000' }, priv: { phone: '+34600000000' } });
    await cuentaParticular(f.admin, D, '+34611111111', true);
    expect(f.pasos).toEqual(['demostrar_correo:u1:formulario']);
  });
  it('a una cuenta de profesional no se le toca el WhatsApp', async () => {
    const f = falso({ existe: true, rol: 'dj', rpc: nueva() });
    await cuentaParticular(f.admin, D, '+34611111111', true);
    expect(f.pasos).not.toContain('guarda:alert_preferences');
  });
  it('el alta del WhatsApp nunca queda antes de la comprobación, aunque los relojes no cuadren', async () => {
    const desde = new Date(Date.now() + 5000).toISOString();
    const f = falso({ existe: true, rpc: nueva({ desde }) });
    await cuentaParticular(f.admin, D, '+34611111111', true);
    expect(f.guardado.alert_preferences.whatsapp_optin_at).toBe(desde);
  });
  it('marca la cuenta del formulario donde solo escribe el servidor', () => {
    expect(datosCuenta(D)).toMatchObject({ app_metadata: { alta: 'formulario' }, user_metadata: { particular: 'true' } });
  });
});

describe('enlace de acceso: a dónde se mandó', () => {
  beforeEach(() => { vi.stubGlobal('Deno', { env: { get: (k: string) => k.includes('PHONE') ? '1' : 'clave-de-prueba' } }); });
  const token = async (tel?: string) => new URL((await firmarAcceso('u1', '/dashboard', tel))!).searchParams.get('t')!;
  const base = (data: unknown, error: unknown = null) => ({ rpc: async () => ({ data, error }) });
  it('por defecto, correo; el de WhatsApp queda marcado y sin el número a la vista', async () => {
    expect((await leerAcceso(await token()))?.c).toBe('e');
    const t = await token('34611111111');
    expect((await leerAcceso(t))?.c).toBe('w');
    expect(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).not.toContain('611111111');
  });
  it('cambiar la marca rompe la firma', async () => {
    const [datos, firma] = (await token('34611111111')).split('.');
    const otro = btoa(atob(datos.replace(/-/g, '+').replace(/_/g, '/')).replace('"c":"w"', '"c":"e"')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(otro).not.toBe(datos);
    expect(await leerAcceso(`${otro}.${firma}`)).toBeNull();
  });
  it('por WhatsApp solo abre el que se mandó al teléfono de la dueña', async () => {
    const suyo = (await leerAcceso(await token('34611111111')))!;
    const ajeno = (await leerAcceso(await token('34600000000')))!;
    expect(await accesoVale(base('+34 611 111 111'), suyo, normalizarTelefono)).toBe(true);
    expect(await accesoVale(base('+34 611 111 111'), ajeno, normalizarTelefono)).toBe(false);
    expect(await accesoVale(base('+34 611 111 111'), { u: 'u1', iat: 1 }, normalizarTelefono)).toBe(false);
    expect(await accesoVale(base(null), suyo, normalizarTelefono)).toBe(false);
    expect(await accesoVale(base('*'), ajeno, normalizarTelefono)).toBe(true);
    await expect(accesoVale(base(null, { message: 'x' }), suyo, normalizarTelefono)).rejects.toThrow();
  });
  it('el WhatsApp al cliente va al número que puso ella, no al del primer formulario', async () => {
    const f = falso({ pref: { whatsapp_activo: true, whatsapp_phone: '611111111' }, priv: { phone: '+34600000000' } });
    const otras = f.admin.from;
    const admin = { from: (t: string) => t === 'whatsapp_envios'
      ? { select: () => ({ eq: () => ({ eq: () => ({ gte: async () => ({ count: 0, error: null }) }) }) }), insert: async () => ({}) } : otras(t) };
    const pedir = vi.fn(async (_u: string, _o: { body: string }) => ({ ok: true, json: async () => ({}) }));
    vi.stubGlobal('fetch', pedir);
    const url = vi.fn(async () => 'https://xpeak.es/acceso?t=a.b');
    // deno-lint-ignore no-explicit-any
    expect(await enviarWhatsAppCliente(admin as any, { user_id: 'u1', nombre: 'Ana', resumen: 'x', url, desde: '2020-01-01' }, async () => {})).toEqual({ enviado: true });
    expect(url).toHaveBeenCalledWith('34611111111');
    expect(pedir.mock.calls[0][1].body).toContain('34611111111');
    expect(pedir.mock.calls[0][1].body).not.toContain('600000000');
  });
});
