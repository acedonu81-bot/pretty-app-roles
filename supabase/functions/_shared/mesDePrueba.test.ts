// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { mesDePrueba, tieneOficioDePago, FIN_PRUEBA, DIAS_PRUEBA, mensajePrueba } from './stripePlanes.ts';
import { FIN_PRUEBA as FIN_WEB, DIAS_PRUEBA as DIAS_WEB, tocaPrueba, fechaPrimerCobro } from '../../../src/lib/mesDePrueba';

const base = { ciclo: 'mensual' as const, ahora: new Date('2027-01-10T10:00:00Z'), yaTuvoPlan: false, enZona: true };

describe('mes de prueba', () => {
  it('solo mensual, en zona, sin plan anterior y dentro de plazo', () => {
    expect(mesDePrueba(base)).toBe(true);
    expect(mesDePrueba({ ...base, ciclo: 'anual' })).toBe(false);
    expect(mesDePrueba({ ...base, yaTuvoPlan: true })).toBe(false);
    expect(mesDePrueba({ ...base, enZona: false })).toBe(false);
    expect(mesDePrueba({ ...base, ahora: FIN_PRUEBA })).toBe(false);
  });

  it('solo DJ y disco móvil, también como segundo oficio', () => {
    expect(tieneOficioDePago({ role: 'dj', roles: null })).toBe(true);
    expect(tieneOficioDePago({ role: 'mago', roles: ['mago', 'disco-movil'] })).toBe(true);
    expect(tieneOficioDePago({ role: 'mago', roles: ['mago'] })).toBe(false);
  });

  it('la web y el cobro usan la misma fecha y los mismos días', () => {
    expect(FIN_WEB.getTime()).toBe(FIN_PRUEBA.getTime());
    expect(DIAS_WEB).toBe(DIAS_PRUEBA);
    for (const [p, precio] of [['starter', '6,99 €'], ['business', '14,99 €']] as const) {
      expect(mensajePrueba(p)).toContain(`${DIAS_WEB} días`);
      expect(mensajePrueba(p)).toContain(precio);
      expect(mensajePrueba(p)).not.toMatch(/grat/i);
    }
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
