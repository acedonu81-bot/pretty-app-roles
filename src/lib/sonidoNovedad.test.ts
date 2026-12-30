// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { novedadQueSuena } from './sonidoNovedad';

const AHORA = Date.parse('2026-11-30T16:00:00Z');
const f = (tipo: string, iso: string) => ({ tipo, creado: iso });

describe('novedadQueSuena', () => {
  it('suena con una solicitud que no había sonado', () => {
    const t = Date.parse('2026-11-30T15:00:00Z');
    expect(novedadQueSuena([f('solicitud', '2026-11-30T15:00:00Z')], Date.parse('2026-11-29T10:00:00Z'), AHORA)).toBe(t);
  });
  it('no vuelve a sonar por la misma', () => {
    const t = Date.parse('2026-11-30T15:00:00Z');
    expect(novedadQueSuena([f('solicitud', '2026-11-30T15:00:00Z')], t, AHORA)).toBeNull();
  });
  it('contacto cerrado no suena', () => {
    expect(novedadQueSuena([f('contacto', '2026-11-30T15:30:00Z')], null, AHORA)).toBeNull();
  });
  it('primera visita: solo si es de las últimas 24 h', () => {
    expect(novedadQueSuena([f('oferta', '2026-11-30T10:00:00Z')], null, AHORA)).not.toBeNull();
    expect(novedadQueSuena([f('oferta', '2026-11-27T10:00:00Z')], null, AHORA)).toBeNull();
  });
});
