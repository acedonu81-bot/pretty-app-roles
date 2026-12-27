import { describe, expect, it } from 'vitest';
import { mencionaPlanes } from './comunicados';

// En la app no se puede nombrar ningún plan de pago (Apple 3.1.1).
describe('mencionaPlanes', () => {
  it('detecta una noticia que anuncia un plan', () => {
    expect(mencionaPlanes({ titulo: 'Avisos por WhatsApp para Premium', cuerpo: '' })).toBe(true);
    expect(mencionaPlanes({ titulo: 'Novedad', cuerpo: 'Con Profesional sales en el directorio.' })).toBe(true);
    expect(mencionaPlanes({ titulo: 'Novedad', cuerpo: 'Cámbialo en Mi plan.' })).toBe(true);
    expect(mencionaPlanes({ titulo: 'Novedad', cuerpo: 'Mira', cta_url: 'https://xpeak.es/precios' })).toBe(true);
  });
  it('deja pasar las demás', () => {
    expect(mencionaPlanes({ titulo: 'Encuentra el lugar para celebrar', cuerpo: 'Un profesional te ayuda. Cobra 200 € por noche.' })).toBe(false);
  });
});
