import { describe, expect, it } from 'vitest';
import { relExterno } from './relExterno';

describe('relExterno', () => {
  it('cita a Cronoshare sin darle fuerza en Google', () => {
    expect(relExterno('https://www.cronoshare.com/cuanto-cuesta/contratar-mago')).toContain('nofollow');
    expect(relExterno('https://cronoshare.com')).toContain('nofollow');
  });
  it('deja normales las demás fuentes', () => {
    for (const u of ['https://www.ine.es/', 'https://boda.es/presupuesto', 'https://ejemplo.es/?u=cronoshare.com']) expect(relExterno(u)).toBe('noopener noreferrer');
  });
});
