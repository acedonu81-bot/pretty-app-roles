// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { fichaAbierta, abiertasPrimero } from '../../scripts/ficha-abierta.mjs';
import { elegirFichaPorSlug } from '@/lib/elegirFicha';

const f = (id: string, display_name: string, role: string, photo_url: string | null) => ({ id, display_name, role, photo_url });

// 28 dic 2026: 415 fichas sin foto, sin oficio o de ejemplo estaban abiertas a Google
// sin estar en el mapa del sitio.
describe('qué fichas ve Google', () => {
  it('abre las que tienen oficio y foto', () => {
    expect(fichaAbierta(f('1', 'DJ Garvil', 'dj', 'https://x/f.jpg'))).toBe(true);
  });
  it('cierra las que no tienen foto o no han elegido oficio', () => {
    expect(fichaAbierta(f('1', 'Goyo', 'dj', null))).toBe(false);
    expect(fichaAbierta(f('1', 'Goyo', 'dj', ''))).toBe(false);
    expect(fichaAbierta(f('1', 'Goyo', 'pending', 'https://x/f.jpg'))).toBe(false);
  });
  // La dirección /p/nombre se la queda la primera: si la vacía iba delante, la buena
  // se quedaba sin su URL y se habría cerrado (caso real: Angel La Esencia).
  it('con dos nombres iguales, la dirección es para la abierta', () => {
    const vacia = f('v', 'DJ Angel', 'pending', null);
    const otra = f('o', 'Otra', 'dj', 'https://x/o.jpg');
    const buena = f('b', 'DJ Angel', 'dj', 'https://x/b.jpg');
    expect(abiertasPrimero([vacia, otra, buena]).map(p => p.id)).toEqual(['o', 'b', 'v']);
  });
});

describe('la app enseña la misma ficha que el HTML', () => {
  const vacia = f('v', 'Mohe Deluxe Show', 'event_manager', null);
  const buena = f('b', 'Mohe Deluxe show', 'dj', 'https://x/b.jpg');
  it('elige la que tiene foto aunque llegue después', () => {
    expect(elegirFichaPorSlug([vacia, buena], 'mohe-deluxe-show')?.id).toBe('b');
  });
  it('si no hay ninguna con foto, la primera; si no existe, nada', () => {
    expect(elegirFichaPorSlug([vacia], 'mohe-deluxe-show')?.id).toBe('v');
    expect(elegirFichaPorSlug([vacia, buena], 'no-existe')).toBeNull();
  });
});
