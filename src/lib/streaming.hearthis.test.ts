// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest';
import { parseStreamUrl, resolveHearthisTrack } from './streaming';

afterEach(() => vi.unstubAllGlobals());

describe('listas de hearthis (/set/)', () => {
  it('un enlace de lista pone su primera canción', async () => {
    const fetchFalso = vi.fn(async (u: string) => ({
      ok: true,
      json: async () => (u === 'https://api-v2.hearthis.at/set/554732-11570768/' ? [{ id: '14609575' }] : []),
    }));
    vi.stubGlobal('fetch', fetchFalso);
    const p = parseStreamUrl('https://hearthis.at/guillermo/set/554732-11570768/')!;
    expect(await resolveHearthisTrack(p._hearthisUser!, p._hearthisSlug!)).toBe('https://hearthis.at/embed/14609575/');
  });
});
