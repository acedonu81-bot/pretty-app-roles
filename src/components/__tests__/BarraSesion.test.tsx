import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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

  it('SoundCloud suena en su reproductor fuera de la vista y manda la barra de XPEAK', async () => {
    pinta({ url: 'https://soundcloud.com/a/b', titulo: 'Sesión techno', autor: 'Zulo' });
    expect(await screen.findByRole('button', { name: /^(Reproducir|Pausar)$/ })).toBeTruthy();
    const iframe = document.querySelector('iframe')!;
    expect(iframe.getAttribute('src')).toContain('w.soundcloud.com/player');
    expect(iframe.style.left).toBe('-10000px');
  });
});
