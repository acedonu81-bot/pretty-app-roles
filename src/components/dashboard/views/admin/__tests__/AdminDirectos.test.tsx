import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

type Respuesta = { data: unknown; error: { message: string } | null };
const h = vi.hoisted(() => ({
  directos: [] as unknown[], recargar: vi.fn(), rpc: vi.fn(), ok: vi.fn(), mal: vi.fn(),
  pendientes: [] as unknown[], apuntes: [] as unknown[], entrega: 'premium_aplicado' as string, apagarError: null as { message: string } | null,
}));
vi.mock('@/hooks/useDirectoAhora', () => ({ useDirectoAhora: () => ({ directos: h.directos, recargar: h.recargar }) }));
vi.mock('sonner', () => ({ toast: { success: h.ok, error: h.mal } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: async (nombre: string, args?: unknown): Promise<Respuesta> => {
      h.rpc(nombre, args);
      if (nombre === 'admin_regalos_pendientes') return { data: h.pendientes, error: null };
      if (nombre === 'admin_apuntes_directo') return { data: h.apuntes, error: null };
      if (nombre === 'admin_entregar_regalo_directo') return { data: h.entrega, error: null };
      if (nombre === 'admin_apagar_directo') return { data: null, error: h.apagarError };
      if (nombre === 'admin_anular_puntos') return { data: null, error: null };
      return { data: null, error: null };
    },
  },
}));
import AdminDirectos from '../AdminDirectos';

const d = { id: 'p1', user_id: 'u1', display_name: 'DJ Prueba', live_started_at: '2026-12-08T18:00:00Z', live_ends_at: '2026-12-08T20:00:00Z' };
const pend = { profile_id: 'p9', user_id: 'u9', display_name: 'DJ Rey', total: 1000 };
beforeEach(() => { vi.clearAllMocks(); h.directos = [d]; h.pendientes = []; h.apuntes = []; h.entrega = 'premium_aplicado'; h.apagarError = null; });

describe('AdminDirectos', () => {
  it('sin directos ni regalos pendientes no pinta nada', async () => {
    h.directos = [];
    const { container } = render(<AdminDirectos />);
    await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('admin_regalos_pendientes', undefined));
    expect(container.innerHTML).toBe('');
  });
  it('apaga el directo elegido por rpc', async () => {
    render(<AdminDirectos />);
    fireEvent.click(screen.getByText('Apagar directo'));
    await waitFor(() => expect(h.recargar).toHaveBeenCalled());
    expect(h.rpc).toHaveBeenCalledWith('admin_apagar_directo', { p_profile: 'p1' });
    expect(h.ok).toHaveBeenCalled();
  });
  it('si el rpc falla, avisa del fallo', async () => {
    h.apagarError = { message: 'Solo admin' };
    render(<AdminDirectos />);
    fireEvent.click(screen.getByText('Apagar directo'));
    await waitFor(() => expect(h.mal).toHaveBeenCalled());
    expect(h.ok).not.toHaveBeenCalled();
    expect(h.recargar).not.toHaveBeenCalled();
  });
  it('lista los regalos pendientes aunque no haya directos', async () => {
    h.directos = []; h.pendientes = [pend];
    render(<AdminDirectos />);
    expect(await screen.findByText('Regalos pendientes')).toBeTruthy();
    expect(screen.getByText('DJ Rey')).toBeTruthy();
    expect(screen.getByText(/1000/)).toBeTruthy();
    expect(screen.queryByText('Apagar directo')).toBeNull();
  });
  it.each([
    ['ya_premium_aplicar_en_stripe', /Stripe/],
    ['premium_aplicado', /2 meses de Premium/],
    ['descuento_anual', /plan anual/],
  ])('al entregar con resultado %s avisa lo que hay que hacer', async (resultado, texto) => {
    h.pendientes = [pend]; h.entrega = resultado;
    render(<AdminDirectos />);
    fireEvent.click(await screen.findByText('Entregar regalo'));
    await waitFor(() => expect(h.ok).toHaveBeenCalled());
    expect(h.rpc).toHaveBeenCalledWith('admin_entregar_regalo_directo', { p_profile: 'p9' });
    expect(String(h.ok.mock.calls[0][0])).toMatch(texto);
  });

  describe('apuntes de puntos', () => {
    const ap = [
      { id: 'a1', semana: '2026-12-07', puntos: 100, anulado: false, created_at: '2026-12-10T10:00:00Z' },
      { id: 'a2', semana: '2026-11-30', puntos: 100, anulado: true, created_at: '2026-12-03T10:00:00Z' },
    ];
    it('muestra los apuntes del usuario con el estado de anulado', async () => {
      h.directos = []; h.pendientes = [pend]; h.apuntes = ap;
      render(<AdminDirectos />);
      fireEvent.click(await screen.findByText('Ver apuntes'));
      expect(await screen.findByText(/2026-12-07/)).toBeTruthy();
      expect(h.rpc).toHaveBeenCalledWith('admin_apuntes_directo', { p_user: 'u9' });
      expect(screen.getByText(/anulado/i)).toBeTruthy();
      expect(screen.getAllByText('Anular')).toHaveLength(1);
    });
    it('anular llama al rpc con el id del apunte y refresca la lista', async () => {
      h.directos = []; h.pendientes = [pend]; h.apuntes = ap;
      render(<AdminDirectos />);
      fireEvent.click(await screen.findByText('Ver apuntes'));
      fireEvent.click(await screen.findByText('Anular'));
      await waitFor(() => expect(h.rpc).toHaveBeenCalledWith('admin_anular_puntos', { p_apunte: 'a1' }));
      const pendientesAntes = h.rpc.mock.calls.filter(c => c[0] === 'admin_regalos_pendientes').length;
      await waitFor(() => expect(h.ok).toHaveBeenCalled());
      await waitFor(() => expect(h.rpc.mock.calls.filter(c => c[0] === 'admin_regalos_pendientes').length).toBeGreaterThanOrEqual(2));
      expect(pendientesAntes).toBeGreaterThanOrEqual(1);
    });
  });
});
