import { describe, expect, it } from 'vitest';
import { recoger } from './truco27';

describe('truco de las 27 cartas', () => {
  it('la carta pensada acaba siempre en el número elegido', () => {
    const mazo = Array.from({ length: 27 }, (_, i) => i);
    for (let numero = 1; numero <= 27; numero++) {
      for (const pensada of mazo) {
        let m = mazo;
        for (let ronda = 0; ronda < 3; ronda++) m = recoger(m, m.indexOf(pensada) % 3, numero, ronda);
        expect(m[numero - 1]).toBe(pensada);
      }
    }
  });
});
