import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import type { Anuncio } from '@/lib/tablon';

const rpc = vi.fn();
let bloqueados: string[] = [];
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'yo' } }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    from: () => ({ select: () => ({ eq: async () => ({ data: bloqueados.map(blocked_id => ({ blocked_id })) }) }) }),
    storage: { from: () => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: `https://cdn/${p}` } }) }) },
  },
}));

vi.mock('@/hooks/useDirectoAhora', () => ({ useDirectoAhora: () => ({ directos: [] }) }));
vi.mock('@/hooks/usePodioSets', () => ({ usePodioSets: () => [] }));
vi.mock('@/hooks/useSesionesRanking', () => ({ useSesionesRanking: () => [] }));

vi.mock('./UltimosTrabajos', () => ({ default: () => null }));

import MuroTablon from './MuroTablon';

const base: Anuncio = {
  id: 'a1', tipo: 'trabajo', titulo: 'Busco DJ para este sábado', texto: 'Fiesta privada', ciudad: 'Alcorcón',
  precio: '150 €', fecha_evento: '2030-01-12', hora: '23:00:00', foto_path: null, created_at: new Date().toISOString(),
  autor_id: null, autor_nombre: null, autor_foto: null, bloqueado: true, pronto: false, megusta: 4, yo_megusta: false,
  voy: 0, yo_voy: false, mio: false, estado: 'publicado',
};

const props = () => ({
  usuarioId: 'yo' as string | null,
  onContactar: vi.fn(), onPublicar: vi.fn(), onVerPlan: vi.fn(), onRegistro: vi.fn(),
});

beforeEach(() => { rpc.mockReset(); bloqueados = []; });

describe('MuroTablon', () => {
  it('lo que publica alguien bloqueado no se ve', async () => {
    bloqueados = ['malo'];
    rpc.mockResolvedValue({ data: [
      { ...base, id: 'm', tipo: 'colaboracion', titulo: 'De la persona bloqueada', autor_id: 'malo', bloqueado: false },
      { ...base, id: 'b', tipo: 'colaboracion', titulo: 'De otra persona', autor_id: 'bueno', bloqueado: false },
    ], error: null });
    render(<MuroTablon {...props()} />);
    await screen.findByText('De otra persona');
    await waitFor(() => expect(screen.queryByText('De la persona bloqueada')).toBeNull());
  });

  it('trabajo bloqueado: candado, sin nombre del autor, y lleva al plan', async () => {
    rpc.mockResolvedValue({ data: [base], error: null });
    const p = props();
    render(<MuroTablon {...p} />);
    const boton = await screen.findByRole('button', { name: /Contestar con Profesional/ });
    expect(screen.queryByText('DJ Álex')).toBeNull();
    fireEvent.click(boton);
    expect(p.onVerPlan).toHaveBeenCalled();
    expect(p.onContactar).not.toHaveBeenCalled();
  });

  it('trabajo abierto: contestar abre el chat con el autor', async () => {
    rpc.mockResolvedValue({ data: [{ ...base, bloqueado: false, autor_id: 'u1', autor_nombre: 'DJ Álex' }], error: null });
    const p = props();
    render(<MuroTablon {...p} />);
    expect(await screen.findByText('DJ Álex')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Contestar$/ }));
    expect(p.onContactar).toHaveBeenCalledWith('u1', 'DJ Álex');
  });

  it('sin sesión: me gusta lleva al registro', async () => {
    rpc.mockResolvedValue({ data: [{ ...base, tipo: 'equipo', bloqueado: false, autor_id: 'u1', autor_nombre: 'Marta' }], error: null });
    const p = { ...props(), usuarioId: null };
    render(<MuroTablon {...p} />);
    fireEvent.click(await screen.findByRole('button', { name: /Me gusta/ }));
    expect(p.onRegistro).toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalledWith('tablon_alternar', expect.anything());
  });

  it('filtro Equipo pide solo ese tipo', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    render(<MuroTablon {...props()} />);
    await waitFor(() => expect(rpc).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'Equipo y material' }));
    await waitFor(() => expect(rpc).toHaveBeenLastCalledWith('tablon_muro', expect.objectContaining({ p_tipo: 'equipo' })));
  });

  it('trabajo en ventaja Premium: "Disponible pronto" y no contesta', async () => {
    rpc.mockResolvedValue({ data: [{ ...base, pronto: true }], error: null });
    const p = props();
    render(<MuroTablon {...p} />);
    const b = await screen.findByRole('button', { name: /Disponible pronto/ });
    fireEvent.click(b);
    expect(p.onContactar).not.toHaveBeenCalled();
    expect(p.onVerPlan).not.toHaveBeenCalled();
  });

  it('muro vacío invita a publicar', async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const p = props();
    render(<MuroTablon {...p} />);
    expect(await screen.findByText(/Todavía no hay anuncios/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Publica el primero/ }));
    expect(p.onPublicar).toHaveBeenCalled();
  });
});

describe('MuroTablon: borrar', () => {
  const mio = { ...base, tipo: 'equipo' as const, bloqueado: false, autor_id: 'yo', autor_nombre: 'Yo', mio: true };
  const ajeno = { ...mio, autor_id: 'u1', mio: false };
  const responde = (fila: Anuncio) => rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === 'tablon_muro' ? [fila] : null, error: null }));

  it('el autor borra el suyo tras confirmar y desaparece', async () => {
    responde(mio);
    render(<MuroTablon {...props()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Borrar anuncio' }));
    expect(rpc).not.toHaveBeenCalledWith('tablon_retirar', expect.anything());
    fireEvent.click(screen.getByRole('button', { name: 'Sí, borrar' }));
    await waitFor(() => expect(screen.queryByText('Busco DJ para este sábado')).toBeNull());
    expect(rpc).toHaveBeenCalledWith('tablon_retirar', { p_anuncio: 'a1' });
  });
  it('quien no es autor ni admin no ve el botón', async () => {
    responde(ajeno);
    render(<MuroTablon {...props()} />);
    await screen.findByText('Busco DJ para este sábado');
    expect(screen.queryByRole('button', { name: 'Borrar anuncio' })).toBeNull();
  });
  it('un admin puede borrar el de otro', async () => {
    responde(ajeno);
    render(<MuroTablon {...props()} esAdmin />);
    expect(await screen.findByRole('button', { name: 'Borrar anuncio' })).toBeTruthy();
  });
});
