// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { mayorSilueta } from './ficha3dAuto';

// Mapa 20×10 con una silueta grande (6×8) y una mancha suelta (2×2).
function mapa(f: (x: number, y: number) => boolean, w = 20, h = 10) {
  const a = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = f(x, y) ? 255 : 0;
  return a;
}
describe('mayorSilueta', () => {
  const grande = (x: number, y: number) => x >= 2 && x < 8 && y >= 1 && y < 9;
  const mancha = (x: number, y: number) => x >= 16 && x < 18 && y >= 1 && y < 3;
  it('se queda con la silueta grande y quita la mancha', () => {
    const r = mayorSilueta(mapa((x, y) => grande(x, y) || mancha(x, y)), 20, 10, 0);
    expect(r.mantener[1 * 20 + 16]).toBe(0);
    expect(r.mantener[4 * 20 + 4]).toBe(1);
    expect(r.cobertura).toBeCloseTo(48 / 200, 5);
    expect(r.bbox).toEqual({ x0: 2, y0: 1, x1: 7, y1: 8 });
  });
  it('foto vacía: cobertura 0 y sin caja', () => {
    const r = mayorSilueta(mapa(() => false), 20, 10);
    expect(r.cobertura).toBe(0);
    expect(r.bbox).toBeNull();
  });
  it('el margen conserva el borde suave alrededor', () => {
    const r = mayorSilueta(mapa(grande), 20, 10, 1);
    expect(r.mantener[1 * 20 + 1]).toBe(1);
    expect(r.mantener[0 * 20 + 0]).toBe(0);
    expect(r.mantener[4 * 20 + 12]).toBe(0);
  });
});
