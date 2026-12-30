// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { progresoPuntos, META_PUNTOS } from './directoPuntos';

describe('progresoPuntos', () => {
  it('300 puntos', () => {
    expect(progresoPuntos(300)).toEqual({ total: 300, porcentaje: 30, faltan: 700, directosQueFaltan: 7, completo: false });
  });
  it('meta completa', () => {
    expect(progresoPuntos(META_PUNTOS).completo).toBe(true);
  });
  it('limita al 100%', () => {
    expect(progresoPuntos(1200).porcentaje).toBe(100);
  });
  it('negativos a 0', () => {
    expect(progresoPuntos(-5).total).toBe(0);
  });
});
