import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import AdminBandejaXpeak from './AdminBandejaXpeak';

const conv = { conversation_id: 'c1', otro_id: 'u1', nombre: 'Dj Poly', rol: 'dj', foto: null,
  ultimo_texto: 'hola', ultimo_de_xpeak: false, ultimo_at: new Date().toISOString(), sin_leer: 0 };

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: (n: string) => Promise.resolve({ data: n === 'admin_xpeak_conversaciones' ? [conv] : [], error: null }) },
}));

const pantalla = (movil: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: movil, media: q, addEventListener() {}, removeEventListener() {} })) as any;
};

afterEach(cleanup);

describe('Chats de XPEAK en el móvil', () => {
  it('la conversación ocupa toda la pantalla, por encima de la barra inferior', async () => {
    pantalla(true);
    render(<AdminBandejaXpeak />);
    fireEvent.click(await screen.findByText('Dj Poly'));
    const caja = screen.getByPlaceholderText('Escribe como XPEAK…');
    const hoja = caja.closest('[data-chat-pantalla]') as HTMLElement;
    expect(hoja?.parentElement).toBe(document.body);
    expect(hoja.className).toContain('fixed');
  });

  it('en ordenador sigue dentro del panel', async () => {
    pantalla(false);
    render(<AdminBandejaXpeak />);
    fireEvent.click(await screen.findByText('Dj Poly'));
    expect(screen.getByPlaceholderText('Escribe como XPEAK…').closest('[data-chat-pantalla]')).toBeNull();
  });
});
