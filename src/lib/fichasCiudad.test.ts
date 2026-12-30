// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ordenarFichas, profDeFila } from './fichasCiudad';

const fila = (id: string, extra = {}) => ({ user_id: id, display_name: `Dj ${id}`, photo_url: 'x', bio: 'hola', zone: 'Madrid', role: 'dj', subscription_tier: 'free', ...extra });

describe('fichas de las páginas de contratar', () => {
  it('primero quien paga y, dentro de cada grupo, sin bio al final sin tocar el resto del orden', () => {
    const filas = [fila('a', { bio: '' }), fila('b'), fila('c', { subscription_tier: 'starter' }), fila('d'), fila('e', { subscription_tier: 'business', bio: null }), fila('f', { subscription_tier: 'business' })];
    expect(ordenarFichas(filas).map(f => f.user_id)).toEqual(['f', 'e', 'c', 'b', 'd', 'a']);
    expect(filas[0].user_id).toBe('a');
  });

  it('la ficha lleva lo necesario para pintar la ficha 3D sin esperar a la consulta', () => {
    const p = profDeFila(fila('a', { subscription_tier: 'business', ficha3d_url: 'u', ficha3d_foto: 'x', ficha3d_off: false }));
    expect(p).toMatchObject({ id: 'a', slug: 'dj-a', tier: 'business', f3dUrl: 'u', f3dFoto: 'x', f3dOff: false });
  });

  it('el prerender pide a la base de datos esas mismas columnas', () => {
    const pre = fs.readFileSync(path.resolve(__dirname, '../../scripts/prerender-content.mjs'), 'utf8');
    for (const c of ['subscription_tier', 'ficha3d_url', 'ficha3d_foto', 'ficha3d_off', 'hourly_rate', 'genres', 'city_ref']) expect(pre).toMatch(new RegExp(`select=[^&]*\\b${c}\\b`));
  });
});
