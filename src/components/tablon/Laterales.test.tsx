import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { Anuncio } from '@/lib/tablon';

const directos = vi.fn();
vi.mock('@/hooks/useDirectoAhora', () => ({ useDirectoAhora: () => ({ directos: directos() }) }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { storage: { from: () => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: `https://cdn/${p}` } }) }) } },
}));

import EnDirecto from './EnDirecto';
import FiestasFinde from './FiestasFinde';
import CirculosFiestas from './CirculosFiestas';

const fiesta: Anuncio = {
  id: 'f1', tipo: 'evento', titulo: 'Tardeo en Getafe', texto: 'x', ciudad: 'Getafe', precio: null, fecha_evento: '2030-01-12',
  hora: '18:00:00', foto_path: null, created_at: new Date().toISOString(), autor_id: 'u1', autor_nombre: 'DJ Álex', autor_foto: null,
  bloqueado: false, pronto: false, megusta: 0, yo_megusta: false, voy: 11, yo_voy: false, mio: false, estado: 'publicado',
};

beforeEach(() => directos.mockReturnValue([]));

describe('EnDirecto', () => {
  it('sin directos no pinta nada', () => {
    const { container } = render(<EnDirecto />);
    expect(container.innerHTML).toBe('');
  });
  it('con directo enseña quién y enlaza a su perfil', () => {
    directos.mockReturnValue([{ id: 'p', user_id: 'u9', display_name: 'DJ Nico', stream_title: 'Sesión', photo_url: null }]);
    render(<EnDirecto />);
    expect(screen.getByRole('link').getAttribute('href')).toBe('/p/u9');
    expect(screen.getByText(/DJ Nico/)).toBeTruthy();
  });
});

describe('FiestasFinde', () => {
  it('sin fiestas invita a publicar la tuya', () => {
    const publicar = vi.fn();
    render(<FiestasFinde fiestas={[]} onVoy={() => {}} onPublicar={publicar} />);
    fireEvent.click(screen.getByRole('button', { name: /Publica la tuya/ }));
    expect(publicar).toHaveBeenCalled();
  });
  it('lista la fiesta y apunta con Voy', () => {
    const voy = vi.fn();
    render(<FiestasFinde fiestas={[fiesta]} onVoy={voy} onPublicar={() => {}} />);
    expect(screen.getByText('Tardeo en Getafe')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Voy/ }));
    expect(voy).toHaveBeenCalledWith('f1');
  });
});

describe('CirculosFiestas', () => {
  it('el primero publica un evento y los demás llevan a su anuncio', () => {
    const publicar = vi.fn(); const ir = vi.fn();
    render(<CirculosFiestas fiestas={[fiesta]} onPublicar={publicar} onIr={ir} />);
    fireEvent.click(screen.getByRole('button', { name: /Tu evento/ }));
    expect(publicar).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /DJ Álex/ }));
    expect(ir).toHaveBeenCalledWith('f1');
  });
});
