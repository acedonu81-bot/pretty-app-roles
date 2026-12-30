// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { fechaLegible, horarioLegible, servicioCorto } from './movimientoReciente';

describe('movimientoReciente', () => {
  it('fecha legible', () => {
    expect(fechaLegible('2027-09-10')).toBe('10 sept 2027');
    expect(fechaLegible('Por confirmar')).toBe('Por confirmar');
    expect(fechaLegible(undefined)).toBeUndefined();
  });
  it('horario legible', () => {
    expect(horarioLegible('23-3')).toBe('23:00 a 03:00');
    expect(horarioLegible('22:30-2')).toBe('22:30 a 02:00');
    expect(horarioLegible('por la tarde')).toBe('por la tarde');
  });
  it('servicio corto', () => {
    expect(servicioCorto('dj')).toBe('DJ');
    expect(servicioCorto('DJ')).toBe('DJ');
    expect(servicioCorto(null)).toBe('un profesional');
  });
});
