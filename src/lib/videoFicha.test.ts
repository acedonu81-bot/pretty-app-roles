// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { videoDeFicha, conVideoPrimero } from './videoFicha';

const archivo = 'https://auth.xpeak.es/storage/v1/object/public/audio-sessions/u/video-sessions';

describe('videoDeFicha', () => {
  it('YouTube, corto o largo, va incrustado con su portada', () => {
    for (const url of ['https://youtu.be/bAqNTMxJMCs?is=x', 'https://www.youtube.com/watch?v=bAqNTMxJMCs']) {
      expect(videoDeFicha(url, [])).toEqual({ tipo: 'iframe', src: 'https://www.youtube.com/embed/bAqNTMxJMCs?autoplay=1', portada: 'https://img.youtube.com/vi/bAqNTMxJMCs/hqdefault.jpg' });
    }
  });
  it('Instagram no se puede reproducir: usa el vídeo subido, mejor mp4 que mov', () => {
    expect(videoDeFicha('https://www.instagram.com/s/abc', [`${archivo}/a.mov`, `${archivo}/b.mp4`]))
      .toEqual({ tipo: 'archivo', src: `${archivo}/b.mp4`, portada: null });
  });
  it('sin vídeo reproducible no hay play', () => {
    expect(videoDeFicha(null, null)).toBeNull();
    expect(videoDeFicha('https://www.instagram.com/s/abc', [])).toBeNull();
  });
});

describe('conVideoPrimero', () => {
  it('sube los que tienen vídeo sin desordenar el resto', () => {
    expect(conVideoPrimero([1, 2, 3, 4], n => n % 2 === 0)).toEqual([2, 4, 1, 3]);
  });
});
