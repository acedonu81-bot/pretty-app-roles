import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// 30 dic 2026: el enlace de "restablecer contraseña" mandaba al panel sin pedir la
// nueva, y si fallaba dejaba en el login sin explicar nada.
const m = vi.hoisted(() => ({
  pendiente: null as unknown, setSession: vi.fn(), updateUser: vi.fn(), pedir: vi.fn(),
  avisar: null as null | ((e: string, s: unknown) => void),
}));
const sesion = { user: { id: 'u1', email: 'prueba@example.com', created_at: '2026-11-10T00:00:00Z' }, access_token: 'a' };

vi.mock('@/integrations/supabase/recuperacion', () => ({
  recuperacionPendiente: () => m.pendiente, cerrarRecuperacion: vi.fn(), pedirRecuperacion: m.pedir,
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      setSession: m.setSession, updateUser: m.updateUser,
      // Ya hay una sesión: es justo lo que antes mandaba al panel.
      getSession: () => Promise.resolve({ data: { session: m.pendiente && (m.pendiente as { tipo: string }).tipo === 'sesion' ? sesion : null } }),
      onAuthStateChange: (f: (e: string, s: unknown) => void) => { m.avisar = f; return { data: { subscription: { unsubscribe: () => {} } } }; },
    },
  },
}));
vi.mock('@/components/TurnstileWidget', async () => {
  const { useEffect } = await import('react');
  return { default: ({ onVerify }: { onVerify: (t: string) => void }) => { useEffect(() => { onVerify('tok'); }, []); return null; } };
});
vi.mock('@/components/PortadaDjs', () => ({ default: () => null }));
vi.mock('@/components/ParticularRequestModalLazy', () => ({ default: () => null }));
vi.mock('@/components/CiudadBuscador', () => ({ default: () => null }));
vi.mock('@/hooks/useMedirPermanencia', () => ({ useMedirPermanencia: () => {} }));
vi.mock('@/lib/track', () => ({ track: vi.fn(), trackLead: vi.fn(), logSignup: vi.fn(), logLogin: vi.fn(), logAuthFieldTouched: vi.fn() }));
vi.mock('@/pages/Dashboard', () => ({ VISTA_TRAS_LOGIN: 'explorar' }));

import Auth from '@/pages/Auth';

const abrir = () => render(
  <HelmetProvider>
    <MemoryRouter initialEntries={['/auth?mode=login&clave=1']}>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/dashboard" element={<p>PANEL</p>} />
      </Routes>
    </MemoryRouter>
  </HelmetProvider>,
);

describe('Auth: enlace de restablecer contraseña', () => {
  beforeEach(() => { vi.clearAllMocks(); m.pendiente = null; window.alert = vi.fn(); });

  it('pide la contraseña nueva, no va al panel, y entra al guardarla', async () => {
    m.pendiente = { tipo: 'sesion', access_token: 'a', refresh_token: 'r' };
    m.setSession.mockImplementation(async () => { m.avisar?.('SIGNED_IN', sesion); return { data: { session: sesion }, error: null }; });
    m.updateUser.mockResolvedValue({ error: null });
    abrir();
    expect(await screen.findByText('Guardar nueva contraseña')).toBeTruthy();
    expect(screen.getByText('Cuenta: prueba@example.com')).toBeTruthy();
    expect(screen.queryByText('PANEL')).toBeNull();
    fireEvent.change(screen.getByPlaceholderText(/Nueva contraseña/), { target: { value: 'Prueba-Xp-9281' } });
    fireEvent.click(screen.getByText('Guardar nueva contraseña'));
    expect(await screen.findByText('PANEL')).toBeTruthy();
    expect(m.updateUser).toHaveBeenCalledWith({ password: 'Prueba-Xp-9281' });
  });

  it('si no se puede abrir, lo dice, aunque haya otra cuenta abierta', async () => {
    m.pendiente = { tipo: 'sesion', access_token: 'a', refresh_token: 'r' };
    m.setSession.mockResolvedValue({ data: { session: null }, error: new Error('500') });
    abrir();
    expect(await screen.findByText('Este enlace ya no sirve')).toBeTruthy();
    expect(screen.queryByText('Guardar nueva contraseña')).toBeNull();
  });

  it('enlace gastado: deja pedir otro ahí mismo', async () => {
    m.pendiente = { tipo: 'gastado' };
    m.pedir.mockResolvedValue({ error: null });
    abrir();
    expect(await screen.findByText('Este enlace ya no sirve')).toBeTruthy();
    fireEvent.change(screen.getAllByPlaceholderText('tu@email.com').at(-1)!, { target: { value: 'prueba@example.com' } });
    fireEvent.click(screen.getByText('Enviar enlace'));
    await waitFor(() => expect(m.pedir).toHaveBeenCalledWith('prueba@example.com', expect.stringContaining('/auth?mode=login&clave=1'), 'tok'));
    expect(await screen.findByText(/Email enviado/)).toBeTruthy();
  });
});
