// @vitest-environment node
import { describe, it, expect, beforeAll, vi } from 'vitest';

beforeAll(() => {
  (globalThis as any).Deno = { env: { get: (k: string) => (k === 'SUPABASE_SERVICE_ROLE_KEY' ? 'clave-de-prueba' : undefined) } };
});

const cargar = () => import('./trayectoria.ts');

describe('antifraude', () => {
  it('normaliza correos: minúsculas, sin alias + y sin puntos en Gmail', async () => {
    const { normalizarEmail } = await cargar();
    expect(normalizarEmail('Ana.Perez+x@gmail.com')).toBe('anaperez@gmail.com');
    expect(normalizarEmail(' Ana.Perez+x@Empresa.es ')).toBe('ana.perez@empresa.es');
  });
  it('detecta el correo propio aunque lleve alias', async () => {
    const { esCorreoPropio } = await cargar();
    expect(esCorreoPropio('ana+boda@gmail.com', ['ana@gmail.com'])).toBe(true);
    expect(esCorreoPropio('organizador@gmail.com', ['ana@gmail.com'])).toBe(false);
  });
  it('un correo confirma como máximo 5 eventos al mes', async () => {
    const { puedeConfirmarMas } = await cargar();
    expect(puedeConfirmarMas(4)).toBe(true);
    expect(puedeConfirmarMas(5)).toBe(false);
  });
});

describe('enlace firmado de confirmación', () => {
  it('un enlace firmado se lee de vuelta', async () => {
    const { firmarConfirmacion, leerConfirmacion } = await cargar();
    const url = await firmarConfirmacion('evento-1', 'conf-1');
    expect(url.startsWith('https://xpeak.es/confirmar-evento?t=')).toBe(true);
    const t = new URL(url).searchParams.get('t')!;
    expect(await leerConfirmacion(t)).toEqual({ e: 'evento-1', c: 'conf-1' });
  });
  it('un enlace manipulado no vale', async () => {
    const { firmarConfirmacion, leerConfirmacion } = await cargar();
    const t = new URL(await firmarConfirmacion('evento-1', 'conf-1')).searchParams.get('t')!;
    const cambiado = (t[0] === 'a' ? 'b' : 'a') + t.slice(1);
    expect(await leerConfirmacion(cambiado)).toBeNull();
  });
  it('un enlace de otro tipo (acceso de particulares) no vale', async () => {
    const { leerConfirmacion } = await cargar();
    const { firmarAcceso } = await import('./accesoParticular.ts');
    const t = new URL((await firmarAcceso('u-1', '/dashboard'))!).searchParams.get('t')!;
    expect(await leerConfirmacion(t)).toBeNull();
  });
  it('caduca a los 30 días', async () => {
    const { firmarConfirmacion, leerConfirmacion } = await cargar();
    const t = new URL(await firmarConfirmacion('evento-1', 'conf-1')).searchParams.get('t')!;
    vi.useFakeTimers({ now: Date.now() + 31 * 24 * 3600_000 });
    try {
      expect(await leerConfirmacion(t)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('decidirSolicitud', () => {
  const base = { cobrosActivos: true, tier: 'business', correoOrganizador: 'organizador@empresa.es', correosPropios: ['ana@gmail.com'], confirmadosEsteMes: 0 };
  it('Premium con correo ajeno y cupo libre: ok', async () => {
    const { decidirSolicitud } = await cargar();
    expect(decidirSolicitud(base)).toBe('ok');
    for (const tier of ['premium', 'agency', 'elite']) expect(decidirSolicitud({ ...base, tier })).toBe('ok');
  });
  it('quien no es Premium no puede pedir confirmación', async () => {
    const { decidirSolicitud } = await cargar();
    for (const tier of ['free', 'starter', null]) expect(decidirSolicitud({ ...base, tier })).toBe('no_premium');
  });
  it('con los cobros apagados no se ofrece a nadie', async () => {
    const { decidirSolicitud } = await cargar();
    expect(decidirSolicitud({ ...base, cobrosActivos: false })).toBe('cobros_apagados');
  });
  it('no se puede confirmar con el propio correo', async () => {
    const { decidirSolicitud } = await cargar();
    expect(decidirSolicitud({ ...base, correoOrganizador: 'Ana+boda@gmail.com' })).toBe('correo_propio');
  });
  it('un correo mal escrito se rechaza', async () => {
    const { decidirSolicitud } = await cargar();
    for (const c of ['', 'sin-arroba', 'a@b']) expect(decidirSolicitud({ ...base, correoOrganizador: c })).toBe('correo_invalido');
  });
  it('un correo que ya confirmó 5 este mes no recibe más', async () => {
    const { decidirSolicitud } = await cargar();
    expect(decidirSolicitud({ ...base, confirmadosEsteMes: 5 })).toBe('limite_correo');
  });
});

describe('hashEmail', () => {
  it('da el mismo hash a las variantes de un correo y nunca el correo en claro', async () => {
    const { hashEmail } = await cargar();
    const a = await hashEmail('Ana.Perez+x@gmail.com');
    expect(a).toBe(await hashEmail('anaperez@gmail.com'));
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('antifraude: correos equivalentes (revisión de seguridad)', () => {
  it('googlemail.com es gmail.com', async () => {
    const { normalizarEmail, esCorreoPropio } = await cargar();
    expect(normalizarEmail('Ana.Perez@googlemail.com')).toBe('anaperez@gmail.com');
    expect(esCorreoPropio('ana@googlemail.com', ['ana@gmail.com'])).toBe(true);
  });
  it('un punto final en el dominio no esquiva la comprobación', async () => {
    const { normalizarEmail, esCorreoPropio } = await cargar();
    expect(normalizarEmail('ana@gmail.com.')).toBe('ana@gmail.com');
    expect(esCorreoPropio('ana@empresa.es.', ['ana@empresa.es'])).toBe(true);
  });
  it('una dirección con más de una @ no normaliza a nada comparable', async () => {
    const { normalizarEmail } = await cargar();
    expect(normalizarEmail('a@b@c.com')).toBe('');
    expect(normalizarEmail('sin-arroba')).toBe('');
  });
  it('correosDelUsuario reúne todas las direcciones de la cuenta', async () => {
    const { correosDelUsuario } = await cargar();
    const u = { email: 'ana@gmail.com', new_email: 'ana2@gmail.com', user_metadata: { email: 'ana3@gmail.com' },
      identities: [{ identity_data: { email: 'ana@gmail.com' } }, { identity_data: { email: 'ana4@outlook.com' } }, { identity_data: {} }] };
    expect(correosDelUsuario(u).sort()).toEqual(['ana2@gmail.com', 'ana3@gmail.com', 'ana4@outlook.com', 'ana@gmail.com']);
    expect(correosDelUsuario({ email: null })).toEqual([]);
  });
});

describe('decidirSolicitud: tope por remitente (revisión de seguridad)', () => {
  const base = { cobrosActivos: true, tier: 'business', correoOrganizador: 'organizador@empresa.es', correosPropios: ['ana@gmail.com'], confirmadosEsteMes: 0 };
  it('un profesional no puede enviar más de 10 solicitudes en un día', async () => {
    const { decidirSolicitud } = await cargar();
    expect(decidirSolicitud({ ...base, solicitudesHoy: 9 })).toBe('ok');
    expect(decidirSolicitud({ ...base, solicitudesHoy: 10 })).toBe('limite_diario');
  });
  it('si no se pudo contar, se rechaza (falla cerrado)', async () => {
    const { decidirSolicitud } = await cargar();
    expect(decidirSolicitud({ ...base, solicitudesHoy: null })).toBe('limite_diario');
    expect(decidirSolicitud({ ...base, confirmadosEsteMes: null })).toBe('limite_correo');
  });
});

describe('contratacionesParaPreguntar', () => {
  const ahora = new Date('2026-12-10T10:00:00Z');
  const c = (id: string, fecha: string, partes = ['org', 'pro']) => ({ origen: 'flash' as const, origen_id: id, fecha, titulo: 'Boda', partes });

  it('pregunta a cada parte cuando han pasado 3 días o más del evento', async () => {
    const { contratacionesParaPreguntar } = await cargar();
    const r = contratacionesParaPreguntar(ahora, [c('a', '2026-12-07')], new Set());
    expect(r.map(x => x.user_id).sort()).toEqual(['org', 'pro']);
    expect(r[0]).toMatchObject({ origen: 'flash', origen_id: 'a', titulo: 'Boda', fecha: '2026-12-07' });
  });
  it('no pregunta antes de 3 días ni pasados 60 días', async () => {
    const { contratacionesParaPreguntar } = await cargar();
    expect(contratacionesParaPreguntar(ahora, [c('a', '2026-12-08'), c('b', '2026-09-01')], new Set())).toEqual([]);
  });
  it('no repite a quien ya se le preguntó', async () => {
    const { contratacionesParaPreguntar } = await cargar();
    const r = contratacionesParaPreguntar(ahora, [c('a', '2026-12-01')], new Set(['flash:a:org']));
    expect(r.map(x => x.user_id)).toEqual(['pro']);
  });
  it('ignora fechas que no son AAAA-MM-DD y partes repetidas', async () => {
    const { contratacionesParaPreguntar } = await cargar();
    expect(contratacionesParaPreguntar(ahora, [c('a', 'el sábado')], new Set())).toEqual([]);
    expect(contratacionesParaPreguntar(ahora, [c('a', '2026-12-01', ['org', 'org'])], new Set()).length).toBe(1);
  });
});

describe('acuerdoCerrado', () => {
  it('solo es acuerdo cuando las dos partes dicen que sí', async () => {
    const { acuerdoCerrado } = await cargar();
    expect(acuerdoCerrado(['si', 'si'])).toBe(true);
    expect(acuerdoCerrado(['si', null])).toBe(false);
    expect(acuerdoCerrado(['si', 'no'])).toBe(false);
    expect(acuerdoCerrado(['si'])).toBe(false);
  });
});

describe('enlace firmado de acuerdo', () => {
  it('se lee de vuelta y no vale como enlace de confirmación (ni al revés)', async () => {
    const { firmarAcuerdo, leerAcuerdo, firmarConfirmacion, leerConfirmacion } = await cargar();
    const url = await firmarAcuerdo('flash', 'a', 'pro');
    expect(url.startsWith('https://xpeak.es/acuerdo-cerrado?t=')).toBe(true);
    const t = new URL(url).searchParams.get('t')!;
    expect(await leerAcuerdo(t)).toEqual({ o: 'flash', i: 'a', u: 'pro' });
    expect(await leerConfirmacion(t)).toBeNull();
    const t2 = new URL(await firmarConfirmacion('e', 'c')).searchParams.get('t')!;
    expect(await leerAcuerdo(t2)).toBeNull();
  });
});

describe('eventoCoincide (el sello fuerte solo sube si el evento sigue siendo el del acuerdo)', () => {
  const acuerdo = { titulo: 'Boda en Casares', fecha: '2026-12-01', profesionalId: 'pro' };
  it('coincide con el mismo título, fecha y profesional', async () => {
    const { eventoCoincide } = await cargar();
    expect(eventoCoincide({ titulo: 'Boda en Casares', fecha: '2026-12-01', user_id: 'pro' }, acuerdo)).toBe(true);
  });
  it('no coincide si se editó el título, la fecha o es de otra persona', async () => {
    const { eventoCoincide } = await cargar();
    expect(eventoCoincide({ titulo: 'Gala premium', fecha: '2026-12-01', user_id: 'pro' }, acuerdo)).toBe(false);
    expect(eventoCoincide({ titulo: 'Boda en Casares', fecha: '2026-11-01', user_id: 'pro' }, acuerdo)).toBe(false);
    expect(eventoCoincide({ titulo: 'Boda en Casares', fecha: '2026-12-01', user_id: 'otro' }, acuerdo)).toBe(false);
    expect(eventoCoincide(null, acuerdo)).toBe(false);
  });
});

describe('revisión final: solo se confirma el evento que se pidió', () => {
  it('puedeConfirmarse exige pendiente, sin cerrar y sin confirmar ya', async () => {
    const { puedeConfirmarse } = await cargar();
    expect(puedeConfirmarse({ estado: 'pendiente', cerrada_at: null, confirmado_at: null })).toBe(true);
    expect(puedeConfirmarse({ estado: 'declarado', cerrada_at: null, confirmado_at: null })).toBe(false); // se editó
    expect(puedeConfirmarse({ estado: 'pendiente', cerrada_at: '2026-12-01T00:00:00Z', confirmado_at: null })).toBe(false);
    expect(puedeConfirmarse({ estado: 'pendiente', cerrada_at: null, confirmado_at: '2026-12-01T00:00:00Z' })).toBe(false);
  });
});

describe('revisión final: no se confirma un evento que no ha ocurrido', () => {
  const base = { cobrosActivos: true, tier: 'business', correoOrganizador: 'organizador@empresa.es', correosPropios: ['ana@gmail.com'], confirmadosEsteMes: 0, solicitudesHoy: 0 };
  it('un evento futuro se rechaza', async () => {
    const { decidirSolicitud } = await cargar();
    expect(decidirSolicitud({ ...base, fechaEvento: '2026-12-31', hoy: '2026-12-10' })).toBe('evento_futuro');
    expect(decidirSolicitud({ ...base, fechaEvento: '2026-12-10', hoy: '2026-12-10' })).toBe('ok');
    expect(decidirSolicitud({ ...base, fechaEvento: '2026-06-01', hoy: '2026-12-10' })).toBe('ok');
  });
});

describe('pregunta al cliente: un solo correo', () => {
  const ahora = new Date('2026-12-22T09:00:00Z');
  const item = (id: string, extra: Partial<Record<string, string>> = {}) => ({
    origen: 'flash' as const, origen_id: id, fecha: '2026-12-19', cliente: 'ale', clave: 'cumple', ...extra,
  });

  it('junta en un grupo a todos los profesionales de la misma solicitud', async () => {
    const { gruposClienteParaPreguntar } = await cargar();
    const g = gruposClienteParaPreguntar(ahora, [item('a'), item('b'), item('c')], new Set());
    expect(g).toEqual([{ origen: 'flash', user_id: 'ale', fecha: '2026-12-19', ids: ['a', 'b', 'c'] }]);
  });
  it('separa clientes y solicitudes distintas', async () => {
    const { gruposClienteParaPreguntar } = await cargar();
    const g = gruposClienteParaPreguntar(ahora, [item('a'), item('b', { cliente: 'pat' }), item('c', { clave: 'otra' })], new Set());
    expect(g).toHaveLength(3);
  });
  it('no pregunta antes de 3 días, después de 60, sin fecha ni dos veces', async () => {
    const { gruposClienteParaPreguntar } = await cargar();
    expect(gruposClienteParaPreguntar(ahora, [item('a', { fecha: '2026-12-20' })], new Set())).toEqual([]);
    expect(gruposClienteParaPreguntar(ahora, [item('a', { fecha: '2026-10-01' })], new Set())).toEqual([]);
    expect(gruposClienteParaPreguntar(ahora, [item('a', { fecha: 'Por confirmar' })], new Set())).toEqual([]);
    const g = gruposClienteParaPreguntar(ahora, [item('a'), item('b')], new Set(['flash:a:ale']));
    expect(g[0].ids).toEqual(['b']);
  });
  it('la elección es Sí al elegido y No al resto; ninguno es todo No', async () => {
    const { respuestasDeEleccion } = await cargar();
    expect(respuestasDeEleccion(['a', 'b'], 'b')).toEqual({ a: 'no', b: 'si' });
    expect(respuestasDeEleccion(['a', 'b'], 'ninguno')).toEqual({ a: 'no', b: 'no' });
    expect(respuestasDeEleccion(['a', 'b'], 'x')).toBeNull();
  });
  it('el enlace del grupo no vale como enlace de una sola pregunta ni al revés', async () => {
    const { firmarGrupo, leerGrupo, firmarAcuerdo, leerAcuerdo } = await cargar();
    const g = new URL(await firmarGrupo('flash', ['a', 'b'], 'ale')).searchParams.get('t')!;
    expect(await leerGrupo(g)).toEqual({ o: 'flash', g: ['a', 'b'], u: 'ale' });
    expect(await leerAcuerdo(g)).toBeNull();
    const s = new URL(await firmarAcuerdo('flash', 'a', 'ale')).searchParams.get('t')!;
    expect(await leerGrupo(s)).toBeNull();
  });
});

describe('dejoContacto', () => {
  it('reconoce teléfonos, Instagram y WhatsApp como los que dejan los DJs', async () => {
    const { dejoContacto } = await cargar();
    expect(dejoContacto('616 316 325')).toBe(true);
    expect(dejoContacto('Te dejo mi WhatsApp \n‪+34 684 40 53 38‬')).toBe(true);
    expect(dejoContacto('Si prefieres puedes llamarme al 722662759')).toBe(true);
    expect(dejoContacto('mi instagram es el mismo que mi nombre de perfil')).toBe(true);
    expect(dejoContacto('búscame en @deejayantuan')).toBe(true);
  });
  it('no confunde saludos, precios ni tarjetas de acuerdo', async () => {
    const { dejoContacto } = await cargar();
    expect(dejoContacto('Hola patricia, buscabas un espectáculo hablamos?')).toBe(false);
    expect(dejoContacto('Precio desde 250€, 4 horas de 22:30 a 02:30')).toBe(false);
    expect(dejoContacto('[[acuerdo:aceptado|ACUERDO|f=20/11/2026;c=Madrid;p=400]]')).toBe(false);
    expect(dejoContacto('escríbeme a info@xpeak.site')).toBe(false);
    expect(dejoContacto('Hola [[acuerdo:aceptado|ACUERDO|p=600123456]] gracias')).toBe(false);
    expect(dejoContacto('Son 6 horas, 300 personas y 400 euros, a las 22 30')).toBe(false);
  });
});
