import { describe, expect, it } from 'vitest';
import { buscarEn, claves, ordenar, validarCancion, validarNo } from '../../supabase/functions/_shared/cancionesReglas';
import { DE_FIESTA } from '../../supabase/functions/_shared/cancionesFiesta';

const clave = (t: string, a = '') => { const k = claves(t, a); return `${k.t}|${k.a}`; };
describe('canciones', () => {
  it('junta versiones de la misma y no mezcla distintas', () => {
    expect(clave('Dancing Queen (Remastered 2014)', 'ABBA')).toBe(clave('dancing queen', 'Abba'));
    expect(clave('Mon Amour - Remix', 'Zzoilo & Aitana')).toBe(clave('Mon amour', 'zzoilo'));
    expect(clave('Bailando', 'Paradisio')).not.toBe(clave('Bailando', 'Enrique Iglesias'));
    expect(claves("(I Can't Get No) Satisfaction", 'The Rolling Stones').t).toBe('satisfaction');
    expect(claves('(Todo)', '').t).toBe('todo');
  });
  it('rechaza enlaces y vacías, y deja títulos raros', () => {
    for (const titulo of ['', '   ', '¡¡!!', 'http://x.y', 'mira web.com']) expect(validarCancion({ titulo }), titulo).toBeNull();
    for (const titulo of ['24K Magic', 'Y.M.C.A.', 'APT.', '¿Quién?', '東京']) expect(validarCancion({ titulo })?.titulo, titulo).toBe(titulo);
    expect(validarNo(['Reguetón', 'REGUETON', '', 3, null])).toEqual(['Reguetón', '3']);
  });
  it('encuentra con faltas, a medias y por artista', () => {
    const primera = (q: string) => buscarEn(DE_FIESTA, q)[0]?.titulo;
    expect(primera('potra salbaje')).toBe('Potra Salvaje');
    expect(primera('bohemian rapsody')).toBe('Bohemian Rhapsody');
    expect(buscarEn(DE_FIESTA, 'camela').length).toBeGreaterThan(1);
    expect(buscarEn(DE_FIESTA, 'zzzzzz')).toEqual([]);
    expect(buscarEn(DE_FIESTA, '')).toEqual([]);
  });
  it('las imitaciones van al final, salvo que las pidan', () => {
    const l = [{ titulo: 'Berghain (Karaoke)', artista: 'X' }, { titulo: 'Berghain', artista: 'Y' }];
    expect(ordenar([], l, 'berghain')[0].artista).toBe('Y');
    expect(ordenar([], l, 'berghain karaoke')[0].artista).toBe('X');
  });
  it('la lista propia no tiene repetidas ni nada que no se pueda pedir', () => {
    expect(new Set(DE_FIESTA.map(c => clave(c.titulo, c.artista))).size).toBe(DE_FIESTA.length);
    for (const c of DE_FIESTA) expect(validarCancion(c), c.titulo).toEqual(c);
  });
});
