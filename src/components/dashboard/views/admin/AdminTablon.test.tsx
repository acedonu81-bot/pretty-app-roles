import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    storage: { from: () => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: p } }) }) },
  },
}));
import AdminTablon from './AdminTablon';

const fila = { id: 'p1', tipo: 'trabajo', titulo: 'Busco DJ sábado', texto: 'De 23 a 3 h', ciudad: 'Madrid', precio: '150 €',
  fecha_evento: '2030-01-12', foto_path: null, created_at: '2030-01-10T10:00:00Z', autor_id: 'u1', autor_nombre: 'DJ Álex' };

beforeEach(() => {
  rpc.mockReset();
  rpc.mockImplementation(async (fn: string) => (fn === 'tablon_pendientes' ? { data: [fila], error: null } : { data: null, error: null }));
});

describe('AdminTablon', () => {
  it('lista los pendientes con su autor', async () => {
    render(<AdminTablon />);
    expect(await screen.findByDisplayValue('Busco DJ sábado')).toBeTruthy();
    expect(screen.getByText(/DJ Álex/)).toBeTruthy();
  });

  it('Aprobar publica con el texto editado', async () => {
    render(<AdminTablon />);
    const texto = await screen.findByDisplayValue('De 23 a 3 h');
    fireEvent.change(texto, { target: { value: 'De 23 a 3 h, equipo puesto' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aprobar' }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('tablon_moderar', {
      p_anuncio: 'p1', p_estado: 'publicado', p_titulo: 'Busco DJ sábado', p_texto: 'De 23 a 3 h, equipo puesto',
    }));
  });

  it('Rechazar usa rechazado', async () => {
    render(<AdminTablon />);
    fireEvent.click(await screen.findByRole('button', { name: 'Rechazar' }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('tablon_moderar', expect.objectContaining({ p_estado: 'rechazado' })));
  });

  it('avisa si un trabajo lleva teléfono', async () => {
    rpc.mockImplementation(async (fn: string) => (fn === 'tablon_pendientes' ? { data: [{ ...fila, texto: 'Llama al 612345678' }], error: null } : { data: null, error: null }));
    render(<AdminTablon />);
    expect(await screen.findByText(/lleva contacto/i)).toBeTruthy();
  });
});
