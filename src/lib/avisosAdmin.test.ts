import { describe, it, expect } from 'vitest';
import { cobroSinVer } from './avisosAdmin';

const mov = (tipo: string, fecha: string) => ({ tipo, fecha });

describe('cobroSinVer', () => {
  it('avisa si hay un cobro y nunca se ha visto', () => {
    expect(cobroSinVer([mov('cobro', '2026-12-01T16:00:00Z')], null)).toBe(true);
  });
  it('se apaga cuando ya se ha visto', () => {
    expect(cobroSinVer([mov('cobro', '2026-12-01T16:00:00Z')], '2026-12-07T10:00:00Z')).toBe(false);
  });
  it('vuelve a avisar con un cobro posterior', () => {
    expect(cobroSinVer([mov('cobro', '2027-01-01T16:00:00Z')], '2026-12-07T10:00:00Z')).toBe(true);
  });
  it('devoluciones y rechazos no sacan billetes', () => {
    expect(cobroSinVer([mov('devolucion', '2027-01-01T00:00:00Z'), mov('fallido', '2027-01-01T00:00:00Z')], null)).toBe(false);
  });
});
