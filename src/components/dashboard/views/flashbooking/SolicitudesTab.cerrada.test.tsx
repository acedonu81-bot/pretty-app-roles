// 1 ene 2027: el cliente no contestó en 7 días y XPEAK cerró la solicitud.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const base = { requester_name: 'Ana', created_by: 'c1', event_date: '2099-01-10', event_location: 'Madrid', exact_address: null, event_description: 'x', created_at: '2099-01-01',
  origen: 'particular', professional_role: 'dj', precio_orientativo: 300, precio_total: true, precio_horas: 4, incluye: null, professional_note: null, quiero_at: null, cerrada_at: null, status: 'disponible' };
const filas = vi.hoisted(() => ({ v: [] as unknown[] }));
vi.mock('@/integrations/supabase/client', () => {
  const consulta = (tabla: string) => {
    const r = { data: tabla === 'flash_bookings' ? filas.v : [], error: null };
    const p: unknown = new Proxy({}, { get: (_t, k) => (k === 'then' ? (f: (x: unknown) => unknown) => Promise.resolve(r).then(f) : () => p) });
    return p;
  };
  const canal = { on: () => canal, subscribe: () => canal };
  return { supabase: { channel: () => canal, removeChannel: () => {}, from: consulta, rpc: async () => ({ data: [], error: null }), functions: { invoke: vi.fn() } } };
});
const user = { id: 'p1' };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user }) }));

import SolicitudesTab, { cerradaSinRespuesta } from './SolicitudesTab';

const abre = async (o: object) => {
  filas.v = [{ ...base, id: 'f1', ...o }];
  render(<MemoryRouter><SolicitudesTab {...({ onMessage: () => {} } as any)} /></MemoryRouter>);
  await screen.findByText('Ana');
};

describe('Solicitud cerrada sin respuesta', () => {
  it('lo dice y quita el botón del chat y el cambio de precio', async () => {
    await abre({ cerrada_at: '2099-01-08' });
    expect(screen.getByText('Cerrada')).toBeTruthy();
    expect(screen.getByText(/El cliente no ha contestado/)).toBeTruthy();
    expect(screen.queryByText(/Abrir chat con/)).toBeNull();
    expect(screen.queryByText('Cambiar')).toBeNull();
  });
  it('abierta, sigue igual', async () => {
    await abre({});
    expect(screen.getByText(/Abrir chat con/)).toBeTruthy();
    expect(screen.queryByText('Cerrada')).toBeNull();
  });
  it('si después le elige, vuelve a estar viva', async () => {
    await abre({ cerrada_at: '2099-01-08', quiero_at: '2099-01-09' });
    expect(screen.getByText(/Te ha elegido/)).toBeTruthy();
    expect(screen.getByText(/Abrir chat con/)).toBeTruthy();
    expect(cerradaSinRespuesta({ status: 'confirmed', cerrada_at: 'x' })).toBe(false);
  });
});
