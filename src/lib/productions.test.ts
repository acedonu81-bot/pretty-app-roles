// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { detectProductionType, buildProductionEmbedSrc } from './productions';

const embed = (u: string) => { const t = detectProductionType(u); return t ? buildProductionEmbedSrc(u, t) : undefined; };

describe('producciones: plataformas y embeds', () => {
  it('detecta cada plataforma', () => {
    expect(detectProductionType('https://soundcloud.com/forss/flickermood')).toBe('soundcloud');
    expect(detectProductionType('https://www.mixcloud.com/spartacus/party-time/')).toBe('mixcloud');
    expect(detectProductionType('https://www.deezer.com/es/track/3135556')).toBe('deezer');
    expect(detectProductionType('https://www.traxsource.com/title/1/x')).toBe('traxsource');
    expect(detectProductionType('https://evil.com/?u=soundcloud.com')).toBeNull();
    expect(detectProductionType('https://notsoundcloud.com/x')).toBeNull();
  });
  it('Beatport: release y track con idioma', () => {
    expect(embed('https://www.beatport.com/es/release/music-2000/5689613')).toBe('https://embed.beatport.com/?id=5689613&type=release');
    expect(embed('https://www.beatport.com/track/supernova/17913133')).toBe('https://embed.beatport.com/?id=17913133&type=track');
    expect(embed('https://www.beatport.com/es/artist/dj-vizard/123')).toBeNull();
  });
  it('SoundCloud, Mixcloud, Deezer', () => {
    expect(embed('https://soundcloud.com/forss/flickermood')).toContain('https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Fforss%2Fflickermood');
    expect(embed('https://on.soundcloud.com/abc123')).toBeNull();
    expect(embed('https://www.mixcloud.com/spartacus/party-time/')).toContain('feed=%2Fspartacus%2Fparty-time%2F');
    expect(embed('https://www.deezer.com/es/album/302127')).toBe('https://widget.deezer.com/widget/light/album/302127?tracklist=false');
  });
  it('Traxsource, Bandcamp y Patreon siguen siendo enlace', () => {
    expect(embed('https://www.traxsource.com/title/1/x')).toBeNull();
    expect(embed('https://djsakeofficial.bandcamp.com/track/x')).toBeNull();
  });
  it('YouTube: shorts y youtu.be', () => {
    expect(embed('https://www.youtube.com/shorts/hglj_AvDc44')).toBe('https://www.youtube.com/embed/hglj_AvDc44');
    expect(embed('https://youtu.be/4Gv9XV4fbqA?si=x')).toBe('https://www.youtube.com/embed/4Gv9XV4fbqA');
  });
});
