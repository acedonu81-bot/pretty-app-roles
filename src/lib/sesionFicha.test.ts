// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { sesionDeFicha } from './sesionFicha';

describe('sesionDeFicha', () => {
  it('coge la última añadida que se puede escuchar', () => {
    expect(sesionDeFicha(['https://soundcloud.com/a/b', 'https://hearthis.at/a/c/', 'https://instagram.com/x'], 'https://soundcloud.com/a/vieja'))
      .toBe('https://hearthis.at/a/c/');
  });
  it('acepta archivos subidos y el enlace antiguo', () => {
    const archivo = 'https://ddrqhwravupjzysriblq.supabase.co/storage/v1/object/public/audio-sessions/u/sessions/1-a.mp3';
    expect(sesionDeFicha([archivo], null)).toBe(archivo);
    const propio = 'https://auth.xpeak.es/storage/v1/object/public/audio-sessions/u/sessions/1-a.mp3';
    expect(sesionDeFicha([propio], null)).toBe(propio);
    expect(sesionDeFicha(null, 'https://www.mixcloud.com/a/b/')).toBe('https://www.mixcloud.com/a/b/');
  });
  it('no se fía de un enlace que solo lleva el nombre escrito dentro', () => {
    expect(sesionDeFicha([
      'https://mala.test/?x=soundcloud.com',
      'https://soundcloud.com.mala.test/a/b',
      'https://mala.test/storage/v1/object/public/audio-sessions/a.mp3',
      'javascript:alert("hearthis.at")',
    ], null)).toBeNull();
  });
  it('sin nada que escuchar, nada', () => {
    expect(sesionDeFicha([], null)).toBeNull();
    expect(sesionDeFicha(undefined, 'https://youtube.com/watch?v=1')).toBeNull();
    expect(sesionDeFicha(['no es un enlace'], '')).toBeNull();
  });
  it('la que elige el DJ manda, mientras siga entre sus sesiones', () => {
    const a = 'https://soundcloud.com/a/b', b = 'https://hearthis.at/a/c/';
    expect(sesionDeFicha([a, b], null, a)).toBe(a);
    expect(sesionDeFicha([a, b], null, null)).toBe(b);
    expect(sesionDeFicha([b], null, a)).toBe(b);
    const ruta = '/storage/v1/object/public/audio-sessions/u/sessions/1-a.mp3';
    expect(sesionDeFicha([`https://ddrqhwravupjzysriblq.supabase.co${ruta}`, b], null, `https://auth.xpeak.es${ruta}`))
      .toBe(`https://ddrqhwravupjzysriblq.supabase.co${ruta}`);
    expect(sesionDeFicha(['javascript:alert(1)', b], null, 'javascript:alert(1)')).toBe(b);
  });
});
