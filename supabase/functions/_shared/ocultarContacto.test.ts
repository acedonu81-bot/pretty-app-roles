import { describe, expect, it } from 'vitest';
import { ocultarContacto } from './ocultarContacto.ts';

describe('ocultarContacto', () => {
  it('tapa correo y teléfono del caso real', () => {
    const r = ocultarContacto('Contacto: El Trovador, mars.guz@hotmail.es, 675 190 524..');
    expect(r).not.toMatch(/@|675/);
    expect(r).toContain('contacto oculto');
  });
  it('tapa teléfonos con prefijo y guiones', () => {
    expect(ocultarContacto('llámame al +34 675-190-524 gracias')).not.toMatch(/675/);
  });
  it('no toca fechas, precios ni aforos', () => {
    const t = 'Los días 18, 19 y 20 de diciembre de 2026, más de 10.000 asistentes, 300 €';
    expect(ocultarContacto(t)).toBe(t);
  });
});
