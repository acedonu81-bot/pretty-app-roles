// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { pruebaProfesional, tieneOficioDePago, FIN_PRUEBA_PROFESIONAL, DIAS_PRUEBA_PROFESIONAL, MENSAJE_PRUEBA_PROFESIONAL } from './stripePlanes.ts';
import { FIN_PRUEBA_PROFESIONAL as FIN_WEB, DIAS_PRUEBA_PROFESIONAL as DIAS_WEB, tocaPrueba, fechaPrimerCobro } from '../../../src/lib/pruebaProfesional';

const base = { plan: 'starter' as const, ciclo: 'mensual' as const, ahora: new Date('2027-01-10T10:00:00Z'), yaTuvoPlan: false, enZona: true };

describe('mes de prueba de Profesional', () => {
  it('solo Profesional mensual, en zona, sin plan anterior y dentro de plazo', () => {
    expect(pruebaProfesional(base)).toBe(true);
    expect(pruebaProfesional({ ...base, plan: 'business' })).toBe(false);
    expect(pruebaProfesional({ ...base, ciclo: 'anual' })).toBe(false);
    expect(pruebaProfesional({ ...base, yaTuvoPlan: true })).toBe(false);
    expect(pruebaProfesional({ ...base, enZona: false })).toBe(false);
    expect(pruebaProfesional({ ...base, ahora: FIN_PRUEBA_PROFESIONAL })).toBe(false);
  });

  it('solo DJ y disco móvil, también como segundo oficio', () => {
    expect(tieneOficioDePago({ role: 'dj', roles: null })).toBe(true);
    expect(tieneOficioDePago({ role: 'mago', roles: ['mago', 'disco-movil'] })).toBe(true);
    expect(tieneOficioDePago({ role: 'mago', roles: ['mago'] })).toBe(false);
  });

  it('la web y el cobro usan la misma fecha y los mismos días', () => {
    expect(FIN_WEB.getTime()).toBe(FIN_PRUEBA_PROFESIONAL.getTime());
    expect(DIAS_WEB).toBe(DIAS_PRUEBA_PROFESIONAL);
    expect(MENSAJE_PRUEBA_PROFESIONAL).toContain(`${DIAS_WEB} días`);
    expect(MENSAJE_PRUEBA_PROFESIONAL).not.toMatch(/grat/i);
  });

  it('la pantalla lo ofrece en Madrid, Barcelona y Andalucía, y no fuera', () => {
    const hoy = base.ahora;
    for (const c of ['Madrid', 'Barcelona', 'Sevilla', 'Getafe']) expect(tocaPrueba(['dj'], c, false, hoy)).toBe(true);
    expect(tocaPrueba(['dj'], 'Vigo', false, hoy)).toBe(false);
    expect(tocaPrueba(['mago'], 'Madrid', false, hoy)).toBe(false);
    expect(tocaPrueba(['dj'], 'Madrid', true, hoy)).toBe(false);
    expect(tocaPrueba(['dj'], 'Madrid', false, FIN_WEB)).toBe(false);
    expect(fechaPrimerCobro(hoy)).toBe('9 de febrero');
  });
});
