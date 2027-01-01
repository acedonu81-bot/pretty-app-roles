// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { djsDePagina, SLUGS_REGION as slugs, enlacesRegion, paginaRegion } from '@/lib/paginasRegion';
import { distanciaKm, RADIO_MAX_KM } from '../../../supabase/functions/_shared/repartoCercania';
import * as inventario from '../../../scripts/city-inventory.mjs';
import { CierreRegion, PideTambien, PortadaRegion, PropioRegion, TEMA_REGION, TiraRegion } from './PaginaRegion';

const COORDS: Record<string, { lat: number; lng: number }> = {
  Sevilla: { lat: 37.389, lng: -5.984 }, Málaga: { lat: 36.721, lng: -4.421 }, Granada: { lat: 37.177, lng: -3.599 },
  Córdoba: { lat: 37.888, lng: -4.779 }, Cádiz: { lat: 36.527, lng: -6.289 }, Huelva: { lat: 37.261, lng: -6.945 },
  Valencia: { lat: 39.470, lng: -0.376 }, Castellón: { lat: 39.986, lng: -0.051 }, Alicante: { lat: 38.346, lng: -0.491 },
  Barcelona: { lat: 41.387, lng: 2.170 }, Tarragona: { lat: 41.119, lng: 1.245 },
  Madrid: { lat: 40.417, lng: -3.704 }, Toledo: { lat: 39.863, lng: -4.027 }, Guadalajara: { lat: 40.633, lng: -3.167 }, Salamanca: { lat: 40.970, lng: -5.664 },
  'Torrejón de Ardoz': { lat: 40.459, lng: -3.478 },
  'A Coruña': { lat: 43.362, lng: -8.412 }, Ourense: { lat: 42.336, lng: -7.864 }, Vigo: { lat: 42.241, lng: -8.721 }, 'Santiago de Compostela': { lat: 42.878, lng: -8.545 },
  Murcia: { lat: 37.992, lng: -1.131 }, Sitges: { lat: 41.237, lng: 1.806 }, Alcorcón: { lat: 40.349, lng: -3.824 },
  Gijón: { lat: 43.532, lng: -5.661 }, 'Las Palmas': { lat: 28.124, lng: -15.430 },
};
const dj = (id: string, city_ref: string | null, zone = city_ref) => ({ id, city_ref, zone });
const TODOS = [dj('g', 'Granada'), dj('s1', 'Sevilla'), dj('m', 'Málaga'), dj('s2', 'Sevilla', 'Dos Hermanas')];

describe('páginas de DJ por región', () => {
  it.each(slugs)('%s: titular, fotos existentes y crédito visible', slug => {
    const p = paginaRegion('dj', slug)!;
    const html = renderToStaticMarkup(createElement('div', null,
      createElement(PortadaRegion, { slug, titulo: `Contratar DJ en ${p.ciudad}`, lema: p.lema }),
      createElement(TiraRegion, { slug }), createElement(PideTambien, { slug, onPedir: () => {} }),
      createElement(PropioRegion, { slug, pagina: p }), createElement(CierreRegion, { slug })));
    expect(html).toContain(`Contratar DJ en ${p.ciudad}</h1>`);
    const fotos = new Set([...html.matchAll(/src="(\/images\/[^"]+)"/g)].map(m => m[1]));
    for (const f of fotos) expect(fs.existsSync(`public${f}`), f).toBe(true);
    expect(html.match(/commons\.wikimedia\.org/g)!.length).toBe(fotos.size);
    expect(TEMA_REGION[slug]).toBeTruthy();
  });

  it('las ciudades cercanas son justo las que reciben la solicitud (a menos de 150 km)', () => {
    const conDjs = ['Sevilla', 'Málaga', 'Granada', 'Valencia', 'Castellón', 'Alicante', 'Barcelona', 'Tarragona', 'Madrid', 'Toledo', 'Guadalajara', 'Salamanca', 'A Coruña', 'Ourense', 'Murcia', 'Gijón', 'Las Palmas'];
    for (const slug of slugs.filter(s => !paginaRegion('dj', s)!.regional)) {
      const p = paginaRegion('dj', slug)!;
      const cerca = conDjs.filter(c => c !== p.ciudad && distanciaKm(COORDS[c], COORDS[p.ciudad]) <= RADIO_MAX_KM);
      expect([...p.cerca].sort(), slug).toEqual(cerca.sort());
    }
  });

  it('primero los DJs de la ciudad y el prerender elige los mismos', () => {
    expect(djsDePagina(TODOS, paginaRegion('dj', 'malaga')!).map(p => p.id)).toEqual(['m', 'g']);
    expect(djsDePagina(TODOS, paginaRegion('dj', 'cadiz')!).map(p => p.id)).toEqual(['s1', 's2']);
    for (const slug of slugs) {
      const p = paginaRegion('dj', slug)!;
      expect(inventario.djsDePagina(TODOS, p)).toEqual(djsDePagina(TODOS, p));
    }
  });

  it('Torrejón no tiene DJs propios: enseña los de Madrid y cercanos y entra en Google', () => {
    const t = paginaRegion('dj', 'torrejon-de-ardoz')!;
    const filas = [dj('t', 'Toledo'), dj('m1', 'Madrid'), dj('a', 'Madrid', 'Alcalá de Henares')];
    expect(djsDePagina(filas, t).map(p => p.id)).toEqual(['m1', 'a', 't']);
    expect(inventario.regionIndexable(djsDePagina(filas, t), t)).toBe(true);
  });

  it('una ficha oculta no cuenta en el HTML ni en el sitemap', () => {
    const filas = [dj('m1', 'Madrid'), { ...dj('m2', 'Madrid'), directorio_ok: false }, { ...dj('t', 'Toledo'), directorio_ok: true }];
    expect(inventario.djsDeRegion(filas, paginaRegion('dj', 'madrid')!).map((p: { id: string }) => p.id)).toEqual(['m1', 't']);
  });

  it('sin DJs propios solo se indexa con tres o más cerca', () => {
    const cadiz = paginaRegion('dj', 'cadiz')!;
    expect(inventario.regionIndexable(TODOS.slice(0, 2), cadiz)).toBe(false);
    expect(inventario.regionIndexable(TODOS.slice(0, 3), cadiz)).toBe(true);
  });

  it('con un solo DJ en la ciudad y nadie cerca, la página lo dice y entra en Google', () => {
    for (const [slug, ciudad] of [['gijon', 'Gijón'], ['salamanca', 'Salamanca'], ['laspalmas', 'Las Palmas']]) {
      const p = paginaRegion('dj', slug)!;
      expect(p.intro).toContain(`le llega al DJ de ${ciudad}`);
      expect(p.desc).toMatch(/^DJ en /);
      expect(inventario.regionIndexable(djsDePagina([dj('x', ciudad), ...TODOS], p), p)).toBe(true);
      expect(enlacesRegion(slug)).toEqual([]);
    }
  });

  it('título y descripción caben en Google y no se repiten', () => {
    const ps = slugs.map(s => paginaRegion('dj', s)!);
    for (const p of ps) { expect(p.titulo.length).toBeLessThanOrEqual(60); expect(p.desc.length, p.ciudad).toBeLessThanOrEqual(160); }
    expect(new Set(ps.map(p => p.titulo)).size).toBe(ps.length);
    expect(enlacesRegion('cadiz').some(e => e.slug === 'cadiz')).toBe(false);
    expect(enlacesRegion('valencia').map(e => e.slug)).toEqual(['castellon', 'alicante']);
    // Madrid y Barcelona se están midiendo: sus enlaces no cambian (1 ene 2027).
    expect(enlacesRegion('madrid').map(e => e.slug)).toEqual(['torrejon-de-ardoz', 'alcorcon', 'toledo', 'guadalajara']);
    expect(enlacesRegion('barcelona').map(e => e.slug)).toEqual(['sitges', 'tarragona']);
  });

  it('solo cambia las páginas de DJ', () => {
    expect(paginaRegion('fotografo', 'sevilla')).toBeNull();
    expect(paginaRegion('camareros', 'madrid')).toBeNull();
    expect(paginaRegion('dj', 'bilbao')).toBeNull();
  });
});
