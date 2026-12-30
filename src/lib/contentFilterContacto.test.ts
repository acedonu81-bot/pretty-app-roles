// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { sanitizeInput } from './contentFilter';

// El contacto (teléfonos, redes, correos) no se filtra en ningún campo: en el
// chat desde el 19 nov 2026 y en el resto desde el 30 nov 2026.
describe('sanitizeInput con permitirContacto', () => {
  it('por defecto también deja pasar teléfono, @ y correo', () => {
    expect(sanitizeInput('llámame al 612 345 678').clean).toBe(true);
    expect(sanitizeInput('mi instagram es @daniela').clean).toBe(true);
    expect(sanitizeInput('daniela@correo.com').clean).toBe(true);
  });
  it('en el chat los permite', () => {
    expect(sanitizeInput('llámame al 612 345 678', 'default', { permitirContacto: true }).clean).toBe(true);
    expect(sanitizeInput('mi instagram es @daniela', 'default', { permitirContacto: true }).clean).toBe(true);
    expect(sanitizeInput('daniela@correo.com y mi whatsapp wa.me/34612345678', 'default', { permitirContacto: true }).clean).toBe(true);
  });
  it('permitir contacto no desbloquea el resto de filtros', () => {
    expect(sanitizeInput('<script>alert(1)</script>', 'default', { permitirContacto: true }).clean).toBe(false);
  });
});
