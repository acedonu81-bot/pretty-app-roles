import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));

import Responder from './Responder';

// 25 dic 2026: "Cancelar mi solicitud" desde los dos correos al cliente.
describe('Cancelar la solicitud', () => {
  it('pide confirmación antes de cancelar', () => {
    window.history.pushState({}, '', '/responder?r=resuelto&t=abc.def');
    render(<HelmetProvider><Responder /></HelmetProvider>);
    expect(screen.getByText('¿Cancelamos tu solicitud?')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sí, cancelar' })).toBeTruthy();
  });
});
