import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HeroDirecto from './HeroDirecto';

vi.mock('./DirectoPlayer', () => ({ default: () => <div data-testid="player" /> }));

const directo = {
  id: 'p1', user_id: 'u1', display_name: 'Alvany Music', role: 'dj', zone: 'Madrid', photo_url: null,
  stream_title: null, stream_url: 'https://twitch.tv/alvany', live_started_at: '2026-12-16T20:00:00Z', live_ends_at: '2026-12-16T23:00:00Z',
};

afterEach(() => vi.useRealTimers());

describe('HeroDirecto', () => {
  it('pinta el titular, los botones y monta el reproductor tras el primer pintado', () => {
    vi.useFakeTimers();
    const onPedir = vi.fn();
    render(<MemoryRouter><HeroDirecto directo={directo} onPedir={onPedir} /></MemoryRouter>);
    expect(screen.getAllByText(/en directo/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Alvany Music pincha en vivo ahora mismo/)).toBeTruthy();
    expect(screen.queryByTestId('player')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Pedir presupuesto/ }));
    expect(onPedir).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('link', { name: /Ver su perfil/ }).getAttribute('href')).toBe('/p/u1');
    expect(screen.getByRole('link', { name: /Activar sonido/ })).toBeTruthy();
    act(() => { vi.advanceTimersByTime(3000); });
    expect(screen.getByTestId('player')).toBeTruthy();
  });
  it('un rol que no es DJ usa un texto neutro', () => {
    render(<MemoryRouter><HeroDirecto directo={{ ...directo, role: 'fotografo' }} onPedir={() => {}} /></MemoryRouter>);
    expect(screen.getByText(/Alvany Music está en directo ahora mismo/)).toBeTruthy();
  });
});
