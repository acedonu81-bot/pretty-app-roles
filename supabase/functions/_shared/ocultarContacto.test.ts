// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ocultarContacto } from './ocultarContacto.ts';

describe('ocultarContacto (servidor)', () => {
  it('tapa correo y teléfono del caso real', () => {
    const r = ocultarContacto('Contacto: El Trovador, mars.guz@hotmail.es, 675 190 524..');
    expect(r).not.toMatch(/@|675/);
  });
  it('no toca fechas, precios ni aforos', () => {
    const t = 'Los días 18, 19 y 20 de diciembre de 2026, más de 10.000 asistentes, 300 €';
    expect(ocultarContacto(t)).toBe(t);
  });
});
