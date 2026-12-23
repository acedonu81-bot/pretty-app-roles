import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const perfil = { current: {} as any };
const uid = { current: 'dj-nuevo' };
const guardadoDb = { current: { ficha3d_url: null, ficha3d_foto: null, ficha3d_off: false } as any };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: uid.current } }) }));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => perfil.current }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: guardadoDb.current }) }) }) }),
    storage: { from: () => ({}) },
  },
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import Ficha3dPropia from './Ficha3dPropia';

const base = { profileId: 'p1', role: 'dj', roles: ['dj'], subscription_tier: 'business', photo_url: 'https://x/audio-sessions/dj-nuevo/photo-1.jpg', display_name: 'DJ Nuevo' };

describe('Ficha3dPropia', () => {
  beforeEach(() => { perfil.current = { ...base }; uid.current = 'dj-nuevo'; guardadoDb.current = { ficha3d_url: null, ficha3d_foto: null, ficha3d_off: false }; });
  it('DJ Premium con foto: ofrece crear su ficha 3D', () => {
    render(<Ficha3dPropia />);
    expect(screen.getByText('Tu ficha 3D')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Crear mi ficha 3D' })).toBeTruthy();
  });
  it('plan Profesional: no aparece', () => {
    perfil.current = { ...base, subscription_tier: 'starter' };
    const { container } = render(<Ficha3dPropia />);
    expect(container.textContent).toBe('');
  });
  it('sin foto: no aparece', () => {
    perfil.current = { ...base, photo_url: null };
    const { container } = render(<Ficha3dPropia />);
    expect(container.textContent).toBe('');
  });
  it('no es DJ: no aparece', () => {
    perfil.current = { ...base, role: 'mago', roles: ['mago'] };
    const { container } = render(<Ficha3dPropia />);
    expect(container.textContent).toBe('');
  });
  it('recorte hecho por XPEAK (Alvany): tiene interruptor y está activada, sin botón de crear', async () => {
    uid.current = 'f131e147-b001-47d6-b2ca-7ad28badac20';
    perfil.current = { ...base, photo_url: 'https://x/audio-sessions/f131/photo-1796055091481-FCF81BC1-858A-4DC8-86DA-D72F00B0F30B.jpg' };
    render(<Ficha3dPropia />);
    const sw = await screen.findByRole('switch');
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Crear mi ficha 3D' })).toBeNull();
  });
  it('desactivada: el interruptor lo refleja', async () => {
    uid.current = 'f131e147-b001-47d6-b2ca-7ad28badac20';
    guardadoDb.current = { ficha3d_url: null, ficha3d_foto: null, ficha3d_off: true };
    perfil.current = { ...base, photo_url: 'https://x/audio-sessions/f131/photo-1796055091481-FCF81BC1-858A-4DC8-86DA-D72F00B0F30B.jpg' };
    render(<Ficha3dPropia />);
    await screen.findByText('Desactivada');
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('false');
  });
});
