// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { partirPublicacion, colorOficio, nombreOficio } from './publicacionTablon';

describe('partirPublicacion', () => {
  it('la primera frase es el titular', () => {
    expect(partirPublicacion('Equipo propio de sonido e iluminación:\nDispongo de todo.'))
      .toEqual({ titular: 'Equipo propio de sonido e iluminación', resto: 'Dispongo de todo.' });
  });
  it('un texto corto es solo titular', () => {
    expect(partirPublicacion('Arroces y paellas en tu casa')).toEqual({ titular: 'Arroces y paellas en tu casa', resto: '' });
  });
  it('sin frase clara y largo, no inventa titular', () => {
    const t = 'palabra '.repeat(30).trim();
    expect(partirPublicacion(t)).toEqual({ titular: null, resto: t });
  });
  it('un salto de línea a mitad de frase no parte el titular', () => {
    const t = 'Bongós, cajón y percusión menor, acompañado\nde música selecta Afro House, Jazz, Dance, Latin y world music para tu evento';
    expect(partirPublicacion(t).titular).toBeNull();
  });
  it('color y nombre según el oficio', () => {
    expect(nombreOficio('dj')).toBe('DJ');
    expect(nombreOficio('catering')).toBe('Catering');
    expect(nombreOficio('pending')).toBeNull();
    expect(colorOficio('dj')).not.toBe(colorOficio('catering'));
    expect(colorOficio(null)).toBe('#8B6A00');
  });
});
