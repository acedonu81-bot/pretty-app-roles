import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const m = vi.hoisted(() => ({ comprar: vi.fn(), restaurar: vi.fn(), precios: vi.fn(), apple: vi.fn(), web: vi.fn(), toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('sonner', () => ({ toast: m.toast }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/lib/pagos', () => ({ leerMiSuscripcion: m.web }));
vi.mock('@/lib/comprasApple', () => ({
  comprar: m.comprar, restaurar: m.restaurar, gestionar: vi.fn(), preciosApple: m.precios, leerPlanApple: m.apple,
  idProducto: (p: string, c: string) => `${p}.${c}`,
}));
import PlanesApple from './PlanesApple';

const alActivar = vi.fn();
const pinta = (p: Partial<{ tier: string; esFundador: boolean }> = {}) =>
  render(<MemoryRouter><PlanesApple tier="free" esFundador={false} ventajas={() => ['Ventaja']} alActivar={alActivar} {...p} /></MemoryRouter>);

beforeEach(() => {
  vi.clearAllMocks();
  m.precios.mockResolvedValue({ 'starter.mensual': '7,49 €', 'starter.anual': '70 €', 'business.mensual': '15,49 €', 'business.anual': '150 €' });
  m.apple.mockResolvedValue(null); m.web.mockResolvedValue(null);
});

describe('PlanesApple', () => {
  it('enseña el precio de Apple, la renovación y los enlaces que pide', async () => {
    pinta();
    expect(await screen.findByText('7,49 €')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Anual' }));
    expect(screen.getByText('150 €')).toBeTruthy();
    expect(screen.getByText(/se renueva sola/)).toBeTruthy();
    for (const n of ['Términos', 'Privacidad']) expect(screen.getByRole('link', { name: n })).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Stripe|xpeak\.es/);
  });
  it('compra y activa el plan', async () => {
    m.comprar.mockResolvedValue('activa');
    pinta();
    fireEvent.click(await screen.findByRole('button', { name: 'Elegir Premium' }));
    await waitFor(() => expect(alActivar).toHaveBeenCalled());
    expect(m.comprar).toHaveBeenCalledWith('business', 'mensual', 'u1');
  });
  it('cancelar no enseña ningún error', async () => {
    m.comprar.mockResolvedValue('cancelada');
    pinta();
    fireEvent.click(await screen.findByRole('button', { name: 'Elegir Profesional' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Elegir Profesional' })).not.toBeDisabled());
    expect(m.toast.error).not.toHaveBeenCalled();
    expect(alActivar).not.toHaveBeenCalled();
  });
  it('si Apple tarda en abrir su ventana, dice qué hacer; al terminar se quita', async () => {
    let fin: (r: string) => void = () => {};
    m.comprar.mockReturnValue(new Promise(r => { fin = r; }));
    pinta();
    const boton = await screen.findByRole('button', { name: 'Elegir Profesional' });
    vi.useFakeTimers();
    try {
      fireEvent.click(boton);
      act(() => { vi.advanceTimersByTime(29000); });
      expect(screen.queryByText(/Apple está tardando/)).toBeNull();
      act(() => { vi.advanceTimersByTime(2000); });
      expect(screen.getByRole('status').textContent).toMatch(/Apple está tardando/);
      await act(async () => { fin('cancelada'); });
      expect(screen.queryByText(/Apple está tardando/)).toBeNull();
    } finally { vi.useRealTimers(); }
  });
  it('quien ya paga en la web no ve botones de compra', async () => {
    m.web.mockResolvedValue({ estado: 'active' });
    pinta({ tier: 'starter' });
    expect(await screen.findByText(/ya está activo/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Elegir/ })).toBeNull();
  });
  it('un fundador solo puede comprar Premium', async () => {
    pinta({ esFundador: true });
    expect(await screen.findByRole('button', { name: 'Elegir Premium' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Elegir Profesional' })).toBeNull();
  });
  it('quien paga con Apple ve cuándo se renueva y cómo cancelarlo', async () => {
    m.apple.mockResolvedValue({ plan: 'business', ciclo: 'mensual', expira_at: '2027-02-10T10:00:00Z', renueva: true });
    pinta({ tier: 'business' });
    expect(await screen.findByText(/Se renueva el/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cambiar o cancelar' })).toBeTruthy();
  });
  it('sin conexión avisa y deja reintentar, sin vender a ciegas', async () => {
    m.web.mockRejectedValueOnce(new Error('red'));
    pinta();
    expect(await screen.findByRole('button', { name: 'Volver a intentarlo' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Elegir/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Volver a intentarlo' }));
    expect(await screen.findByRole('button', { name: 'Elegir Premium' })).toBeTruthy();
  });
  it('si Apple no responde se puede reintentar', async () => {
    m.precios.mockRejectedValueOnce(new Error('red'));
    pinta();
    fireEvent.click(await screen.findByRole('button', { name: 'Volver a intentarlo' }));
    expect(await screen.findByText('7,49 €')).toBeTruthy();
  });
});
