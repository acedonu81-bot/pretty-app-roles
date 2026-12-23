import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const h = vi.hoisted(() => ({
  role: 'dj',
  puntos: { total: 0, pendiente: false, cargado: true },
}));
vi.mock('@/hooks/useProfile', () => ({
  useProfile: () => ({ role: h.role, user_id: 'u1', profileId: 'p1', stream_url: '', stream_title: '', refresh: vi.fn() }),
}));
vi.mock('@/hooks/useDirectoAhora', () => ({ useDirectoAhora: () => ({ directos: [], recargar: vi.fn() }) }));
vi.mock('@/hooks/usePuntosDirecto', () => ({ usePuntosDirecto: () => h.puntos }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: vi.fn() } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/track', () => ({ medirDirecto: vi.fn() }));
vi.mock('@/components/directo/DirectoPlayer', () => ({ default: () => null }));
import DirectoView from './DirectoView';

const pintar = () => render(<MemoryRouter><DirectoView /></MemoryRouter>);
beforeEach(() => { h.role = 'dj'; h.puntos = { total: 0, pendiente: false, cargado: true }; });

describe('DirectoView', () => {
  it('«Directos ahora mismo» va antes que «Sube tu directo»', () => {
    pintar();
    const a = screen.getByRole('heading', { name: /Directos ahora mismo/ });
    const b = screen.getByRole('heading', { name: /Sube tu directo/ });
    expect(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('muestra beneficios, revisión y nota semanal', () => {
    pintar();
    expect(screen.getByText(/Twitch o YouTube, sales en la portada de XPEAK mientras emites/)).toBeTruthy();
    expect(screen.getByText(/4\.º puesto del directorio/)).toBeTruthy();
    expect(screen.getByText(/100 puntos por directo/)).toBeTruthy();
    expect(screen.getByText(/Rey del directo/)).toBeTruthy();
    expect(screen.getByText('Revisamos los directos: los que no emitan de verdad no suman puntos ni salen en portada.')).toBeTruthy();
    expect(screen.getByText(/un directo por semana, de 59 minutos o más/)).toBeTruthy();
  });
  it('con 300 puntos muestra 300 / 1000', () => {
    h.puntos = { total: 300, pendiente: false, cargado: true };
    pintar();
    expect(screen.getByText('Tus puntos: 300 / 1000')).toBeTruthy();
  });
  it('un particular no ve «Sube tu directo»', () => {
    h.role = 'particular';
    pintar();
    expect(screen.queryByText(/Sube tu directo/)).toBeNull();
    expect(screen.getByRole('heading', { name: /Directos ahora mismo/ })).toBeTruthy();
  });
});
