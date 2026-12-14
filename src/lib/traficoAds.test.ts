import { describe, it, expect, beforeEach, vi } from 'vitest';
import { esTraficoAds } from './traficoAds';

const entrar = (url: string, referrer = '') => {
  sessionStorage.clear();
  window.history.replaceState(null, '', url);
  vi.spyOn(document, 'referrer', 'get').mockReturnValue(referrer);
};

describe('esTraficoAds', () => {
  beforeEach(() => { vi.restoreAllMocks(); });

  it('reconoce los anuncios de Google', () => {
    entrar('/contratar-dj/madrid?gclid=abc');
    expect(esTraficoAds()).toBe(true);
  });

  // 14 dic 2026: a quien llegaba del anuncio de Meta le salía "Volver".
  it('reconoce los anuncios de Meta por utm, fbclid o referrer de Facebook e Instagram', () => {
    for (const [url, ref] of [
      ['/contratar-dj/madrid?utm_source=meta&utm_medium=paid', ''],
      ['/contratar-dj/madrid?fbclid=xyz', ''],
      ['/contratar-dj/madrid', 'https://m.facebook.com/'],
      ['/contratar-dj/madrid', 'https://l.instagram.com/'],
    ]) {
      entrar(url, ref);
      expect(esTraficoAds(), url + ref).toBe(true);
    }
  });

  it('una visita normal no cuenta, ni Facebook fuera de las páginas de contratar', () => {
    entrar('/contratar-dj/madrid', 'https://www.google.com/');
    expect(esTraficoAds()).toBe(false);
    entrar('/blog', 'https://m.facebook.com/');
    expect(esTraficoAds()).toBe(false);
  });
});
