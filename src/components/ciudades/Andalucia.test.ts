// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import datos from '@/data/andalucia.json';
import { djsDePagina, enlacesAndalucia, paginaAndalucia } from '@/lib/andalucia';
import { distanciaKm, RADIO_MAX_KM } from '../../../supabase/functions/_shared/repartoCercania';
import * as inventario from '../../../scripts/city-inventory.mjs';
import { CierreAndalucia, PideTambien, PortadaAndalucia, PropioAndalucia, TEMA_ANDALUCIA, TiraAndalucia } from './Andalucia';

const slugs = Object.keys(datos.paginas);
const COORDS: Record<string, { lat: number; lng: number }> = {
  Sevilla: { lat: 37.389, lng: -5.984 }, Málaga: { lat: 36.721, lng: -4.421 }, Granada: { lat: 37.177, lng: -3.599 },
  Córdoba: { lat: 37.888, lng: -4.779 }, Cádiz: { lat: 36.527, lng: -6.289 }, Huelva: { lat: 37.261, lng: -6.945 },
};
const dj = (id: string, city_ref: string | null, zone = city_ref) => ({ id, city_ref, zone });
const TODOS = [dj('g', 'Granada'), dj('s1', 'Sevilla'), dj('m', 'Málaga'), dj('s2', 'Sevilla', 'Dos Hermanas')];

describe('páginas de DJ de Andalucía', () => {
  it.each(slugs)('%s: titular, fotos existentes y crédito visible', slug => {
    const p = paginaAndalucia('dj', slug)!;
    const html = renderToStaticMarkup(createElement('div', null,
      createElement(PortadaAndalucia, { slug, titulo: `Contratar DJ en ${p.ciudad}`, lema: p.lema }),
      createElement(TiraAndalucia, { slug }), createElement(PideTambien, { slug, onPedir: () => {} }),
      createElement(PropioAndalucia, { slug, pagina: p }), createElement(CierreAndalucia, { slug })));
    expect(html).toContain(`Contratar DJ en ${p.ciudad}</h1>`);
    const fotos = new Set([...html.matchAll(/src="(\/images\/[^"]+)"/g)].map(m => m[1]));
    for (const f of fotos) expect(fs.existsSync(`public${f}`), f).toBe(true);
    expect(html.match(/commons\.wikimedia\.org/g)!.length).toBe(fotos.size);
    expect(TEMA_ANDALUCIA[slug]).toBeTruthy();
  });

  it('las ciudades cercanas son justo las que reciben la solicitud (a menos de 150 km)', () => {
    const conDjs = ['Sevilla', 'Málaga', 'Granada'];
    for (const slug of slugs.filter(s => s !== 'andalucia')) {
      const p = paginaAndalucia('dj', slug)!;
      const cerca = conDjs.filter(c => c !== p.ciudad && distanciaKm(COORDS[c], COORDS[p.ciudad]) <= RADIO_MAX_KM);
      expect([...p.cerca].sort(), slug).toEqual(cerca.sort());
    }
  });

  it('primero los DJs de la ciudad y el prerender elige los mismos', () => {
    expect(djsDePagina(TODOS, paginaAndalucia('dj', 'malaga')!).map(p => p.id)).toEqual(['m', 'g']);
    expect(djsDePagina(TODOS, paginaAndalucia('dj', 'cadiz')!).map(p => p.id)).toEqual(['s1', 's2']);
    for (const slug of slugs) {
      const p = paginaAndalucia('dj', slug)!;
      expect(inventario.djsDePagina(TODOS, p)).toEqual(djsDePagina(TODOS, p));
    }
  });

  it('sin DJs propios solo se indexa con tres o más cerca', () => {
    const cadiz = paginaAndalucia('dj', 'cadiz')!;
    expect(inventario.andaluzaIndexable(TODOS.slice(0, 2), cadiz)).toBe(false);
    expect(inventario.andaluzaIndexable(TODOS.slice(0, 3), cadiz)).toBe(true);
  });

  it('título y descripción caben en Google y no se repiten', () => {
    const ps = slugs.map(s => paginaAndalucia('dj', s)!);
    for (const p of ps) { expect(p.titulo.length).toBeLessThanOrEqual(60); expect(p.desc.length, p.ciudad).toBeLessThanOrEqual(160); }
    expect(new Set(ps.map(p => p.titulo)).size).toBe(ps.length);
    expect(enlacesAndalucia('cadiz').some(e => e.slug === 'cadiz')).toBe(false);
  });

  it('solo cambia las páginas de DJ', () => {
    expect(paginaAndalucia('fotografo', 'sevilla')).toBeNull();
    expect(paginaAndalucia('dj', 'madrid')).toBeNull();
  });
});
