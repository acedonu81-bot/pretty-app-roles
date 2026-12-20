export type ProductionType = 'spotify' | 'apple_music' | 'youtube' | 'soundcloud' | 'mixcloud' | 'deezer' | 'bandcamp' | 'beatport' | 'traxsource' | 'patreon';

export const PRODUCTION_PLATFORM_LABEL: Record<ProductionType, string> = {
  spotify: 'Spotify',
  apple_music: 'Apple Music',
  youtube: 'YouTube',
  soundcloud: 'SoundCloud',
  mixcloud: 'Mixcloud',
  deezer: 'Deezer',
  bandcamp: 'Bandcamp',
  beatport: 'Beatport',
  traxsource: 'Traxsource',
  patreon: 'Patreon',
};

function hostMatches(hostname: string, domain: string): boolean {
  const h = hostname.toLowerCase().replace(/\.$/, '');
  return h === domain || h.endsWith('.' + domain);
}

export function detectProductionType(raw: string): ProductionType | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const h = u.hostname.toLowerCase();
  if (h === 'open.spotify.com') return 'spotify';
  if (h === 'music.apple.com') return 'apple_music';
  if (hostMatches(h, 'youtube.com') || h === 'youtu.be') return 'youtube';
  if (hostMatches(h, 'soundcloud.com')) return 'soundcloud';
  if (hostMatches(h, 'mixcloud.com')) return 'mixcloud';
  if (hostMatches(h, 'deezer.com')) return 'deezer';
  if (hostMatches(h, 'bandcamp.com')) return 'bandcamp';
  if (hostMatches(h, 'beatport.com')) return 'beatport';
  if (hostMatches(h, 'traxsource.com')) return 'traxsource';
  if (hostMatches(h, 'patreon.com')) return 'patreon';
  return null;
}

// Embed oficial para Spotify, Apple Music, YouTube, SoundCloud, Mixcloud, Deezer y Beatport (probados en el
// navegador el 20 dic 2026). Bandcamp necesita un ID interno que no está en el link (habría que leerlo de su
// página desde el servidor); Traxsource y Patreon no tienen reproductor incrustable: se muestran como enlace.
export function buildProductionEmbedSrc(url: string, type: ProductionType): string | null {
  if (type === 'spotify') {
    try {
      const u = new URL(url);
      const path = u.pathname.replace(/^\/(intl-[a-z-]+\/)?/, '/');
      return `https://open.spotify.com/embed${path}`;
    } catch {
      return null;
    }
  }
  if (type === 'apple_music') {
    try {
      const u = new URL(url);
      return `https://embed.music.apple.com${u.pathname}${u.search}`;
    } catch {
      return null;
    }
  }
  if (type === 'youtube') {
    try {
      const u = new URL(url);
      let id = u.searchParams.get('v');
      if (!id && u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
      if (!id) id = u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]+)/)?.[1] ?? null;
      if (!id) return null;
      return `https://www.youtube.com/embed/${id}`;
    } catch {
      return null;
    }
  }
  if (type === 'soundcloud') {
    // Los enlaces cortos on.soundcloud.com no los acepta el widget: se quedan como enlace.
    if (new URL(url).hostname === 'on.soundcloud.com') return null;
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23D4AF37&visual=false&show_artwork=false&auto_play=false&hide_related=true&show_comments=false`;
  }
  if (type === 'mixcloud') {
    try {
      const feed = new URL(url).pathname;
      return feed.length > 1 ? `https://www.mixcloud.com/widget/iframe/?hide_cover=1&feed=${encodeURIComponent(feed)}` : null;
    } catch { return null; }
  }
  if (type === 'deezer') {
    try {
      const m = new URL(url).pathname.match(/\/(track|album|playlist)\/(\d+)/);
      return m ? `https://widget.deezer.com/widget/light/${m[1]}/${m[2]}?tracklist=false` : null;
    } catch { return null; }
  }
  if (type === 'beatport') {
    try {
      // /es/release/slug/5689613 · /track/slug/17913133: el ID numérico va al final de la ruta.
      const m = new URL(url).pathname.match(/\/(release|track)\/[^/]+\/(\d+)/);
      return m ? `https://embed.beatport.com/?id=${m[2]}&type=${m[1]}` : null;
    } catch { return null; }
  }
  return null;
}

/** Alto recomendado del iframe de cada plataforma en las tarjetas del perfil (px). */
export const productionEmbedHeight = (type: ProductionType): number =>
  ({ youtube: 180, apple_music: 175, beatport: 162, soundcloud: 166, mixcloud: 120, deezer: 150, spotify: 152 } as Partial<Record<ProductionType, number>>)[type] ?? 152;
