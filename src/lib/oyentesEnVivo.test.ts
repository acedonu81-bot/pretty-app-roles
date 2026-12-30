// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { contarOyentes, canalOyentes } from './oyentesEnVivo';

describe('oyentes en vivo', () => {
  it('cuenta oyentes distintos sin contar al propio DJ', () => {
    expect(contarOyentes({ dj: [{}], a: [{}], b: [{}, {}] }, 'dj')).toBe(2);
  });
  it('ignora claves sin presencia', () => {
    expect(contarOyentes({ a: [] }, 'dj')).toBe(0);
  });
  it('canal por DJ', () => {
    expect(canalOyentes('x')).toBe('oyentes:x');
  });
});
