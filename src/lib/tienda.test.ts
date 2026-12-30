// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { elegirCancion } from './tienda';

const r = (artistName: string, trackName: string, extra = {}) => ({
  artistName, trackName, trackPrice: 1.29, artworkUrl100: 'https://a/100x100bb.jpg', trackViewUrl: 'https://music.apple.com/es/x', ...extra,
});

describe('elegirCancion', () => {
  it('coge la que coincide, con carátula grande y precio en euros', () => {
    expect(elegirCancion([r('Tom Santa', 'Rainfall (Praise You)')], { t: 0, artista: 'Tom Santa', tema: 'Rainfall (Praise You)' }))
      .toEqual({ caratula: 'https://a/600x600bb.jpg', precio: '1,29 €', url: 'https://music.apple.com/es/x' });
  });
  it('no confunde el original con un remix ni con otro artista', () => {
    const tema = { t: 0, artista: 'Tom Santa', tema: 'Rainfall (Praise You)' };
    expect(elegirCancion([r('Tom Santa', 'Rainfall (Praise You) [K Motionz Remix]')], tema)).toBeNull();
    expect(elegirCancion([r('Otro', 'Rainfall (Praise You)')], tema)).toBeNull();
  });
  it('ignora "Original Mix", acentos y colaboradores', () => {
    expect(elegirCancion([r('Peggy Gou & Lenny Kravitz', 'I Believe In Love Again')], { t: 0, artista: 'Peggy Gou', tema: 'I Believe in Love Again (Original Mix)' })).not.toBeNull();
    expect(elegirCancion([r('Rosalía', 'Despechá')], { t: 0, artista: 'Rosalia', tema: 'Despecha' })).not.toBeNull();
  });
  it('sin precio suelto, enlaza igual y no inventa precio', () => {
    expect(elegirCancion([r('A', 'B', { trackPrice: -1 })], { t: 0, artista: 'A', tema: 'B' })?.precio).toBeNull();
  });
});
