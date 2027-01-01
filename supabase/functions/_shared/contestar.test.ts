// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { firmarAcceso } from './accesoParticular';
import { contestarVale, enlaceContestar, firmarContestar, leerContestar, leerHoras, leerPrecio, loQuePide, taparLlaves, yaPaso } from './contestar';
import { firmarFiesta } from './tuFiesta';

const U = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222';
beforeAll(() => { vi.stubGlobal('Deno', { env: { get: (k: string) => (k === 'SUPABASE_SERVICE_ROLE_KEY' ? 'clave-de-prueba' : undefined) } }); });

/** Cliente de mentira: contesta por tabla y apunta los filtros. */
const base = (tablas: Record<string, unknown>, rpc: unknown = '*') => {
  const filtros: Record<string, unknown[][]> = {};
  const from = (t: string) => { const q: Record<string, unknown> = {}; filtros[t] = []; for (const f of ['select', 'eq']) q[f] = (...a: unknown[]) => { filtros[t].push(a); return q; }; q.maybeSingle = async () => ({ data: tablas[t] ?? null, error: null }); return q; };
  return { from, rpc: async () => ({ data: rpc, error: null }), filtros };
};

describe('enlace para contestar', () => {
  it('ida y vuelta, atado al profesional y a la solicitud', async () => {
    expect(await leerContestar((await firmarContestar(U, B))!)).toMatchObject({ u: U, b: B, c: 'e' });
    expect(await firmarContestar(U, 'otra')).toBeNull();
  });
  it('ni tocado, ni con otro contenido, ni las llaves de otras páginas', async () => {
    const [a, f] = (await firmarContestar(U, B))!.split('.');
    const otro = btoa(JSON.stringify({ u: U, b: U, iat: Date.now(), c: 'e' })).replace(/=+$/, '');
    for (const t of ['', 'x', a, `${a}.`, `${otro}.${f}`, `${a}.${f[0] === 'A' ? 'B' : 'A'}${f.slice(1)}`, (await firmarFiesta(U, '2027-01-16'))!, new URL((await firmarAcceso(U, '/dashboard'))!).searchParams.get('t')!])
      expect(await leerContestar(t)).toBeNull();
  });
  it('deja de valer si cambia el correo o el WhatsApp', async () => {
    const n = (t: string) => t || null;
    const e = (await leerContestar((await firmarContestar(U, B))!))!, w = (await leerContestar((await firmarContestar(U, B, '34600000001'))!))!;
    expect(await contestarVale(base({}), e, n)).toBe(true);
    expect(await contestarVale(base({}, null), e, n)).toBe(false);
    expect(await contestarVale(base({ alert_preferences: { whatsapp_activo: true, whatsapp_phone: '34600000001' } }), w, n)).toBe(true);
    expect(await contestarVale(base({ alert_preferences: { whatsapp_activo: true, whatsapp_phone: '34600000002' } }), w, n)).toBe(false);
    expect(await contestarVale(base({ alert_preferences: { whatsapp_activo: false, whatsapp_phone: '34600000001' } }), w, n)).toBe(false);
  });
  it('solo se da si está encendido y la solicitud es suya y espera', async () => {
    const b = base({ interruptores: { activo: true }, flash_bookings: { id: B } });
    expect(await enlaceContestar(b, U, B)).toMatch(/^https:\/\/xpeak\.es\/contestar\?t=/);
    expect(b.filtros.flash_bookings).toEqual(expect.arrayContaining([['id', B], ['professional_user_id', U], ['source', 'particular'], ['status', 'pending']]));
    expect(await enlaceContestar(base({ interruptores: { activo: false }, flash_bookings: { id: B } }), U, B)).toBeNull();
    expect(await enlaceContestar(base({ interruptores: { activo: true } }), U, B)).toBeNull();
    expect(await enlaceContestar(b, U, undefined)).toBeNull();
  });
});

describe('registro de correos', () => {
  it('no guarda llaves que funcionan, y deja lo demás', async () => {
    const acceso = (await firmarAcceso(U, '/dashboard'))!, t = await firmarContestar(U, B);
    const h = taparLlaves(`<a href="https://xpeak.es/contestar?t=${t}">x</a><a href="${acceso}">y</a><a href="https://xpeak.es/x?a=1&amp;t=${t}&b=2">z</a><a href="https://xpeak.es/blog?t=hola">w</a>`);
    expect(h).toBe('<a href="https://xpeak.es/contestar?t=oculta">x</a><a href="https://xpeak.es/acceso?t=oculta">y</a><a href="https://xpeak.es/x?a=1&amp;t=oculta&b=2">z</a><a href="https://xpeak.es/blog?t=hola">w</a>');
  });
});

it('tampoco los enlaces de entrar de Supabase', () => {
  expect(taparLlaves('https://auth.xpeak.es/auth/v1/verify?token=0123456789abcdef0123456789abcdef&amp;type=magiclink&amp;redirect_to=https://xpeak.es/dashboard'))
    .toBe('https://auth.xpeak.es/auth/v1/verify?token=oculta&amp;type=magiclink&amp;redirect_to=https://xpeak.es/dashboard');
});

describe('lo que pide', () => {
  it('separa los datos y el mensaje, sin teléfono ni correo', () => {
    expect(loQuePide('[Personas: Hasta 30] [Horario: De 16:00-20:00] [Música: Remember] Cliente particular que busca dj para un evento de tipo Cumpleaños. Terraza en el centro. Llámame al 612 345 678 o a ana@correo.es..'))
      .toMatchObject({ tipo: 'Cumpleaños', servicio: 'dj', horario: 'De 16:00-20:00', horas: 4, personas: 'Hasta 30', musica: 'Remember', mensaje: 'Terraza en el centro. Llámame al o a.' });
    expect(loQuePide('[Personas: 80 a 150] [Horario: 23-3] [Particular] [Boda] [DJ]')).toMatchObject({ tipo: 'Boda', servicio: 'dj', horas: 4, mensaje: '' });
    expect(loQuePide(null)).toMatchObject({ tipo: '', mensaje: '', personas: '' });
  });
  it('precio, horas y fecha', () => {
    expect([leerPrecio('300'), leerPrecio('0'), leerPrecio('abc'), leerPrecio(''), leerPrecio(100001)]).toEqual([300, null, null, null, null]);
    expect([leerHoras('4,5'), leerHoras(''), leerHoras('30'), leerHoras('x')]).toEqual([4.5, null, undefined, undefined]);
    const ahora = Date.parse('2027-01-16T21:00:00Z');
    expect([yaPaso('2027-01-16', 0, ahora), yaPaso('2027-01-15', 0, ahora), yaPaso('Por confirmar', ahora, ahora), yaPaso('Por confirmar', 0, ahora)]).toEqual([false, true, false, true]);
  });
});
