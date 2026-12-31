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

describe('enlaces de contacto sin https', () => {
  it.each(['Escríbeme en wa.me/34698765432', 'Escríbeme en api.whatsapp.com/send?phone=34698765432', 'Escríbeme en t.me/anita', 'Escríbeme en tel/698765432', 'Escríbeme en tel/698 765 432', 'Escríbeme en tel/698-765-432', 'Escríbeme al 612 345 678/698 765 432', 'Escríbeme al 1/698 765 432'])('%s', t => {
    expect(ocultarContacto(t)).not.toMatch(/698|612|anita/);
  });
  it('las fechas con barras se quedan', () => {
    const t = 'El 16/01/2027 a las 20:00, somos 80/150';
    expect(ocultarContacto(t)).toBe(t);
  });
});
