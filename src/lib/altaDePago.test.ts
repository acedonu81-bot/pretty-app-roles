// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { PLAN_AL_ENTRAR, altaEntraPagando, djEnZonaDePago, esCiudadMadrid, telefonoValido, zonaDePago } from './altaDePago';

describe('altaDePago', () => {
  it('DJ y disco móvil de Madrid entran pagando', () => {
    expect(djEnZonaDePago('dj', 'Madrid')).toBe(true);
    expect(djEnZonaDePago('disco-movil', 'Getafe')).toBe(true);
    expect(djEnZonaDePago('dj', 'Otra: Alcorcón')).toBe(true);
    expect(djEnZonaDePago('dj', 'alcorcon')).toBe(true);
  });
  it('DJ y disco móvil de Barcelona también (20 dic 2026)', () => {
    expect(djEnZonaDePago('dj', 'Barcelona')).toBe(true);
    expect(djEnZonaDePago('disco-movil', 'Mataro')).toBe(true);
    expect(djEnZonaDePago('dj', 'L’Hospitalet de Llobregat')).toBe(true);
    expect(djEnZonaDePago('disco-movil', 'Barcelona')).toBe(true);
    expect(djEnZonaDePago('disco-movil', 'Madrid')).toBe(true);
    expect(djEnZonaDePago('dj', 'Castelldefels')).toBe(true);
    expect(djEnZonaDePago('mago', 'Barcelona')).toBe(false);
    expect(djEnZonaDePago('dj', 'Girona')).toBe(false);
    expect(djEnZonaDePago('dj', 'Vic de Mentira')).toBe(false);
  });
  it('DJ y disco móvil de Andalucía también (26 dic 2026)', () => {
    for (const c of ['Sevilla', 'Málaga', 'Granada', 'Córdoba', 'Cádiz', 'Huelva', 'Jaén', 'Almería',
      'Dos Hermanas', 'Jerez de la Frontera', 'Marbella', 'Vícar', 'San Fernando', 'Otra: Motril']) {
      expect(djEnZonaDePago('dj', c), c).toBe(true);
      expect(zonaDePago(c), c).toBe('Andalucía');
    }
    expect(djEnZonaDePago('disco-movil', 'Sevilla')).toBe(true);
    expect(djEnZonaDePago('mago', 'Sevilla')).toBe(false);
    expect(zonaDePago('San Fernando de Henares')).toBe(null);
    expect(zonaDePago('Murcia')).toBe(null);
  });
  it('dice qué ciudad es', () => {
    expect(zonaDePago('Getafe')).toBe('Madrid');
    expect(zonaDePago('Badalona')).toBe('Barcelona');
    expect(zonaDePago('Valencia')).toBe(null);
  });
  it('otros oficios y otras ciudades no', () => {
    expect(djEnZonaDePago('mago', 'Madrid')).toBe(false);
    expect(djEnZonaDePago('dj', 'Valencia')).toBe(false);
    expect(djEnZonaDePago('dj', '')).toBe(false);
    expect(esCiudadMadrid('Sevilla')).toBe(false);
  });
  it('teléfono', () => {
    expect(telefonoValido('+34 600 000 000')).toBe(true);
    expect(telefonoValido('600abc')).toBe(false);
    expect(telefonoValido('')).toBe(false);
  });
});

it('el plan no se pide al entrar (1 ene 2027)', () => {
  expect(PLAN_AL_ENTRAR).toBe(false);
  expect(altaEntraPagando('dj', 'Madrid')).toBe(false);
});
