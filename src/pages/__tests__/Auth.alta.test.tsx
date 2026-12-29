import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

// 28 dic 2026: el alta con correo tiene que funcionar con "Confirm email" encendido
// (como está hoy: avisa de mirar el correo) y apagado (entra directa al panel, y un
// correo que ya tiene cuenta llega como error user_already_exists).
const signUp = vi.hoisted(() => vi.fn());

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      signUp,
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    functions: { invoke: () => Promise.resolve({ data: { ok: true }, error: null }) },
  },
}));
vi.mock('@/components/TurnstileWidget', async () => {
  const { useEffect } = await import('react');
  return { default: ({ onVerify }: { onVerify: (t: string) => void }) => { useEffect(() => { onVerify('tok'); }, []); return null; } };
});
vi.mock('@/components/FichasRealesTira', () => ({ default: () => null }));
vi.mock('@/components/ParticularRequestModalLazy', () => ({ default: () => null }));
vi.mock('@/hooks/useMedirPermanencia', () => ({ useMedirPermanencia: () => {} }));
vi.mock('@/lib/track', () => ({ track: vi.fn(), trackLead: vi.fn(), logSignup: vi.fn(), logLogin: vi.fn(), logAuthFieldTouched: vi.fn() }));
vi.mock('@/pages/Dashboard', () => ({ VISTA_TRAS_LOGIN: 'explorar' }));
vi.mock('@/components/CiudadBuscador', () => ({
  default: (p: Record<string, unknown>) => {
    const elegir = (p.onChange ?? p.onSelect ?? p.setCity) as (c: string) => void;
    return <button type="button" onClick={() => elegir('Madrid')}>elegir-madrid</button>;
  },
}));

import Auth from '@/pages/Auth';

const abrirYEnviar = async () => {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/auth?mode=register']}>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<p>PANEL</p>} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
  fireEvent.change(screen.getByPlaceholderText('Tu nombre profesional'), { target: { value: 'Animaciones Prueba' } });
  fireEvent.click(screen.getByText('elegir-madrid'));
  fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'prueba@example.com' } });
  fireEvent.change(screen.getByPlaceholderText('Contraseña'), { target: { value: 'Prueba-Xp-9281' } });
  fireEvent.click(screen.getByRole('button', { name: /Crear mi cuenta/ }));
  await waitFor(() => expect(signUp).toHaveBeenCalledTimes(1));
};

describe('Auth: alta con correo', () => {
  beforeEach(() => { signUp.mockReset(); });

  it('con la confirmación apagada entra directo al panel', async () => {
    signUp.mockResolvedValue({ data: { user: { id: 'u1', identities: [{}] }, session: { access_token: 'x' } }, error: null });
    await abrirYEnviar();
    expect(await screen.findByText('PANEL')).toBeTruthy();
    expect(screen.queryByText('¡Revisa tu email!')).toBeNull();
  });

  it('un correo con cuenta (user_already_exists) lleva a entrar, no a un error', async () => {
    signUp.mockResolvedValue({ data: { user: null, session: null }, error: Object.assign(new Error('User already registered'), { code: 'user_already_exists' }) });
    await abrirYEnviar();
    expect(await screen.findByText('Ya tienes cuenta con este correo.')).toBeTruthy();
    expect(screen.queryByText('PANEL')).toBeNull();
  });

  it('con la confirmación encendida sigue avisando de mirar el correo', async () => {
    signUp.mockResolvedValue({ data: { user: { id: 'u1', identities: [{}] }, session: null }, error: null });
    await abrirYEnviar();
    expect(await screen.findByText('¡Revisa tu email!')).toBeTruthy();
  });
});
