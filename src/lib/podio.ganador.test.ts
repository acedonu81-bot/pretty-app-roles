// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { asegurarPuesto } from './podio';

const id = (x: string) => x;

describe('asegurarPuesto (ganador del concurso, mínimo 4º)', () => {
  it('sube al 4º a quien estaba más abajo, sin desordenar al resto', () => {
    expect(asegurarPuesto(['a', 'b', 'c', 'd', 'e', 'g', 'f'], id, 'g', 4))
      .toEqual(['a', 'b', 'c', 'g', 'd', 'e', 'f']);
  });
  it('no baja a quien ya está por encima del 4º', () => {
    const lista = ['a', 'g', 'b', 'c', 'd'];
    expect(asegurarPuesto(lista, id, 'g', 4)).toEqual(lista);
  });
  it('si no está en la lista (filtrado), no la toca', () => {
    expect(asegurarPuesto(['a', 'b'], id, 'g', 4)).toEqual(['a', 'b']);
  });
});
