import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const h = vi.hoisted(() => ({ directos: [] as unknown[], recargar: vi.fn(), update: vi.fn(), eq: vi.fn(), filas: [{ id: 'p1' }] as unknown[], ok: vi.fn(), mal: vi.fn() }));
vi.mock('@/hooks/useDirectoAhora', () => ({ useDirectoAhora: () => ({ directos: h.directos, recargar: h.recargar }) }));
vi.mock('sonner', () => ({ toast: { success: h.ok, error: h.mal } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ update: (v: unknown) => { h.update(v); return { eq: (k: string, id: string) => { h.eq(k, id); return { select: async () => ({ data: h.filas, error: null }) }; } }; } }) } }));
import AdminDirectos from '../AdminDirectos';

const d = { id: 'p1', user_id: 'u1', display_name: 'DJ Prueba', live_started_at: '2026-12-08T18:00:00Z', live_ends_at: '2026-12-08T20:00:00Z' };
beforeEach(() => { vi.clearAllMocks(); h.directos = [d]; h.filas = [{ id: 'p1' }]; });

describe('AdminDirectos', () => {
  it('sin directos no pinta nada', () => {
    h.directos = [];
    expect(render(<AdminDirectos />).container.innerHTML).toBe('');
  });
  it('apaga solo el perfil elegido', async () => {
    render(<AdminDirectos />);
    fireEvent.click(screen.getByText('Apagar directo'));
    await waitFor(() => expect(h.recargar).toHaveBeenCalled());
    expect(h.update).toHaveBeenCalledWith({ is_live: false, live_started_at: null });
    expect(h.eq).toHaveBeenCalledWith('id', 'p1');
    expect(h.ok).toHaveBeenCalled();
  });
  it('si no cambia ninguna fila, avisa del fallo', async () => {
    h.filas = [];
    render(<AdminDirectos />);
    fireEvent.click(screen.getByText('Apagar directo'));
    await waitFor(() => expect(h.mal).toHaveBeenCalled());
    expect(h.ok).not.toHaveBeenCalled();
  });
});
