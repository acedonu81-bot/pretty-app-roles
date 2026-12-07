import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { directoVigente, enlaceDirectoValido, normalizarEnlaceDirecto, puedeHacerDirecto, DIRECTO_HORAS_MAX } from './directo';

const ahora = Date.parse('2026-11-20T20:00:00Z');
const hace = (h: number) => new Date(ahora - h * 3_600_000).toISOString();

describe('directoVigente', () => {
  it('cuenta si está marcado, con enlace y reciente', () => {
    expect(directoVigente({ is_live: true, stream_url: 'https://twitch.tv/x', live_started_at: hace(1) }, ahora)).toBe(true);
  });
  it('caduca pasadas 8 horas', () => {
    expect(directoVigente({ is_live: true, stream_url: 'https://twitch.tv/x', live_started_at: hace(DIRECTO_HORAS_MAX + 0.1) }, ahora)).toBe(false);
  });
  it('no cuenta sin marca, sin enlace o sin hora de inicio', () => {
    expect(directoVigente({ is_live: false, stream_url: 'https://twitch.tv/x', live_started_at: hace(1) }, ahora)).toBe(false);
    expect(directoVigente({ is_live: true, stream_url: '', live_started_at: hace(1) }, ahora)).toBe(false);
    expect(directoVigente({ is_live: true, stream_url: 'https://twitch.tv/x', live_started_at: null }, ahora)).toBe(false);
    expect(directoVigente({ is_live: true, stream_url: 'https://twitch.tv/x', live_started_at: 'no-fecha' }, ahora)).toBe(false);
  });
});

describe('enlaceDirectoValido', () => {
  it('acepta Twitch y YouTube, con o sin https', () => {
    expect(enlaceDirectoValido('https://www.twitch.tv/djkevin')).toBe(true);
    expect(enlaceDirectoValido('twitch.tv/djkevin')).toBe(true);
    expect(enlaceDirectoValido('https://youtu.be/abc')).toBe(true);
    expect(enlaceDirectoValido('https://www.youtube.com/watch?v=abc')).toBe(true);
    expect(enlaceDirectoValido('https://www.youtube.com/live/abc123')).toBe(true);
  });
  it('acepta el perfil de hearthis y rechaza el panel de emisión', () => {
    expect(enlaceDirectoValido('https://hearthis.at/danieltorrez8/')).toBe(true);
    expect(enlaceDirectoValido('hearthis.at/danieltorrez8')).toBe(true);
    expect(enlaceDirectoValido('https://hearthis.at/live/')).toBe(false);
    expect(enlaceDirectoValido('https://hearthis.at/')).toBe(false);
    expect(enlaceDirectoValido('https://hearthis.at.evil.com/x')).toBe(false);
  });
  it('rechaza otras webs y canal vacío', () => {
    expect(enlaceDirectoValido('https://instagram.com/x')).toBe(false);
    expect(enlaceDirectoValido('https://twitch.tv/')).toBe(false);
    expect(enlaceDirectoValido('https://eviltwitch.tv.example.com/x')).toBe(false);
    expect(enlaceDirectoValido('')).toBe(false);
    expect(enlaceDirectoValido('https://www.youtube.com/@micanal')).toBe(false);
    expect(enlaceDirectoValido('https://www.youtube.com/')).toBe(false);
  });
});

describe('puedeHacerDirecto', () => {
  it('todos los roles profesionales sí, el empresario no', () => {
    for (const r of ['dj', 'staff', 'media', 'catering', 'mago', 'tecnico']) expect(puedeHacerDirecto(r)).toBe(true);
    expect(puedeHacerDirecto('empresario')).toBe(false);
    expect(puedeHacerDirecto(undefined)).toBe(false);
  });
});

describe('enlaceDirectoValido: dominios falsos', () => {
  it('no deja pasar hosts que solo contienen twitch.tv', () => {
    expect(enlaceDirectoValido('https://twitch.tv.evil.com/x')).toBe(false);
    expect(enlaceDirectoValido('https://twitch.tv@evil.com/x')).toBe(false);
    expect(enlaceDirectoValido('https://evil.com/twitch.tv/x')).toBe(false);
    expect(enlaceDirectoValido('https://nottwitch.tv/x')).toBe(false);
  });
});

describe('normalizarEnlaceDirecto', () => {
  it('el panel de emisión de Twitch se convierte en el canal público', () => {
    expect(normalizarEnlaceDirecto('https://dashboard.twitch.tv/u/djkevin/stream-manager')).toBe('https://www.twitch.tv/djkevin');
    expect(normalizarEnlaceDirecto('dashboard.twitch.tv/u/djkevin')).toBe('https://www.twitch.tv/djkevin');
  });
  it('deja igual el resto de enlaces', () => {
    for (const u of ['https://twitch.tv/djkevin', 'hearthis.at/djkevin', 'https://dashboard.twitch.tv/', 'https://dashboard.twitch.tv.evil.com/u/x', '']) expect(normalizarEnlaceDirecto(u)).toBe(u);
  });
});

describe('ficha pública', () => {
  it('el título del directo no usa `profile` antes de declararlo (rompía la ficha, 7 dic 2026)', () => {
    const src = readFileSync('src/pages/PublicProfile.tsx', 'utf8');
    const linea = src.split('\n').find(l => l.includes('const directoCabecera ='));
    expect(linea).toBeTruthy();
    expect(linea).not.toMatch(/\bprofile\b/);
  });
});
