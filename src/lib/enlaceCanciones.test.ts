import { describe, expect, it } from 'vitest';
import { leerEnlaceCanciones } from './enlaceCanciones';

const C = 'Pxi1UE8_Fn80EMqAtXalCw';
describe('enlace de canciones en el chat', () => {
  it('saca el texto y el enlace propio', () => {
    expect(leerEnlaceCanciones(`Te mando las canciones.\nhttps://xpeak.es/canciones/${C}`)).toEqual({ texto: 'Te mando las canciones.', url: `https://xpeak.es/canciones/${C}` });
    expect(leerEnlaceCanciones(`https://www.xpeak.es/canciones/${C}`)?.texto).toBe('');
  });
  it('no acepta nada que se le parezca', () => {
    for (const mal of [
      `https://xpeak.es.malo.com/canciones/${C}`, `https://malo.com/canciones/${C}`, `https://xpeak.es@malo.com/canciones/${C}`,
      `http://xpeak.es/canciones/${C}`, `https://malo.com/https://xpeak.es/canciones/${C}/x`, `https://xpeak.es/canciones/${C}?a=1`,
      `https://xpeak.es/canciones/${C}xx`, `https://xpeak.es/canciones/corto`, `javascript:alert(1)//xpeak.es/canciones/${C}`, 'hola', '', null,
    ]) expect(leerEnlaceCanciones(mal), String(mal)).toBeNull();
  });
});
