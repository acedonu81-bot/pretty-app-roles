// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firmarResena, leerResena, validarResena } from './resenaEnlace';
import { firmarConfirmacion } from './trayectoria';

const HOY = '2027-01-01';
const ok = { rating: 5, nombre: 'Lucía Pérez', email: ' Lucia@Example.com ', event_date: '2026-12-20', event_type: 'Cumpleaños' };
const error = (x: Record<string, unknown>) => {
  const r = validarResena({ ...ok, ...x }, HOY);
  return r.ok ? null : (r as { error: string }).error;
};

describe('validarResena', () => {
  it('guarda solo el nombre de pila y el correo en minúsculas', () => {
    const r = validarResena(ok, HOY);
    expect(r).toMatchObject({ ok: true, valor: { nombre: 'Lucía', email: 'lucia@example.com', comment: null, event_type: 'Cumpleaños' } });
  });
  it('30 días naturales sí, 31 no, y nunca un día que no ha llegado', () => {
    expect(error({ event_date: '2026-12-02' })).toBeNull();
    expect(error({ event_date: '2027-01-01' })).toBeNull();
    expect(error({ event_date: '2026-12-01' })).toMatch(/30 días/);
    expect(error({ event_date: '2027-01-02' })).toMatch(/no ha llegado/);
    for (const event_date of ['', 'ayer', '2026-13-40', undefined]) expect(error({ event_date })).toMatch(/qué día/);
  });
  it('rechaza correos y nombres que no lo son', () => {
    for (const email of ['', 'lucia', 'a@b', 'a b@c.es', '<x>@c.es', 'dj..poly@gmail.com', '.poly@gmail.com', 'poly.@gmail.com', 'po(ly)@gmail.com', 'polý@gmail.com', 'poly@gmail.com.', 'poly@gmail..com', `poly+${'a'.repeat(64)}@gmail.com`]) expect(error({ email })).toMatch(/correo/);
    for (const email of ['ana.maria+boda@gmail.com', 'a_b-c@sub.empresa.es', 'X1@bodas-madrid.events']) expect(error({ email })).toBeNull();
    for (const nombre of ['', 'L', 'www.spam.com', '@lucia', '12']) expect(error({ nombre })).toMatch(/nombre/);
  });
  it('un tipo de evento que no está en la lista se queda sin poner', () => {
    expect(validarResena({ ...ok, event_type: '<b>x</b>' }, HOY)).toMatchObject({ valor: { event_type: null } });
  });
});

describe('firma del enlace de confirmación', () => {
  const ID = '11111111-2222-4333-8444-555555555555';
  const token = (u: string) => new URL(u).searchParams.get(u.includes('?c=') ? 'c' : 't')!;
  beforeEach(() => { (globalThis as any).Deno = { env: { get: () => 'clave-de-prueba' } }; });
  afterEach(() => { delete (globalThis as any).Deno; vi.useRealTimers(); });

  it('vale la suya, no una cambiada ni la de otro enlace firmado', async () => {
    const c = token(await firmarResena(ID));
    expect(await leerResena(c)).toBe(ID);
    expect(await leerResena(`${c.split('.')[0]}x.${c.split('.')[1]}`)).toBeNull();
    expect(await leerResena(token(await firmarConfirmacion(ID, ID)))).toBeNull();
    expect(await leerResena('')).toBeNull();
  });
  it('caduca a los 7 días', async () => {
    const c = token(await firmarResena(ID));
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 8 * 86400_000);
    expect(await leerResena(c)).toBeNull();
  });
});
