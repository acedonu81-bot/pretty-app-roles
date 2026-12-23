import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const podio = vi.fn();
vi.mock('@/hooks/usePodioSets', () => ({ usePodioSets: () => podio() }));
vi.mock('@/components/SetFilaArtista', () => ({ default: ({ url }: { url: string }) => <div data-testid="reproductor">{url}</div> }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: {} }));

import PodioCompacto from './PodioCompacto';

const puesto = (n: 1 | 2 | 3) => ({ puesto: n, set_url: `https://set/${n}`, dj_user_id: `dj${n}`, nombre: `DJ ${n}`, foto: null, escuchas: 10 - n, titulo: null, portada: null });

beforeEach(() => podio.mockReturnValue([puesto(1), puesto(2), puesto(3)]));

describe('PodioCompacto', () => {
  it('ordena como un podio: 2, 1, 3', () => {
    render(<PodioCompacto onRegistro={() => {}} />);
    expect(screen.getAllByRole('button').map(b => b.getAttribute('aria-label'))).toEqual(['Escuchar a DJ 2', 'Escuchar a DJ 1', 'Escuchar a DJ 3']);
  });
  it('sin escuchas no pinta nada', () => {
    podio.mockReturnValue([]);
    const { container } = render(<PodioCompacto onRegistro={() => {}} />);
    expect(container.innerHTML).toBe('');
  });
  it('tocar el puesto 1 monta su reproductor', async () => {
    render(<PodioCompacto onRegistro={() => {}} />);
    expect(screen.queryByTestId('reproductor')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar a DJ 1' }));
    expect((await screen.findByTestId('reproductor')).textContent).toBe('https://set/1');
  });
  it('el reproductor se puede cerrar', async () => {
    render(<PodioCompacto onRegistro={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar a DJ 1' }));
    await screen.findByTestId('reproductor');
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar reproductor' }));
    expect(screen.queryByTestId('reproductor')).toBeNull();
  });
});
