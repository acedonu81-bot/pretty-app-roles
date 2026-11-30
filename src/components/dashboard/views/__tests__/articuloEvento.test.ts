import { describe, it, expect } from 'vitest';
import { articulo } from '../MovimientoReciente';

describe('articulo del tipo de evento', () => {
  it.each([
    ['Cumpleaños', 'un'], ['Boda', 'una'], ['Comunión', 'una'], ['Bautizo', 'un'],
    ['Fiesta privada', 'una'], ['Evento corporativo', 'un'], ['Cena de empresa', 'una'],
    ['Despedida', 'una'], ['Aniversario', 'un'], ['Graduación', 'una'],
  ])('%s -> %s', (evento, esperado) => {
    expect(articulo(evento)).toBe(esperado);
  });
});
