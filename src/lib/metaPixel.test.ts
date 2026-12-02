import { describe, it, expect, afterEach } from 'vitest';
import { metaLead, metaTrack, nombreRegistro } from './metaPixel';

describe('metaPixel', () => {
  afterEach(() => { delete (window as any).fbq; });

  it('separa organizadores de profesionales', () => {
    expect(nombreRegistro('empresario')).toBe('Registro organizador');
    expect(nombreRegistro('particular')).toBe('Registro organizador');
    expect(nombreRegistro('dj')).toBe('Registro profesional');
    expect(nombreRegistro('profesional')).toBe('Registro profesional');
    expect(nombreRegistro('')).toBe('Registro sin rol');
  });

  it('sin píxel (sin consentimiento) no manda nada', () => {
    expect(metaTrack('PageView')).toBe(false);
  });

  it('Lead lleva origen y categoría', () => {
    const llamadas: unknown[][] = [];
    (window as any).fbq = (...a: unknown[]) => llamadas.push(a);
    metaLead('Flash Booking', 'dj');
    expect(llamadas).toEqual([['track', 'Lead', { content_name: 'Flash Booking', content_category: 'dj' }]]);
  });
});
