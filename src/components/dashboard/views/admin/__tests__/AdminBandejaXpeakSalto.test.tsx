import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import AdminBandejaXpeak from '../AdminBandejaXpeak';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: async (fn: string) => ({
      error: null,
      data: fn === 'admin_xpeak_conversaciones'
        ? [{ conversation_id: 'c1', otro_id: 'u1', nombre: 'Prueba', rol: 'dj', foto: null, ultimo_texto: 'hola', ultimo_de_xpeak: false, ultimo_at: '2026-12-11T10:00:00Z', sin_leer: 0 }]
        : [{ id: 'm1', de_xpeak: false, content: 'hola', photo_url: null, video_url: null, created_at: '2026-12-11T10:00:00Z', leido: true }],
    }),
  },
}));

describe('bandeja XPEAK mientras se escribe', () => {
  it('la recarga periódica no mueve la página', async () => {
    vi.useFakeTimers();
    const salto = vi.fn();
    Element.prototype.scrollIntoView = salto;
    render(<AdminBandejaXpeak />);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    fireEvent.click(screen.getByText('Prueba'));
    await act(async () => { await vi.advanceTimersByTimeAsync(61_000); });
    expect(salto).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
