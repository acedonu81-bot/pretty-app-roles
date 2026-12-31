// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { bloqueApunte, ctaDe, esNuevaHoy, filtrar, oficiosDeFilas, textoPlazas, textoSi, type Apunte, type FilaPagina } from './movimientoPagina';

const fila = (p: Partial<FilaPagina>): FilaPagina => ({
  tipo: 'solicitud', servicio: 'dj', lugar: 'Madrid', creado: '2026-12-02T10:00:00Z', detalle: {}, oculto: [], muestra: false, ...p,
});

describe('ctaDe', () => {
  it('base empuja a Profesional, profesional a Premium, premium no tiene botón', () => {
    expect(ctaDe('base')!.boton).toBe('Contesta a clientes con Profesional · 6,99 €');
    expect(ctaDe('profesional')!.boton).toBe('Sube a Premium · 14,99 €');
    expect(ctaDe('premium')).toBeNull();
  });
  it('a quien contesta sin plan no se le vende Profesional para contestar', () => {
    expect(ctaDe('base', false)!.boton).toBe('Sube a Premium · 14,99 €');
    expect(ctaDe('base', true)!.boton).toMatch(/Profesional/);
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

const ap = (p: Partial<Apunte>): Apunte => ({ abierta: true, puede: false, apuntado: false, plazas: 3, si: 1, ...p });

describe('bloqueApunte', () => {
  it('apuntado gana a todo', () => {
    expect(bloqueApunte(ap({ apuntado: true, puede: false }), 'premium')).toBe('apuntado');
  });
  it('premium que puede: apuntarse', () => {
    expect(bloqueApunte(ap({ puede: true }), 'premium')).toBe('apuntarse');
  });
  it('abierta y no premium: candado', () => {
    expect(bloqueApunte({ abierta: true } as Apunte, 'profesional')).toBe('candado');
    expect(bloqueApunte({ abierta: true } as Apunte, 'base')).toBe('candado');
  });
  it('premium al que no le toca (lejos, otro oficio, ya la tiene): nada', () => {
    expect(bloqueApunte(ap({ puede: false }), 'premium')).toBeNull();
  });
  it('cerrada o sin datos: nada', () => {
    expect(bloqueApunte({ abierta: false } as Apunte, 'profesional')).toBeNull();
    expect(bloqueApunte(null, 'premium')).toBeNull();
    expect(bloqueApunte(undefined, 'base')).toBeNull();
  });
});

describe('textos de Me apunto', () => {
  it('cuántos han dicho que pueden', () => {
    expect(textoSi(0)).toBe('Nadie ha dicho que puede todavía');
    expect(textoSi(1)).toBe('Solo 1 profesional ha dicho que puede');
    expect(textoSi(2)).toBe('Solo 2 profesionales han dicho que pueden');
  });
  it('plazas en singular y plural', () => {
    expect(textoPlazas(1)).toBe('Queda 1 plaza');
    expect(textoPlazas(3)).toBe('Quedan 3 plazas');
  });
  it('sin rayas ni palabras prohibidas', () => {
    expect([0, 1, 2].map(textoSi).join(' ') + textoPlazas(2)).not.toMatch(/—|–|gratis/i);
  });
});

describe('ventaja que se vende a Profesional (14 dic 2026)', () => {
  it('el horario ya es de Profesional: Premium no lo promete', () => {
    expect(ctaDe('profesional')!.texto).not.toMatch(/horario/i);
  });
});
