import { describe, expect, it } from 'vitest';
import { saleAunqueEsteDeBaja } from './saleAunqueEsteDeBaja';

describe('saleAunqueEsteDeBaja', () => {
  it('la confirmación de la solicitud sale siempre: sin ella la solicitud no se envía', () => {
    expect(saleAunqueEsteDeBaja('particular_confirmar')).toBe(true);
    expect(saleAunqueEsteDeBaja('confirmar_resena')).toBe(true);
  });
  it('siguen saliendo los de cobros y las invitaciones', () => {
    for (const t of ['premium_primer_cobro', 'prueba_no_valida', 'invitacion_panel']) expect(saleAunqueEsteDeBaja(t)).toBe(true);
  });
  it('el resto respeta la baja', () => {
    for (const t of ['particular_mensaje', 'particular_comparativa', 'welcome', 'oferta_nueva', 'campana_15dic', undefined]) expect(saleAunqueEsteDeBaja(t)).toBe(false);
  });
});
