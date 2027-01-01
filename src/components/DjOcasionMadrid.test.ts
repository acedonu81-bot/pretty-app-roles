import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DJ_OCASIONES, esDjOcasion, elegirDjs } from './DjOcasionMadrid';
import { LUCERAL_ID } from '@/lib/podio';
import { ALVANY_ID } from '@/lib/ficha3d';
import { TarjetaEjemplo } from './CumpleVivo';

const textos = (o: (typeof DJ_OCASIONES)[string]) => [
  o.titulo, o.desc, o.h1, o.intro, o.cta, o.tituloMomentos,
  ...o.preguntar.flatMap(x => [x.t, x.d]), ...o.momentos.flatMap(x => [x.t, x.d]),
  ...o.faqs('300-500 €').flatMap(f => [f.q, f.a]), ...o.faqs(null).flatMap(f => [f.q, f.a]),
].join(' | ');

describe('DJ por ocasión (Madrid)', () => {
  it('cubre boda, empresa, fiesta privada y cumpleaños solo para DJ', () => {
    expect(Object.keys(DJ_OCASIONES).sort()).toEqual(['boda', 'comunion', 'cumpleanos', 'evento-empresa', 'fiesta-privada']);
    expect(esDjOcasion('boda', 'dj')).toBe(true);
    expect(esDjOcasion('boda', 'fotografo')).toBe(false);
    expect(esDjOcasion('comunion', 'dj')).toBe(true);
    expect(esDjOcasion('despedida', 'dj')).toBe(false);
  });

  it('respeta las reglas de copy: sin "gratis", "bolo", rayas largas ni emojis', () => {
    for (const o of Object.values(DJ_OCASIONES)) {
      const t = textos(o);
      expect(t).not.toMatch(/gratis|\bbolos?\b|[—–]/i);
      expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });

  it('sin precio real no da cifra', () => {
    for (const o of Object.values(DJ_OCASIONES)) {
      expect(o.faqs(null)[0].a).not.toMatch(/\d+\s*€/);
      expect(o.faqs('300-500 €')[0].a).toContain('300-500 €');
    }
  });

  it('los títulos coinciden con los de prerender-meta.mjs (lo que ve Google)', () => {
    const meta = fs.readFileSync(path.resolve(__dirname, '../../scripts/prerender-meta.mjs'), 'utf8');
    for (const o of Object.values(DJ_OCASIONES)) {
      expect(meta).toContain(`path: '/${o.slug}/contratar-dj'`);
      expect(meta).toContain(`title: '${o.titulo} | XPEAK'`);
      expect(meta).toContain(`desc: '${o.desc}'`);
    }
  });

  it('el prerender inyecta los DJs de Madrid en las mismas ocasiones, menos la boda', () => {
    const pre = fs.readFileSync(path.resolve(__dirname, '../../scripts/prerender-content.mjs'), 'utf8');
    expect(pre).toContain("['evento-empresa', 'fiesta-privada', 'cumpleanos', 'comunion']");
  });

  it('la boda es nacional: ni compite con /contratar-dj/madrid ni enseña solo DJs de Madrid', () => {
    const { titulo, h1, desc } = DJ_OCASIONES.boda;
    for (const t of [titulo, h1, desc]) expect(t).not.toMatch(/madrid/i);
    const pre = fs.readFileSync(path.resolve(__dirname, '../../scripts/prerender-content.mjs'), 'utf8');
    expect(pre).toMatch(/routePath === '\/contratar-dj'\) \|\| routePath === '\/boda\/contratar-dj'/);
  });
});

describe('tarjeta de ejemplo del cumpleaños', () => {
  const pinta = (total: number | null) => renderToStaticMarkup(createElement(TarjetaEjemplo, { total, horas: 3 }));

  it('enseña el total y dice que es un ejemplo', () => {
    const html = pinta(195);
    expect(html).toContain('195 €');
    expect(html).toContain('3 horas');
    expect(html).toContain('Es un ejemplo');
  });

  it('sin tarifas reales no inventa una cifra', () => {
    expect(pinta(null)).not.toContain('€');
  });
});

describe('DJs que enseña la página de Madrid', () => {
  const dj = (id: string, estilos: string[] | null = ['Comercial'], precioHora: number | null = 80) => ({ id, estilos, precioHora });
  const normales = Array.from({ length: 10 }, (_, i) => dj(`p${i + 1}`));

  it('Alvany ya no tiene puesto fijo: sin precio ni estilos va detrás de los que sí tienen', () => {
    const r = elegirDjs([dj(ALVANY_ID, null, null), ...normales] as never);
    expect(r.map(x => x.id)).toEqual(normales.slice(0, 6).map(x => x.id));
  });
  it('Luceral sale como mucho 5º y se enseñan solo 6', () => {
    const r = elegirDjs([...normales, dj(LUCERAL_ID)] as never);
    expect(r).toHaveLength(6);
    expect(r.findIndex(x => x.id === LUCERAL_ID)).toBe(4);
  });
});
