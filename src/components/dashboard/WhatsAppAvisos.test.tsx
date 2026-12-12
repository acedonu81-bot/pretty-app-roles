import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import WhatsAppAvisos from './WhatsAppAvisos';

const bd = vi.hoisted(() => ({ fila: null as any, upsert: vi.fn() }));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: bd.fila }) }) }),
      upsert: bd.upsert,
    }),
  },
}));

describe('WhatsAppAvisos', () => {
  beforeEach(() => {
    bd.fila = null;
    bd.upsert.mockReset().mockResolvedValue({ error: null });
  });

  it('sin Premium deja guardar el número con su consentimiento y avisa de que no llegan aún', async () => {
    render(<WhatsAppAvisos userId="u1" tier="starter" />);
    expect(screen.getByText(/empiezan cuando tengas Premium/i)).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText(/Tu móvil/), { target: { value: '612 345 678' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Guardar mi número' }));
    await waitFor(() => expect(bd.upsert).toHaveBeenCalled());
    expect(bd.upsert.mock.calls[0][0]).toMatchObject({
      user_id: 'u1', whatsapp_activo: true, whatsapp_phone: '612 345 678',
    });
    expect(bd.upsert.mock.calls[0][0].whatsapp_optin_at).toBeTruthy();
  });

  it('sin Premium no guarda si no marca la casilla', () => {
    render(<WhatsAppAvisos userId="u1" tier="starter" />);
    fireEvent.change(screen.getByPlaceholderText(/Tu móvil/), { target: { value: '612345678' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar mi número' }));
    expect(bd.upsert).not.toHaveBeenCalled();
  });

  it('sin Premium puede borrar el número guardado', async () => {
    bd.fila = { whatsapp_activo: true, whatsapp_phone: '612345678' };
    render(<WhatsAppAvisos userId="u1" tier="starter" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Borrar mi número' }));
    await waitFor(() => expect(bd.upsert).toHaveBeenCalled());
    expect(bd.upsert.mock.calls[0][0]).toMatchObject({ whatsapp_activo: false, whatsapp_phone: null });
  });

  it('con Premium desactivar conserva el número, como antes', async () => {
    bd.fila = { whatsapp_activo: true, whatsapp_phone: '612345678' };
    render(<WhatsAppAvisos userId="u1" tier="business" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Desactivar' }));
    await waitFor(() => expect(bd.upsert).toHaveBeenCalled());
    expect(bd.upsert.mock.calls[0][0]).toMatchObject({ whatsapp_activo: false, whatsapp_phone: '612345678' });
  });
});
