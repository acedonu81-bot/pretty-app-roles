import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { BLOG_POSTS } from '@/data/blogPosts';
import regiones from '@/data/regionesDj.json';
import { ROLES_POR_OCASION } from '@/pages/OccasionLanding';
import { CATEGORIES } from '@/pages/CityLanding';
import { ciudadesConOferta } from './ciudadesConOferta';
import { enlacesDeArticulo, guiasDeOficio, oficioDeArticulo, OFICIOS, PAGINAS_OCASION, tieneOferta } from './enlacesOficio';

const app = readFileSync('src/App.tsx', 'utf8');
const todos = BLOG_POSTS.flatMap((p, i) => enlacesDeArticulo(p.slug, i).map(e => ({ de: p.slug, ...e })));

describe('enlaces por oficio', () => {
  it('ninguno lleva a una ciudad sin profesionales ni a una página que no existe', () => {
    for (const { href } of [...todos, ...Object.keys(OFICIOS).flatMap(o => guiasDeOficio(o, 'barcelona'))]) {
      const m = href.match(/^\/contratar-([a-z-]+)\/([a-z-]+)$/);
      // Torrejón es una página propia de regionesDj.json, no una ciudad de la lista.
      if (href === '/contratar-dj/torrejon-de-ardoz') expect(JSON.stringify(regiones.regiones), href).toContain('"torrejon-de-ardoz"');
      else if (m) expect(tieneOferta(m[1], m[2]), href).toBe(true);
      else if (/^\/contratar-/.test(href)) expect(app, href).toContain(`path="${href}"`);
      else if (/^\/blog\//.test(href)) expect(BLOG_POSTS.some(p => p.slug === href), href).toBe(true);
      else if (!PAGINAS_OCASION.includes(href)) expect(app, href).toContain(`"${href}"`);
    }
  });
  it('todo oficio de las páginas de ciudad tiene su página de toda España', () => {
    for (const o of Object.keys(CATEGORIES).filter(x => x !== 'monologos')) expect(app, o).toContain(`path="/contratar-${o}"`);
  });
  it('las páginas por ocasión son las de OccasionLanding', () => {
    for (const p of PAGINAS_OCASION) {
      const [, ocasion, rol] = p.match(/^\/([a-z-]+)\/contratar-(.+)$/)!;
      expect(ROLES_POR_OCASION[ocasion], p).toContain(rol);
    }
  });
  it('cada artículo enlaza sin repetir y nunca a sí mismo', () => {
    for (const p of BLOG_POSTS) {
      const h = enlacesDeArticulo(p.slug, 3).map(e => e.href);
      expect(new Set(h).size, p.slug).toBe(h.length);
      expect(h).not.toContain(p.slug);
    }
  });
  it('todas las ciudades con profesionales de los oficios con artículos reciben enlaces', () => {
    const oficios = new Set(BLOG_POSTS.map(p => oficioDeArticulo(p.slug)).filter(Boolean) as string[]);
    const hrefs = new Set(todos.map(e => e.href));
    for (const o of ['dj', 'fotografo', 'camareros', 'catering', 'grupo-musical']) {
      expect(oficios).toContain(o);
      for (const c of ciudadesConOferta(o)) expect(hrefs, `${o} ${c.slug}`).toContain(`/contratar-${o}/${c.slug}`);
    }
  });
  it('reconoce el oficio aunque el artículo nombre varios', () => {
    expect(oficioDeArticulo('/blog/disco-movil-para-comuniones')).toBe('disco-movil');
    expect(oficioDeArticulo('/blog/dj-bodas-vigo')).toBe('dj');
    expect(oficioDeArticulo('/blog/musica-en-vivo-para-bodas')).toBe('grupo-musical');
    expect(oficioDeArticulo('/blog/tendencias-bodas')).toBeNull();
  });
  it('la ciudad del artículo va la primera si tiene profesionales', () => {
    expect(enlacesDeArticulo('/blog/dj-bodas-vigo')[0].href).toBe('/contratar-dj/vigo');
    expect(enlacesDeArticulo('/blog/dj-bodas-a-coruna')[0].href).toBe('/contratar-dj/coruna');
  });
});
