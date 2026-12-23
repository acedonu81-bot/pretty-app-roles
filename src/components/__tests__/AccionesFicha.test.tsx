import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AccionesFicha, { BotonMiEvento } from '../AccionesFicha';

describe('AccionesFicha', () => {
  it('enseña el precio junto a un único botón que pide presupuesto', () => {
    const pedir = vi.fn();
    render(<AccionesFicha precio={120} texto="Pedir presupuesto" onClick={pedir} />);
    expect(screen.getByText('120 €')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Pedir presupuesto' }));
    expect(pedir).toHaveBeenCalledTimes(1);
  });

  it('sin precio dice que se consulta, no "0 €"', () => {
    render(<AccionesFicha precio={0} texto="Pedir presupuesto" />);
    expect(screen.getByText(/Precio a/)).toBeTruthy();
    expect(screen.queryByText(/0 €/)).toBeNull();
  });

  it('un emergente lleva a su ficha y el perfil de ejemplo no se puede pulsar', () => {
    const { unmount } = render(<AccionesFicha precio={40} texto="Contactar por mensaje" href="/p/ana" />);
    expect(screen.getByRole('link', { name: 'Contactar por mensaje' }).getAttribute('href')).toBe('/p/ana');
    unmount();
    render(<AccionesFicha precio={40} texto="No disponible" desactivado />);
    expect((screen.getByRole('button') as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('BotonMiEvento', () => {
  it('añade una vez y después avisa de que ya está', () => {
    const anadir = vi.fn();
    const { rerender } = render(<BotonMiEvento nombre="SAAD" puesto={false} onClick={anadir} />);
    fireEvent.click(screen.getByRole('button', { name: 'Añadir SAAD a "Mi evento"' }));
    expect(anadir).toHaveBeenCalledTimes(1);
    rerender(<BotonMiEvento nombre="SAAD" puesto onClick={anadir} />);
    const b = screen.getByRole('button', { name: 'SAAD: ya está en tu evento' }) as HTMLButtonElement;
    expect(b.disabled).toBe(true);
  });
});
