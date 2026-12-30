// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { esAudioPropio } from './sesionesLargas';

const base = 'https://auth.xpeak.es/storage/v1/object/public/audio-sessions';

describe('esAudioPropio', () => {
  it('acepta un archivo de su carpeta', () => expect(esAudioPropio(`${base}/yo/sessions/a.mp3`, 'yo')).toBe(true));
  it.each([
    `${base}/otro/sessions/a.mp3`,
    `${base}/yo/../otro/a.mp3`,
    `${base}/yo/%2E%2E/otro/a.mp3`,
    `${base}/otro/a.mp3?x=/audio-sessions/yo/`,
    'https://malo.example/storage/v1/object/public/audio-sessions/yo/a.mp3',
    'https://soundcloud.com/otro/sesion',
  ])('rechaza %s', url => expect(esAudioPropio(url, 'yo')).toBe(false));
});
