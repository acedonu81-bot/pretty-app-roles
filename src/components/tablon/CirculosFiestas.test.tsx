import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { Anuncio } from '@/lib/tablon';
import CirculosFiestas from './CirculosFiestas';

const fiesta = (n: number) => ({ id: `e${n}`, autor_id: `u${n}`, autor_nombre: `Sala ${n}`, autor_foto: null }) as Anuncio;

describe('CirculosFiestas', () => {
  it('sin eventos enseña cinco huecos; cada evento real quita uno', () => {
    const { unmount } = render(<CirculosFiestas fiestas={[]} onPublicar={vi.fn()} onIr={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(6);
    unmount();
    render(<CirculosFiestas fiestas={[fiesta(1), fiesta(2)]} onPublicar={vi.fn()} onIr={vi.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(6);
    expect(screen.queryByText('Tu show cooking')).toBeNull();
  });

  it('el nombre escrito en la vista previa llega a publicar', () => {
    const onPublicar = vi.fn();
    render(<CirculosFiestas fiestas={[]} onPublicar={onPublicar} onIr={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Tu sesión' }));
    fireEvent.change(screen.getByLabelText('Escribe el nombre de tu evento'), { target: { value: 'Noche de house' } });
    expect(screen.getByRole('heading', { name: 'Noche de house' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Publicar el mío' }));
    expect(onPublicar).toHaveBeenCalledWith('Noche de house');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
