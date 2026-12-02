import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const estado: { actual: string | null; falla: boolean } = { actual: null, falla: false };
const rpc = vi.fn(async (fn: string, args?: { p_nivel?: string | null }) => {
  if (fn === 'admin_ver_como_get') return { data: estado.actual, error: null };
  if (fn === 'admin_ver_como_set') {
    if (estado.falla) return { data: null, error: { message: 'Solo admin' } };
    const n = args?.p_nivel;
    estado.actual = n === 'base' || n === 'profesional' ? n : null;
    return { data: estado.actual, error: null };
  }
  return { data: null, error: null };
});
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (fn: string, a?: unknown) => rpc(fn, a as never) } }));

import AdminVerComo from '../AdminVerComo';

describe('AdminVerComo', () => {
  beforeEach(() => { estado.actual = null; estado.falla = false; rpc.mockClear(); });

  it('sin simular: Premium marcado y sin aviso de simulación', async () => {
    render(<AdminVerComo />);
    expect((await screen.findByRole('button', { name: /Premium/ })).getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByText(/Estás viendo como/)).toBeNull();
  });

  it('elegir Nivel base llama al servidor con base y avisa de que se está simulando', async () => {
    render(<AdminVerComo />);
    fireEvent.click(await screen.findByRole('button', { name: /Nivel base/ }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('admin_ver_como_set', { p_nivel: 'base' }));
    expect(await screen.findByText(/Estás viendo como: Nivel base/)).toBeTruthy();
  });

  it('volver a Premium borra la simulación (manda null)', async () => {
    estado.actual = 'profesional';
    render(<AdminVerComo />);
    expect(await screen.findByText(/Estás viendo como: Profesional/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Premium/ }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('admin_ver_como_set', { p_nivel: null }));
    await waitFor(() => expect(screen.queryByText(/Estás viendo como/)).toBeNull());
  });

  it('si el servidor rechaza el cambio, no se queda marcado y lo dice', async () => {
    estado.falla = true;
    render(<AdminVerComo />);
    fireEvent.click(await screen.findByRole('button', { name: /Nivel base/ }));
    expect(await screen.findByText(/No se pudo cambiar/)).toBeTruthy();
    expect(screen.queryByText(/Estás viendo como/)).toBeNull();
  });

  it('dice que por ahora solo afecta a Movimiento reciente', async () => {
    render(<AdminVerComo />);
    expect(await screen.findByText(/Por ahora solo afecta a Movimiento reciente/)).toBeTruthy();
  });
});
