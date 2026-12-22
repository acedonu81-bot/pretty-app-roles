// @vitest-environment node
import { describe, it, expect } from 'vitest';
// @ts-expect-error script de build sin tipos
import { ciudadesPorOficio } from '../../scripts/ciudades-con-oferta.mjs';

describe('ciudadesPorOficio (build)', () => {
  const cities = { madrid: { ciudad: 'Madrid' }, sevilla: { ciudad: 'Sevilla' }, teruel: { ciudad: 'Teruel' } };
  const perfil = (id: string, role: string, zone: string) => ({ id, user_id: id, role, zone, photo_url: 'x' });

  it('solo ciudades con alguien, primero las que más tienen, y sin los alias', () => {
    const r = ciudadesPorOficio([
      perfil('1', 'mago', 'Sevilla'), perfil('2', 'mago', 'Madrid'), perfil('3', 'mago', 'Sevilla'),
      perfil('4', 'animador', 'Madrid'),
    ], cities);
    expect(r.mago).toEqual([['sevilla', 'Sevilla'], ['madrid', 'Madrid']]);
    expect(JSON.stringify(r)).not.toContain('teruel');
    expect(r).not.toHaveProperty('animadores');
    expect(r).not.toHaveProperty('payasos');
  });
});
