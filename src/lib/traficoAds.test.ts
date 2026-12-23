import { describe, it, expect, beforeEach, vi } from 'vitest';
import { esTraficoAds, origenAds } from './traficoAds';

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

// 21 dic 2026: la solicitud guarda de qué anuncio viene.
describe('origenAds', () => {
  beforeEach(() => { vi.restoreAllMocks(); });

  it('guarda fuente y campaña del anuncio de Meta, sin el fbclid', () => {
    entrar('/contratar-dj/madrid?utm_campaign=xpeak_madrid&utm_content=reel&fbclid=SECRETO', '');
    esTraficoAds();
    expect(origenAds()).toBe('meta|xpeak_madrid|reel');
  });

  it('distingue Google y no se pisa al navegar', () => {
    entrar('/contratar-dj/madrid?gclid=abc&utm_campaign=cumples', '');
    esTraficoAds();
    window.history.replaceState(null, '', '/precios');
    esTraficoAds();
    expect(origenAds()).toBe('google|cumples');
  });

  it('una visita normal no tiene origen', () => {
    entrar('/contratar-dj/madrid', 'https://www.google.com/');
    esTraficoAds();
    expect(origenAds()).toBeNull();
  });
});
