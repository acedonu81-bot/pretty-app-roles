import { describe, it, expect, afterEach } from 'vitest';
import { BLOG_POSTS } from '@/data/blogPosts';
import { GUIAS_DJ_BODA, GUIAS_FOTOGRAFO_BODA } from '@/data/guiasCiudad';
import { ciudadesConOferta, otrasCiudades, siguientes } from './ciudadesConOferta';
import { datosDePagina } from './datosPagina';
import { hrefOcasion } from '@/pages/CityLanding';

describe('guías de precio por ciudad', () => {
  it('no falta ni sobra ninguna respecto al blog', () => {
    for (const [prefijo, guias] of [['/blog/dj-bodas-', GUIAS_DJ_BODA], ['/blog/fotografo-boda-', GUIAS_FOTOGRAFO_BODA]] as const) {
      const enBlog = BLOG_POSTS.filter(p => p.slug.startsWith(prefijo)).map(p => p.slug.slice(prefijo.length)).sort();
      expect(guias.map(([s]) => s).sort()).toEqual(enBlog);
    }
  });
});

describe('enlaces en anillo', () => {
  it('todos los elementos reciben los mismos enlaces y nadie se enlaza a sí mismo', () => {
    const lista = Array.from({ length: 11 }, (_, i) => i);
    const recibidos = new Map<number, number>();
    lista.forEach(i => {
      const s = siguientes(lista, i, 4);
      expect(s).toHaveLength(4);
      expect(s).not.toContain(i);
      s.forEach(x => recibidos.set(x, (recibidos.get(x) ?? 0) + 1));
    });
    expect([...recibidos.values()]).toEqual(Array(11).fill(4));
  });

  it('con pocas o ninguna no repite ni falla', () => {
    expect(siguientes(['a', 'b'], 0, 8)).toEqual(['b']);
    expect(siguientes(['a'], 0, 8)).toEqual([]);
    expect(siguientes([], -1, 8)).toEqual([]);
    expect(siguientes(['a', 'b', 'c'], -1, 2)).toEqual(['a', 'b']);
  });

  it('las otras ciudades salen de la lista con oferta y excluyen la actual', () => {
    const slugs = ciudadesConOferta('dj').map(c => c.slug);
    expect(slugs).toContain('madrid');
    const otras = otrasCiudades('dj', 'madrid').map(c => c.slug);
    expect(otras).not.toContain('madrid');
    otras.forEach(s => expect(slugs).toContain(s));
    expect(otrasCiudades('oficio-inventado', 'madrid')).toEqual([]);
  });
});

describe('hrefOcasion', () => {
  it('en Madrid la boda se queda en la propia página y el resto va a la suya', () => {
    expect(hrefOcasion('/boda/contratar-dj', 'Madrid')).toBe('#bodas');
    expect(hrefOcasion('/cumpleanos/contratar-dj', 'Madrid')).toBe('/cumpleanos/contratar-dj');
  });
  it('Barcelona solo enlaza las que existen y las demás ciudades ninguna', () => {
    expect(hrefOcasion('/cumpleanos/contratar-dj', 'Barcelona')).toBe('/cumpleanos/contratar-dj/barcelona');
    expect(hrefOcasion('/boda/contratar-dj', 'Barcelona')).toBe('/blog/dj-bodas-barcelona');
    expect(hrefOcasion('/evento-empresa/contratar-dj', 'Barcelona')).toBeUndefined();
    expect(hrefOcasion('/boda/contratar-dj', 'Sevilla')).toBeUndefined();
    expect(hrefOcasion('/cumpleanos/contratar-dj', 'Sevilla')).toBeUndefined();
  });
});

describe('datosDePagina', () => {
  afterEach(() => { delete window.__DATOS_PAGINA__; window.history.replaceState({}, '', '/'); });
  const profs = [{ id: '1' }] as never;

  it('solo valen para la dirección con la que se abrió la página', () => {
    window.__DATOS_PAGINA__ = { ruta: '/contratar-dj/madrid', profs };
    window.history.replaceState({}, '', '/contratar-dj/madrid');
    expect(datosDePagina()?.profs).toHaveLength(1);
    window.history.replaceState({}, '', '/contratar-dj/sevilla');
    expect(datosDePagina()).toBeUndefined();
  });
  it('sin datos o con la lista vacía no devuelve nada', () => {
    expect(datosDePagina()).toBeUndefined();
    window.__DATOS_PAGINA__ = { ruta: '', profs: [] };
    expect(datosDePagina()).toBeUndefined();
  });
});
