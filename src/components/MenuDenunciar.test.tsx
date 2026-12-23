import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const m = vi.hoisted(() => ({ insert: vi.fn(), user: { id: 'yo' } as { id: string } | null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (t: string) => ({ insert: (f: unknown) => m.insert(t, f) }) } }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: m.user }) }));
import MenuDenunciar from './MenuDenunciar';

const pintar = (p: Partial<Parameters<typeof MenuDenunciar>[0]> = {}) => render(
  <MenuDenunciar tipo="profile" contentId="otro" userId="otro" nombre="Ana" {...p} />);

describe('MenuDenunciar', () => {
  beforeEach(() => { m.insert.mockReset().mockResolvedValue({ error: null }); m.user = { id: 'yo' }; });

  it('guarda la denuncia con su motivo', async () => {
    pintar();
    fireEvent.click(screen.getByLabelText('Denunciar o bloquear a Ana'));
    fireEvent.click(screen.getByText('Spam o estafa'));
    await waitFor(() => expect(m.insert).toHaveBeenCalledWith('content_reports', {
      reporter_id: 'yo', content_type: 'profile', content_id: 'otro', reported_user_id: 'otro', reason: 'Spam o estafa' }));
  });

  it('bloquea solo tras confirmar', async () => {
    const onBloqueado = vi.fn();
    pintar({ onBloqueado });
    fireEvent.click(screen.getByLabelText('Denunciar o bloquear a Ana'));
    fireEvent.click(screen.getByText('Bloquear a Ana'));
    expect(m.insert).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Sí, bloquear'));
    await waitFor(() => expect(onBloqueado).toHaveBeenCalled());
    expect(m.insert).toHaveBeenCalledWith('blocked_users', { blocker_id: 'yo', blocked_id: 'otro' });
  });

  it('no sale en lo propio, y en un anónimo no ofrece bloquear', () => {
    const { container, unmount } = pintar({ userId: 'yo' });
    expect(container.innerHTML).toBe('');
    unmount();
    pintar({ userId: null, tipo: 'comentario' });
    fireEvent.click(screen.getByLabelText('Denunciar o bloquear a Ana'));
    expect(screen.queryByText('Bloquear a Ana')).toBeNull();
  });
});
