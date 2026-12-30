// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { altaEntraPagando, esCiudadMadrid, telefonoValido, zonaDePago } from './altaDePago';

describe('altaDePago', () => {
  it('DJ y disco móvil de Madrid entran pagando', () => {
    expect(altaEntraPagando('dj', 'Madrid')).toBe(true);
    expect(altaEntraPagando('disco-movil', 'Getafe')).toBe(true);
    expect(altaEntraPagando('dj', 'Otra: Alcorcón')).toBe(true);
    expect(altaEntraPagando('dj', 'alcorcon')).toBe(true);
  });
  it('DJ y disco móvil de Barcelona también (20 dic 2026)', () => {
    expect(altaEntraPagando('dj', 'Barcelona')).toBe(true);
    expect(altaEntraPagando('disco-movil', 'Mataro')).toBe(true);
    expect(altaEntraPagando('dj', 'L’Hospitalet de Llobregat')).toBe(true);
    expect(altaEntraPagando('disco-movil', 'Barcelona')).toBe(true);
    expect(altaEntraPagando('disco-movil', 'Madrid')).toBe(true);
    expect(altaEntraPagando('dj', 'Castelldefels')).toBe(true);
    expect(altaEntraPagando('mago', 'Barcelona')).toBe(false);
    expect(altaEntraPagando('dj', 'Girona')).toBe(false);
    expect(altaEntraPagando('dj', 'Vic de Mentira')).toBe(false);
  });
  it('DJ y disco móvil de Andalucía también (26 dic 2026)', () => {
    for (const c of ['Sevilla', 'Málaga', 'Granada', 'Córdoba', 'Cádiz', 'Huelva', 'Jaén', 'Almería',
      'Dos Hermanas', 'Jerez de la Frontera', 'Marbella', 'Vícar', 'San Fernando', 'Otra: Motril']) {
      expect(altaEntraPagando('dj', c), c).toBe(true);
      expect(zonaDePago(c), c).toBe('Andalucía');
    }
    expect(altaEntraPagando('disco-movil', 'Sevilla')).toBe(true);
    expect(altaEntraPagando('mago', 'Sevilla')).toBe(false);
    expect(zonaDePago('San Fernando de Henares')).toBe(null);
    expect(zonaDePago('Murcia')).toBe(null);
  });
  it('dice qué ciudad es', () => {
    expect(zonaDePago('Getafe')).toBe('Madrid');
    expect(zonaDePago('Badalona')).toBe('Barcelona');
    expect(zonaDePago('Valencia')).toBe(null);
  });
  it('otros oficios y otras ciudades no', () => {
    expect(altaEntraPagando('mago', 'Madrid')).toBe(false);
    expect(altaEntraPagando('dj', 'Valencia')).toBe(false);
    expect(altaEntraPagando('dj', '')).toBe(false);
    expect(esCiudadMadrid('Sevilla')).toBe(false);
  });
  it('teléfono', () => {
    expect(telefonoValido('+34 600 000 000')).toBe(true);
    expect(telefonoValido('600abc')).toBe(false);
    expect(telefonoValido('')).toBe(false);
  });
});
