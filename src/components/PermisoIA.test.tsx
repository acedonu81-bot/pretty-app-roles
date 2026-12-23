import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { hayPermisoIA, pedirPermisoIA } from '@/lib/permisoIA';
import PermisoIA from './PermisoIA';

describe('PermisoIA', () => {
  beforeEach(() => localStorage.clear());

  it('sin permiso no resuelve hasta contestar, y recuerda el sí', async () => {
    render(<PermisoIA />);
    let p!: Promise<boolean>;
    act(() => { p = pedirPermisoIA(); });
    fireEvent.click(screen.getByText('Acepto'));
    expect(await p).toBe(true);
    expect(hayPermisoIA()).toBe(true);
  });

  it('decir que no devuelve false y se puede volver a preguntar', async () => {
    render(<PermisoIA />);
    let p!: Promise<boolean>;
    act(() => { p = pedirPermisoIA(); });
    fireEvent.click(screen.getByText('Ahora no'));
    expect(await p).toBe(false);
    expect(hayPermisoIA()).toBe(false);
  });

  it('frena el selector de fotos de la ficha, no el del chat', () => {
    render(<><PermisoIA /><input data-testid="ficha" type="file" accept="image/*" /><input data-testid="chat" data-sin-ia type="file" accept="image/png" /></>);
    expect(fireEvent.click(screen.getByTestId('chat'))).toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(fireEvent.click(screen.getByTestId('ficha'))).toBe(false);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });
});
