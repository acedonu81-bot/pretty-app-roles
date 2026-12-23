import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { directoVigente, enlaceDirectoValido, normalizarEnlaceDirecto, puedeHacerDirecto, finDirecto, subirEnDirecto, elegirDirectoPortada } from './directo';
import { fijarDestacadosDj, LUCERAL_ID } from './podio';
import { GANADOR_CONCURSO_ID } from './concursoMadrid';

const ahora = Date.parse('2026-11-20T20:00:00Z');
const hace = (h: number) => new Date(ahora - h * 3_600_000).toISOString();

describe('directoVigente', () => {
  const p = { is_live: true, stream_url: 'https://twitch.tv/x', live_ends_at: hace(-1) };
  it('cuenta si está marcado, con enlace y sin cumplir su hora', () => {
    expect(directoVigente(p, ahora)).toBe(true);
  });
  it('se apaga al llegar la hora de fin', () => {
    expect(directoVigente({ ...p, live_ends_at: hace(0) }, ahora)).toBe(false);
    expect(directoVigente({ ...p, live_ends_at: hace(1) }, ahora)).toBe(false);
  });
  it('no cuenta sin marca, sin enlace o sin hora de fin', () => {
    expect(directoVigente({ ...p, is_live: false }, ahora)).toBe(false);
    expect(directoVigente({ ...p, stream_url: '' }, ahora)).toBe(false);
    expect(directoVigente({ ...p, live_ends_at: null }, ahora)).toBe(false);
    expect(directoVigente({ ...p, live_ends_at: 'no-fecha' }, ahora)).toBe(false);
  });
});

describe('finDirecto', () => {
  it('suma las horas elegidas y alarga desde la hora de fin', () => {
    expect(finDirecto(2, ahora, ahora)).toBe(hace(-2));
    expect(finDirecto(1, hace(-0.5), ahora)).toBe(hace(-1.5));
  });
  it('nunca pasa de 4 horas desde ahora', () => {
    expect(finDirecto(1, hace(-3.5), ahora)).toBe(hace(-4));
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

describe('enlaces que se copian del sitio equivocado', () => {
  it('del panel o la ventana aparte se saca el canal o el vídeo', () => {
    expect(normalizarEnlaceDirecto('https://www.twitch.tv/popout/alvany/chat')).toBe('https://www.twitch.tv/alvany');
    expect(normalizarEnlaceDirecto('https://www.twitch.tv/moderator/alvany')).toBe('https://www.twitch.tv/alvany');
    expect(normalizarEnlaceDirecto('https://player.twitch.tv/?channel=alvany&parent=x')).toBe('https://www.twitch.tv/alvany');
    expect(normalizarEnlaceDirecto('https://studio.youtube.com/video/dQw4w9WgXcQ/livestreaming')).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });
  it('rechaza páginas de Twitch que no son un canal en directo', () => {
    for (const u of ['https://www.twitch.tv/videos/123456789', 'https://twitch.tv/directory', 'https://www.twitch.tv/settings/profile', 'https://clips.twitch.tv/AlgoRaro', 'https://www.twitch.tv/alvany/clip/Raro']) {
      expect(enlaceDirectoValido(u), u).toBe(false);
    }
    expect(enlaceDirectoValido('https://m.twitch.tv/alvany?sr=a')).toBe(true);
  });
});

describe('subirEnDirecto', () => {
  const ids = Array.from({ length: 15 }, (_, i) => `p${i + 1}`);
  const idDe = (x: string) => x;
  it('uno en directo en la posición 12 pasa a la 4.ª y el resto conserva su orden', () => {
    const r = subirEnDirecto(ids, idDe, new Set(['p12']));
    expect(r.indexOf('p12')).toBe(3);
    expect(r.filter(x => x !== 'p12')).toEqual(ids.filter(x => x !== 'p12'));
  });
  it('si ya está 2.º se queda 2.º', () => {
    expect(subirEnDirecto(ids, idDe, new Set(['p2'])).indexOf('p2')).toBe(1);
  });
  it('varios en directo ocupan 4.º y 5.º', () => {
    const r = subirEnDirecto(ids, idDe, new Set(['p10', 'p12']));
    expect(r.slice(3, 5).sort()).toEqual(['p10', 'p12']);
  });
  it('sin nadie en directo devuelve la misma lista', () => {
    expect(subirEnDirecto(ids, idDe, new Set())).toBe(ids);
    expect(subirEnDirecto(ids, idDe, new Set(['nadie']))).toBe(ids);
  });
  it('compuesto con fijarDestacadosDj: el ganador y Luceral bajan un puesto mientras dura', () => {
    const base = fijarDestacadosDj(
      [...Array.from({ length: 3 }, (_, i) => `a${i}`), 'x', GANADOR_CONCURSO_ID, LUCERAL_ID, ...Array.from({ length: 10 }, (_, i) => `b${i}`), 'vivo'],
      idDe,
    );
    expect(base.indexOf(GANADOR_CONCURSO_ID)).toBe(3);
    expect(base.indexOf(LUCERAL_ID)).toBe(4);
    const r = subirEnDirecto(base, idDe, new Set(['vivo']));
    expect(r.indexOf('vivo')).toBe(3);
    expect(r.indexOf(GANADOR_CONCURSO_ID)).toBe(4);
    expect(r.indexOf(LUCERAL_ID)).toBe(5);
    expect(subirEnDirecto(base, idDe, new Set())).toEqual(base);
  });
});

describe('elegirDirectoPortada', () => {
  const d = (user_id: string, stream_url: string, live_started_at: string) => ({
    id: user_id, user_id, display_name: user_id, role: 'dj', zone: null, photo_url: null, stream_title: null,
    stream_url, live_started_at, live_ends_at: '2026-12-16T23:00:00Z',
  });
  const tw1 = d('a', 'https://twitch.tv/a', '2026-12-16T20:00:00Z');
  const yt = d('b', 'https://www.youtube.com/watch?v=abcdefghijk', '2026-12-16T19:00:00Z');
  const hh = d('h', 'https://hearthis.at/canal', '2026-12-16T18:00:00Z');
  it('ignora Hearthis', () => {
    expect(elegirDirectoPortada([hh], { h: 99 })).toBeNull();
    expect(elegirDirectoPortada([hh, tw1], { h: 99 })?.user_id).toBe('a');
  });
  it('gana el de mas espectadores', () => {
    expect(elegirDirectoPortada([tw1, yt], { a: 5, b: 2 })?.user_id).toBe('a');
    expect(elegirDirectoPortada([tw1, yt], { a: 1, b: 2 })?.user_id).toBe('b');
  });
  it('empate: el que empezo antes', () => {
    expect(elegirDirectoPortada([tw1, yt], {})?.user_id).toBe('b');
  });
  it('vacio: null', () => {
    expect(elegirDirectoPortada([], {})).toBeNull();
  });
});
