import { describe, it, expect } from 'vitest';
import { contarEspectadores } from '../useEspectadoresDirecto';

describe('contarEspectadores', () => {
  it('cuenta filas por streamer', () => {
    expect(contarEspectadores([{ streamer_id: 'a' }, { streamer_id: 'a' }, { streamer_id: 'b' }])).toEqual({ a: 2, b: 1 });
  });
  it('lista vacia o nula: mapa vacio', () => {
    expect(contarEspectadores([])).toEqual({});
    expect(contarEspectadores(null)).toEqual({});
  });
});
