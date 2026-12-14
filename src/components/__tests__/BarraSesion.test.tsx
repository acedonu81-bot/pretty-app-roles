import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ReproductorConcursoProvider, useReproductorConcurso, type Sesion } from '@/components/concurso/ReproductorConcurso';
import { recordarHearthis } from '@/lib/hearthisDatos';

const Boton = ({ s }: { s: Sesion }) => <button onClick={() => useRep.reproducir(s)}>escuchar</button>;
let useRep: ReturnType<typeof useReproductorConcurso>;
const Espia = () => { useRep = useReproductorConcurso(); return null; };
const pinta = (s: Sesion) => {
  render(<MemoryRouter><ReproductorConcursoProvider><Espia /><Boton s={s} /></ReproductorConcursoProvider></MemoryRouter>);
  fireEvent.click(screen.getByText('escuchar'));
};

describe('barra de sesiones', () => {
  it('una sesión de hearthis suena con audio propio, con nombre, y se puede avanzar', async () => {
    const embed = 'https://hearthis.at/embed/1/';
    recordarHearthis(embed, { stream_url: 'https://hearthis.app/a/b/listen/?s=x', title: 'Live At 3' });
    pinta({ url: 'https://hearthis.at/a/b/', embedSrc: embed, titulo: 'Set 1', autor: 'Ana' });
    expect(await screen.findByText('Ana')).toBeTruthy();
    expect(screen.getByText('Live At 3')).toBeTruthy();
    expect(document.querySelector('iframe')).toBeNull();
    const audio = document.querySelector('audio')!;
    expect(audio.getAttribute('src')).toBe('https://hearthis.app/a/b/listen/?s=x');
    Object.defineProperty(audio, 'duration', { value: 200, configurable: true });
    fireEvent.loadedMetadata(audio);
    fireEvent.change(screen.getByRole('slider', { name: 'Avanzar la sesión' }), { target: { value: '50' } });
    expect(audio.currentTime).toBe(50);
  });

  // En el móvil SoundCloud y Mixcloud ignoran el auto_play de la dirección: hay
  // que mandarles "play" cuando cargan, o hace falta un segundo toque.
  const escuchar = async (url: string, embedSrc?: string) => {
    pinta({ url, embedSrc, titulo: 'Sesión', autor: 'Zulo' });
    await screen.findByText('Zulo');
    const iframe = document.querySelector('iframe')!;
    const enviado = vi.spyOn(iframe.contentWindow!, 'postMessage').mockImplementation(() => {});
    const llega = (origin: string, data: object) => act(() => {
      window.dispatchEvent(new MessageEvent('message', { origin, source: iframe.contentWindow, data: JSON.stringify(data) }));
    });
    const plays = () => enviado.mock.calls.map(c => JSON.parse(c[0] as string)).filter(m => m.method === 'play' || m.data?.methodName === 'play');
    return { iframe, llega, plays };
  };

  it('a SoundCloud se le manda play cuando carga', async () => {
    const { llega, plays } = await escuchar('https://soundcloud.com/a/b');
    llega('https://w.soundcloud.com', { method: 'ready' });
    await waitFor(() => expect(plays()).toHaveLength(1));
  });

  it('a Mixcloud se le manda play una sola vez cuando carga', async () => {
    const { llega, plays } = await escuchar('https://www.mixcloud.com/a/b/', 'https://www.mixcloud.com/widget/iframe/?feed=%2Fa%2Fb%2F');
    const mx = 'https://player-widget.mixcloud.com';
    llega(mx, { type: 'ready', mixcloud: 'playerWidget' });
    llega(mx, { type: 'api', mixcloud: 'playerWidget' });
    llega(mx, { type: 'api', mixcloud: 'playerWidget' });
    expect(plays()).toHaveLength(1);
  });

  it('Mixcloud se carga dentro de la pantalla, invisible y con permiso para sonar tras redirigir', async () => {
    const { iframe } = await escuchar('https://www.mixcloud.com/a/b/', 'https://www.mixcloud.com/widget/iframe/?feed=%2Fa%2Fb%2F');
    expect(iframe.style.left).toBe('0px');
    expect(iframe.style.opacity).toBe('0.01');
    expect(iframe.style.pointerEvents).toBe('none');
    expect(iframe.getAttribute('allow')).toContain('autoplay *');
  });

  it('SoundCloud suena en su reproductor sin verse y manda la barra de XPEAK', async () => {
    pinta({ url: 'https://soundcloud.com/a/b', titulo: 'Sesión techno', autor: 'Zulo' });
    expect(await screen.findByRole('button', { name: /^(Reproducir|Pausar)$/ })).toBeTruthy();
    const iframe = document.querySelector('iframe')!;
    expect(iframe.getAttribute('src')).toContain('w.soundcloud.com/player');
    expect(iframe.style.opacity).toBe('0.01');
  });
});
