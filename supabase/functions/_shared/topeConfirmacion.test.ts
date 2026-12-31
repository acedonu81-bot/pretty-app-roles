import { describe, expect, it } from 'vitest';
import { pasaTopeConfirmacion } from './topeConfirmacion';

describe('pasaTopeConfirmacion', () => {
  it('de baja: 2 al día', () => {
    expect(pasaTopeConfirmacion({ deBaja: true, enUnaHora: 1, enUnDia: 1 })).toBe(false);
    expect(pasaTopeConfirmacion({ deBaja: true, enUnaHora: 0, enUnDia: 2 })).toBe(true);
  });
  it('los demás: 5 por hora y 10 al día', () => {
    expect(pasaTopeConfirmacion({ deBaja: false, enUnaHora: 4, enUnDia: 9 })).toBe(false);
    expect(pasaTopeConfirmacion({ deBaja: false, enUnaHora: 5, enUnDia: 5 })).toBe(true);
    expect(pasaTopeConfirmacion({ deBaja: false, enUnaHora: 0, enUnDia: 10 })).toBe(true);
  });
});
