// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import BloqueDesplazan, { esArticuloDeBlog } from './BloqueDesplazan';

describe('bloque "¿No es tu zona?"', () => {
  const html = renderToStaticMarkup(createElement(BloqueDesplazan, {}));

  it('habla al que contrata y al artista, sin prometer cifras', () => {
    expect(html).toContain('Pregunta igual');
    expect(html).toContain('Hay artistas que se desplazan');
    expect(html).toContain('/auth?mode=register');
    expect(html.replace(/<style>.*?<\/style>|<[^>]+>/gs, ' ')).not.toMatch(/\d|gratis|[—–]/i);
  });

  it('en una página de oficio lleva al registro con ese rol', () => {
    expect(renderToStaticMarkup(createElement(BloqueDesplazan, { slug: 'disco-movil', ciudad: 'Ibiza' }))).toContain('role=disco-movil');
  });

  it('el pie solo lo añade en artículos, no en la portada del blog ni en otras páginas', () => {
    expect(esArticuloDeBlog('/blog/dj-para-cumpleanos-precio')).toBe(true);
    expect(esArticuloDeBlog('/blog')).toBe(false);
    expect(esArticuloDeBlog('/blog/')).toBe(false);
    expect(esArticuloDeBlog('/contratar-dj/madrid')).toBe(false);
  });
});
