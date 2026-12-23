import { describe, expect, it } from 'vitest';
import { rutaDeAviso } from './pushNative';

describe('rutaDeAviso', () => {
  it('lee la url que manda send-push', () => {
    expect(rutaDeAviso({ url: '/dashboard?view=messages' })).toBe('/dashboard?view=messages');
    expect(rutaDeAviso({ url: 'https://xpeak.es/dashboard?view=messages&con=1' })).toBe('/dashboard?view=messages&con=1');
  });
  it('no sale de la app', () => {
    for (const url of ['https://otra.com/x', '//otra.com', 'https://xpeak.es.otra.com/x', undefined]) expect(rutaDeAviso({ url })).toBeNull();
    expect(rutaDeAviso(undefined)).toBeNull();
  });
});
