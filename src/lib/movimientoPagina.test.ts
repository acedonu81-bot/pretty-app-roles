import { describe, it, expect } from 'vitest';
import { ctaDe, esNuevaHoy, filtrar, oficiosDeFilas, type FilaPagina } from './movimientoPagina';

const fila = (p: Partial<FilaPagina>): FilaPagina => ({
  tipo: 'solicitud', servicio: 'dj', lugar: 'Madrid', creado: '2026-12-02T10:00:00Z', detalle: {}, oculto: [], muestra: false, ...p,
});

describe('ctaDe', () => {
  it('base empuja a Profesional, profesional a Premium, premium no tiene botón', () => {
    expect(ctaDe('base')!.boton).toBe('Contesta a clientes con Profesional · 6,99 €');
    expect(ctaDe('profesional')!.boton).toBe('Sube a Premium · 14,99 €');
    expect(ctaDe('premium')).toBeNull();
  });
  it('no promete adelanto ni usa palabras prohibidas', () => {
    for (const n of ['base', 'profesional'] as const) {
      const c = ctaDe(n)!;
      expect(`${c.titulo} ${c.texto} ${c.boton}`).not.toMatch(/antes|primero|gratis|—|–/i);
    }
  });
});

describe('esNuevaHoy', () => {
  const ahora = new Date('2026-12-02T12:00:00Z');
  it('menos de 24 h es nueva; más, no', () => {
    expect(esNuevaHoy('2026-12-01T13:00:00Z', ahora)).toBe(true);
    expect(esNuevaHoy('2026-12-01T11:00:00Z', ahora)).toBe(false);
  });
});

describe('filtrar', () => {
  const filas = [
    fila({ lugar: 'Madrid', servicio: 'dj' }),
    fila({ lugar: 'Cerca de Castellón de la Plana', servicio: 'dj' }),
    fila({ lugar: 'Cerca de Marbella', servicio: 'catering' }),
  ];
  it('cerca de mí compara la ciudad sin tildes ni mayúsculas', () => {
    expect(filtrar(filas, { ambito: 'cerca', ciudad: 'Madrid', oficio: null }).map(f => f.lugar)).toEqual(['Madrid']);
    expect(filtrar(filas, { ambito: 'cerca', ciudad: 'castellon', oficio: null }).map(f => f.lugar)).toEqual(['Cerca de Castellón de la Plana']);
  });
  it('sin ciudad, cerca de mí enseña todo', () => {
    expect(filtrar(filas, { ambito: 'cerca', ciudad: null, oficio: null })).toHaveLength(3);
  });
  it('por oficio', () => {
    expect(filtrar(filas, { ambito: 'todo', ciudad: null, oficio: 'dj' })).toHaveLength(2);
  });
  it('oficios únicos en orden de aparición', () => {
    expect(oficiosDeFilas(filas)).toEqual(['dj', 'catering']);
  });
});
