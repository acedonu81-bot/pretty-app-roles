import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// 28 dic 2026: si al confirmar se anula una contraseña anterior, se dice y el botón lleva a
// pedir el enlace de entrada, no al login con una contraseña que ya no vale.
const confirmar = vi.hoisted(() => vi.fn());
vi.mock('@/lib/entrarParticular', () => ({ confirmarSolicitud: confirmar, entrarParticular: vi.fn() }));
vi.mock('@/components/FeedbackWebForm', () => ({ default: () => null }));
vi.mock('@/components/dashboard/views/KomvoBanner', () => ({ default: () => null }));
import SolicitudConfirmada from '@/pages/SolicitudConfirmada';

const Donde = () => { const l = useLocation(); return <p>{l.pathname + l.search}</p>; };
const abrir = (claveAnulada: boolean) => {
  confirmar.mockResolvedValue({ estado: 'ok', enviadas: 3, servicio: 'DJ', acceso: null, ya: false, profesional: null, claveAnulada });
  window.history.replaceState(null, '', '/solicitud-confirmada?t=a.b');
  render(<HelmetProvider><MemoryRouter initialEntries={['/x']}><Routes>
    <Route path="/x" element={<SolicitudConfirmada />} /><Route path="*" element={<Donde />} />
  </Routes></MemoryRouter></HelmetProvider>);
};

describe('SolicitudConfirmada con cuenta anterior', () => {
  beforeEach(() => confirmar.mockReset());
  it('avisa y manda a pedir el enlace', async () => {
    abrir(true);
    expect(await screen.findByText(/su contraseña ha dejado de valer/)).toBeTruthy();
    fireEvent.click(screen.getByText('Ir a mis mensajes'));
    expect(await screen.findByText('/auth?acceso=1')).toBeTruthy();
  });
  it('sin contraseña anulada no dice nada y va a sus mensajes', async () => {
    abrir(false);
    fireEvent.click(await screen.findByText('Ir a mis mensajes'));
    expect(screen.queryByText(/ha dejado de valer/)).toBeNull();
    expect(await screen.findByText('/dashboard?view=messages')).toBeTruthy();
  });
});
