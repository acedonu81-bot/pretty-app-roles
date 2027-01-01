import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn(async () => ({ data: { ok: true }, error: null })) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));

import Responder from './Responder';

// 25 dic 2026: "Cancelar mi solicitud" desde los dos correos al cliente.
describe('Cancelar la solicitud', () => {
  it('pide confirmación antes de cancelar', () => {
    window.history.pushState({}, '', '/responder?r=resuelto&t=abc.def');
    render(<HelmetProvider><Responder /></HelmetProvider>);
    expect(screen.getByText('¿Cancelamos tu solicitud?')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sí, cancelar' })).toBeTruthy();
    expect(screen.queryByText(/Nos cuentas por qué/)).toBeNull();
  });

  it('pregunta el motivo solo cuando ya está cancelada, y lo manda con un toque', async () => {
    window.history.pushState({}, '', '/responder?r=resuelto&t=abc.def');
    render(<HelmetProvider><Responder /></HelmetProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Sí, cancelar' }));
    expect(await screen.findByText('Solicitud cancelada')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Solo estaba probando' }));
    expect(invoke).toHaveBeenLastCalledWith('particular-responder', { body: { t: 'abc.def', accion: 'motivo_cancelar', motivo: 'probando' } });
    expect(screen.getByText('Gracias, nos ayuda a mejorar.')).toBeTruthy();
  });
});
