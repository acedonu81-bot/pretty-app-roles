import { readFileSync } from 'node:fs';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import FalloCarga from '@/components/FalloCarga';
import CabeceraArtistaDJ from '@/components/CabeceraArtistaDJ';
import { barraContacto, cabeceraFicha, CLASES_BOTONES, CLASES_DJ, CLASES_HERO } from '../../scripts/cabecera-ficha.mjs';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const base = { rol: 'dj', nombre: 'DJ Prueba', zona: 'Madrid', estilos: ['Techno'], especialidad: null, verificado: false, foto: (n: number) => `https://x.es/f.jpg?width=${n}`, esc };
const clases = (html: string) => new Set([...html.matchAll(/class="([^"]+)"/g)].map(m => m[1]));

describe('cabecera de la ficha en el HTML previo', () => {
  it('la de DJ usa las mismas clases que CabeceraArtistaDJ', () => {
    const { container } = render(<CabeceraArtistaDJ nombre="DJ Prueba" foto="https://x.es/f.jpg" banner="https://x.es/f.jpg" zona="Madrid" estilos={['Techno']} verificado={false} acciones={null} />);
    const deReact = clases(container.innerHTML);
    for (const c of Object.values(CLASES_DJ) as string[]) expect(deReact).toContain(c);
  });

  it('la del resto usa las mismas clases que el hero de PublicProfile', () => {
    const src = readFileSync('src/pages/PublicProfile.tsx', 'utf8');
    for (const c of Object.values(CLASES_HERO) as string[]) expect(src).toContain(`className="${c}"`);
  });

  it('escapa lo que escribe el profesional', () => {
    for (const rol of ['dj', 'mago']) {
      const html = cabeceraFicha({ ...base, rol, nombre: '<script>x</script>', zona: '"><img>', estilos: ['<b>'], especialidad: '<i>' });
      expect(html).not.toMatch(/<script>|"><img>|<b>|<i>/);
    }
  });

  it('sin foto no deja una imagen rota', () => {
    for (const rol of ['dj', 'mago']) expect(cabeceraFicha({ ...base, rol, foto: () => null })).not.toContain('<img');
  });

  it('tiene un solo h1', () => {
    for (const rol of ['dj', 'mago']) expect(cabeceraFicha({ ...base, rol }).match(/<h1/g)).toHaveLength(1);
  });

  it('los botones son los de PublicProfile: mismas clases y todos con quien los atienda', () => {
    const src = readFileSync('src/pages/PublicProfile.tsx', 'utf8');
    for (const c of Object.values(CLASES_BOTONES) as string[]) expect(src).toContain(`"${c}"`);
    const copia = cabeceraFicha(base) + cabeceraFicha({ ...base, rol: 'mago' }) + barraContacto();
    const toques = new Set([...copia.matchAll(/data-toque="([^"]+)"/g)].map(m => m[1]));
    expect([...toques].sort()).toEqual(['compartir', 'escribir', 'evento', 'seguir']);
    for (const t of toques) expect(src.includes(`toque('${t}')`) || src.includes(`data-toque="${t}"`)).toBe(true);
  });

  it('sin foto no hay botones, y el aviso de fallo los quita conservando el hueco', () => {
    for (const rol of ['dj', 'mago']) expect(cabeceraFicha({ ...base, rol, foto: () => null })).not.toContain('<button');
    window.__SSR_HTML__ = { ruta: window.location.pathname, html: cabeceraFicha(base) + barraContacto() };
    const { container } = render(<FalloCarga que="este perfil" />);
    window.__SSR_HTML__ = undefined;
    expect(container.querySelector('[data-toque]')).toBeNull();
    expect(container.querySelector('h1')!.textContent).toBe('DJ Prueba');
    expect(container.querySelector('[style*="height: 42px"], [style*="height:42px"]')).toBeTruthy();
  });
});
