// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { validarValoracion, validarPrecio } from './valoracionParticular';

const ok = { rating: 5, comment: 'Todo perfecto', llego_puntual: true, cumplio_acordado: true, volveria_contratar: true };

describe('validarValoracion', () => {
  it('acepta una valoración completa y recorta el comentario', () => {
    expect(validarValoracion({ ...ok, comment: '  Todo perfecto  ' })).toEqual({ ok: true, valor: ok });
  });
  it('rechaza notas fuera de 1-5 o no enteras', () => {
    for (const rating of [0, 6, 3.5, 'x', null]) expect(validarValoracion({ ...ok, rating }).ok).toBe(false);
  });
  it('pide comentario de 5 caracteres y no más de 1.000', () => {
    expect(validarValoracion({ ...ok, comment: 'ok' }).ok).toBe(false);
    expect(validarValoracion({ ...ok, comment: 'a'.repeat(1001) }).ok).toBe(false);
    expect(validarValoracion({ ...ok, comment: 'a'.repeat(1000) }).ok).toBe(true);
  });
  it('exige las 3 preguntas como sí/no reales', () => {
    expect(validarValoracion({ ...ok, llego_puntual: undefined }).ok).toBe(false);
    expect(validarValoracion({ ...ok, volveria_contratar: 'true' }).ok).toBe(false);
  });
});

describe('validarPrecio', () => {
  it('vacío es válido y no cambia nada', () => {
    for (const v of [undefined, null, '']) expect(validarPrecio(v)).toEqual({ ok: true, valor: null });
  });
  it('acepta euros con coma o punto y redondea a céntimos', () => {
    expect(validarPrecio('390')).toEqual({ ok: true, valor: 390 });
    expect(validarPrecio('390,5')).toEqual({ ok: true, valor: 390.5 });
    expect(validarPrecio(450)).toEqual({ ok: true, valor: 450 });
  });
  it('rechaza cero, negativos, texto y cifras absurdas', () => {
    for (const v of [0, -5, 'mucho', 100001]) expect(validarPrecio(v).ok).toBe(false);
  });
});
