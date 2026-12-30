// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest';
import { webcrypto } from 'node:crypto';
import { firmarPanel, leerPanel, nuevoCodigo, resumir } from './invitacionFirma';

const ID = '3f0f7a52-1c1b-4a53-9f0e-0a1b2c3d4e5f';
let secreto = 'clave-de-prueba';
beforeAll(() => {
  (globalThis as any).Deno = { env: { get: () => secreto } };
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
});

describe('llave del panel', () => {
  it('ida y vuelta', async () => expect(await leerPanel(await firmarPanel(ID, 3))).toEqual({ i: ID, v: 3 }));
  it('no admite retoques, basura ni otra clave', async () => {
    const t = await firmarPanel(ID, 1);
    const [, firma] = t.split('.');
    const otro = btoa(JSON.stringify({ i: ID, v: 2 })).replace(/=+$/, '');
    for (const m of [`${otro}.${firma}`, t.slice(0, -3), `${t}.x`, '', null, 'a.b']) expect(await leerPanel(m)).toBeNull();
    secreto = 'otra';
    expect(await leerPanel(t)).toBeNull();
    secreto = 'clave-de-prueba';
  });
  it('códigos de 22 caracteres, distintos', () => {
    const c = Array.from({ length: 200 }, nuevoCodigo);
    expect(new Set(c).size).toBe(200);
    expect(c.every(x => /^[A-Za-z0-9_-]{22}$/.test(x))).toBe(true);
  });
  it('el resumen no contiene el original', async () => expect(await resumir('1.2.3.4')).not.toContain('1.2.3'));
});
