import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const perfil = { current: {} as any };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'dj-nuevo' } }) }));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => perfil.current }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { ficha3d_url: null, ficha3d_foto: null } }) }) }) }),
    storage: { from: () => ({}) },
  },
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import Ficha3dPropia from './Ficha3dPropia';

const base = { profileId: 'p1', role: 'dj', roles: ['dj'], subscription_tier: 'business', photo_url: 'https://x/audio-sessions/dj-nuevo/photo-1.jpg', display_name: 'DJ Nuevo' };

describe('Ficha3dPropia', () => {
  beforeEach(() => { perfil.current = { ...base }; });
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
});
