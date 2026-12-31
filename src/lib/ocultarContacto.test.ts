// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { ocultarContacto } from './ocultarContacto';

describe('ocultarContacto', () => {
  it('quita Instagram y WhatsApp del final', () => {
    expect(ocultarContacto('Eventos privados. Vídeos en IG: @_djegox · WhatsApp: 679 631 979'))
      .toBe('Eventos privados.');
  });
  it('quita teléfonos en varios formatos', () => {
    expect(ocultarContacto('Llama al +34 612-345-678 ya')).toBe('Llama al ya');
    expect(ocultarContacto('Tel 612345678')).toBe('');
  });
  it('quita correos y enlaces', () => {
    expect(ocultarContacto('Escribe a a@b.com o mira www.x.es/dj')).toBe('Escribe a o mira');
  });
  it('no toca años, cifras cortas ni texto normal', () => {
    const t = 'Desde 2018-2024 más de 30 bodas al año, +14 salas.';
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
