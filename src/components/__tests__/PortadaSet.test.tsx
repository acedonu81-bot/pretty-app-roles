import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PortadaSet from '@/components/PortadaSet';

const responde = (body: unknown, ok = true) =>
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok, json: async () => body })));
afterEach(() => vi.unstubAllGlobals());

describe('PortadaSet', () => {
  it('sin carátula propia, trae la de SoundCloud', async () => {
    responde({ thumbnail_url: 'https://i1.sndcdn.com/artworks-a-t500x500.jpg' });
    render(<PortadaSet url="https://soundcloud.com/dj/uno?si=abc" titulo="Uno" numero={1} />);
    await waitFor(() => expect(screen.getByRole('img', { name: 'Portada de Uno' })).toHaveAttribute('src', 'https://i1.sndcdn.com/artworks-a-t500x500.jpg'));
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining(encodeURIComponent('https://soundcloud.com/dj/uno') + '&') );
  });

  it('la carátula subida a XPEAK manda y no se pregunta a SoundCloud', () => {
    responde({});
    render(<PortadaSet url="https://soundcloud.com/dj/dos" titulo="Dos" numero={1} portada="https://x/p.jpg" />);
    expect(screen.getAllByRole('img', { name: 'Portada de Dos' })[0]).toHaveAttribute('src', 'https://x/p.jpg');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('un archivo propio enseña color y ondas', () => {
    responde({});
    render(<PortadaSet url="https://x.supabase.co/storage/a.mp3" titulo="Tres" numero={2} />);
    expect(screen.getByTestId('portada-ondas')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('si SoundCloud falla o solo da su imagen genérica, quedan las ondas', async () => {
    responde({ thumbnail_url: 'https://soundcloud.com/images/fb_placeholder.png' });
    render(<PortadaSet url="https://soundcloud.com/dj/cuatro" titulo="Cuatro" numero={3} />);
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.getByTestId('portada-ondas')).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('trae también la de Mixcloud', async () => {
    responde({ pictures: { large: 'https://thumbnailer.mixcloud.com/m.jpg' } });
    render(<PortadaSet url="https://www.mixcloud.com/dj/cinco/?utm_source=x" titulo="Cinco" numero={1} />);
    await waitFor(() => expect(screen.getByRole('img', { name: 'Portada de Cinco' })).toHaveAttribute('src', 'https://thumbnailer.mixcloud.com/m.jpg'));
    expect(fetch).toHaveBeenCalledWith('https://api.mixcloud.com/dj/cinco/');
  });

  it('trae también la de hearthis', async () => {
    responde({ artwork_url: 'https://img.hearthis.at/h.jpg' });
    render(<PortadaSet url="https://hearthis.at/dj/seis/" titulo="Seis" numero={1} />);
    await waitFor(() => expect(screen.getByRole('img', { name: 'Portada de Seis' })).toHaveAttribute('src', 'https://img.hearthis.at/h.jpg'));
    expect(fetch).toHaveBeenCalledWith('https://api-v2.hearthis.at/dj/seis/');
  });
});
