import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BotonComunidad from './BotonComunidad';

let nuevos = 0;
vi.mock('@/hooks/useTablonNuevos', () => ({ useTablonNuevos: () => ({ nuevos, marcarVisto: vi.fn() }) }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));

describe('BotonComunidad', () => {
  it('es un botón que lleva a la Comunidad', () => {
    const ir = vi.fn();
    render(<BotonComunidad onNavigate={ir} />);
    fireEvent.click(screen.getByRole('button', { name: /Comunidad/ }));
    expect(ir).toHaveBeenCalledWith('comunidad');
  });

  it('avisa de cuántos anuncios nuevos hay, y sin nuevos no pone número', () => {
    nuevos = 3;
    const { unmount } = render(<BotonComunidad />);
    expect(screen.getByText('3 nuevos')).toBeTruthy();
    unmount();
    nuevos = 0;
    render(<BotonComunidad />);
    expect(screen.queryByText(/nuevo/)).toBeNull();
  });
});
