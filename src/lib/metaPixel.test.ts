import { describe, it, expect, afterEach } from 'vitest';
import { metaLead, metaTrack, esRegistroOrganizador } from './metaPixel';

describe('metaPixel', () => {
  afterEach(() => { delete (window as any).fbq; });

  it('solo cuenta como registro el alta de organizadores', () => {
    expect(esRegistroOrganizador('empresario')).toBe(true);
    expect(esRegistroOrganizador('particular')).toBe(true);
    expect(esRegistroOrganizador('dj')).toBe(false);
    expect(esRegistroOrganizador('profesional')).toBe(false);
    expect(esRegistroOrganizador('')).toBe(false);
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
