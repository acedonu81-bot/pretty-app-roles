import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import UltimosTrabajos from './UltimosTrabajos';

const fila = { tipo: 'solicitud', servicio: 'dj', lugar: 'Madrid', creado: new Date().toISOString(), detalle: { fecha: 'enero de 2030', quien: 'Ana López ↔ DJ X', musica: 'salsa' } };
beforeEach(() => rpc.mockReset());

describe('UltimosTrabajos', () => {
  it('enseña oficio, ciudad y mes; nunca quién', async () => {
    rpc.mockResolvedValue({ data: [fila], error: null });
    const { container } = render(<UltimosTrabajos conSesion onRegistro={() => {}} />);
    expect(await screen.findByText(/DJ.*Madrid/)).toBeTruthy();
    expect(screen.getByText('enero de 2030')).toBeTruthy();
    expect(rpc).toHaveBeenCalledWith('actividad_reciente_panel_v2');
    expect(container.textContent).not.toMatch(/Ana|salsa/);
  });
  it('sin trabajos no pinta nada', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const { container } = render(<UltimosTrabajos conSesion onRegistro={() => {}} />);
    await waitFor(() => expect(rpc).toHaveBeenCalled());
    expect(container.innerHTML).toBe('');
  });
  it('sin sesión no pide datos: solo invita a entrar', () => {
    const registro = vi.fn();
    render(<UltimosTrabajos conSesion={false} onRegistro={registro} />);
    expect(rpc).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Entrar para verlos/ }));
    expect(registro).toHaveBeenCalled();
  });
});
