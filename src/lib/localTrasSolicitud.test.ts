// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ciudadDelEnlace, esEnMadrid } from './localTrasSolicitud';

const enlace = (d: unknown) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(d))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.firma';

describe('banner de local tras la solicitud', () => {
  it('solo en Madrid', () => {
    expect(esEnMadrid('Madrid')).toBe(true);
    expect(esEnMadrid(' madrid centro')).toBe(true);
    expect(esEnMadrid('Cádiz')).toBe(false);
    expect(esEnMadrid('Madridejos')).toBe(false);
    expect(esEnMadrid(null)).toBe(false);
  });
  it('lee la ciudad del enlace, con tildes', () => {
    expect(ciudadDelEnlace(enlace({ name: 'Íñigo', location: 'Alcalá de Henares' }))).toBe('Alcalá de Henares');
    expect(ciudadDelEnlace(enlace({ location: 'Madrid' }))).toBe('Madrid');
  });
  it('un enlace roto no rompe la página', () => {
    expect(ciudadDelEnlace('zzz')).toBeNull();
    expect(ciudadDelEnlace('')).toBeNull();
    expect(ciudadDelEnlace(enlace({}))).toBeNull();
  });
});
