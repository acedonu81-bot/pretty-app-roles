import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const pagos = vi.hoisted(() => ({ iniciarPago: vi.fn(async () => {}), leerMiSuscripcion: vi.fn(async (): Promise<unknown> => null) }));
vi.mock('@/lib/pagos', () => ({ ...pagos, cobrosActivos: () => true }));
vi.mock('@/lib/track', () => ({ track: () => {} }));

import PlanParaContestar, { CONTESTAR_TRAS_PAGO } from '@/components/dashboard/views/flashbooking/PlanParaContestar';

const montar = (ciudad: string) => render(<PlanParaContestar roles={['dj']} ciudad={ciudad} onClose={() => {}}
  solicitud={{ requester_name: 'Marta Ruiz', fecha: '20 feb 2027', event_location: 'Getafe' }} />);

describe('PlanParaContestar', () => {
  beforeEach(() => { sessionStorage.clear(); pagos.iniciarPago.mockClear(); pagos.leerMiSuscripcion.mockResolvedValue(null); });

  it('en Madrid ofrece el mes de prueba y se acuerda de volver a la solicitud', async () => {
    montar('Madrid');
    expect(screen.getByText('Marta espera tu respuesta')).toBeTruthy();
    fireEvent.click(await screen.findByText('Empezar mi mes de prueba y contestar'));
    await waitFor(() => expect(pagos.iniciarPago).toHaveBeenCalledWith('starter', 'mensual', true));
    expect(sessionStorage.getItem(CONTESTAR_TRAS_PAGO)).toBe('1');
  });

  it('fuera de esas zonas, o si ya tuvo un plan, no promete la prueba', async () => {
    const { unmount } = montar('Valencia');
    expect(await screen.findByText('Activar Profesional por 6,99 € y contestar')).toBeTruthy();
    unmount();
    pagos.leerMiSuscripcion.mockResolvedValue({ estado: 'canceled' });
    montar('Madrid');
    expect(await screen.findByText('Activar Profesional por 6,99 € y contestar')).toBeTruthy();
    expect(screen.queryByText(/mes de prueba/)).toBeNull();
  });
});
