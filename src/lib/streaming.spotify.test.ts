// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { parseStreamUrl } from './streaming';

describe('enlaces de Spotify', () => {
  it('quita el prefijo de idioma /intl-es/ (si no, el reproductor da 404)', () => {
    expect(parseStreamUrl('https://open.spotify.com/intl-es/track/3trxNITKUbneGW20shvxtZ?si=73f9')?.embedUrl)
      .toBe('https://open.spotify.com/embed/track/3trxNITKUbneGW20shvxtZ?utm_source=generator&theme=0');
  });
  it('sigue funcionando sin prefijo', () => {
    expect(parseStreamUrl('https://open.spotify.com/playlist/abc')?.embedUrl)
      .toBe('https://open.spotify.com/embed/playlist/abc?utm_source=generator&theme=0');
  });
});
