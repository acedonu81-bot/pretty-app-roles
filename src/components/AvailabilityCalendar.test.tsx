import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

// availability solo la lee su dueño (RLS): un visitante que la leía directamente
// recibía 0 filas y veía todos los días libres. Ahora se lee por una función
// segura que devuelve las fechas futuras ocupadas y la última marca.
const estado = { respuesta: { fechas: [] as string[], ultima_marca: null as string | null } };
const rpc = vi.fn(async () => ({ data: estado.respuesta, error: null }));
const from = vi.fn(() => { throw new Error('no debe leer availability directamente'); });

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: (...a: unknown[]) => (rpc as any)(...a), from: (...a: unknown[]) => (from as any)(...a) } }));

import AvailabilityCalendar from './AvailabilityCalendar';

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const diasBoton = () => screen.getAllByRole('button').filter(b => /^[LMXJVSD]\d{1,2}$/.test((b.textContent ?? '').trim()));

import { buildTwoWeeks } from './AvailabilityCalendar';

describe('las dos semanas del perfil empiezan en lunes', () => {
  it('un viernes enseña desde el lunes de esa semana, con los días pasados apagados', () => {
    const dias = buildTwoWeeks(new Date(2026, 11, 4, 0, 30)); // viernes 4 dic, 00:30
    expect(dias).toHaveLength(14);
    expect(dias[0].dateStr).toBe('2026-11-30');
    expect(dias[0].date.getDay()).toBe(1);
    expect(dias[13].dateStr).toBe('2026-12-13');
    expect(dias.filter(d => d.past).map(d => d.dateStr)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03']);
    expect(dias[4]).toMatchObject({ dateStr: '2026-12-04', past: false });
  });

  it('un domingo sigue empezando en el lunes de esa semana', () => {
    const dias = buildTwoWeeks(new Date(2026, 11, 6));
    expect(dias[0].dateStr).toBe('2026-11-30');
    expect(dias.filter(d => !d.past)[0].dateStr).toBe('2026-12-06');
  });
});

describe('AvailabilityCalendar visto por un visitante', () => {
  beforeEach(() => { rpc.mockClear(); from.mockClear(); estado.respuesta = { fechas: [], ultima_marca: null }; });

  it('lee las fechas ocupadas del profesional por la función segura, no por la tabla', async () => {
    render(<AvailabilityCalendar userId="u1" mode="view-request" />);
    await waitFor(() => expect(rpc).toHaveBeenCalled());
    expect(rpc).toHaveBeenCalledWith('fechas_ocupadas_publicas', { p_user: 'u1' });
    expect(from).not.toHaveBeenCalled();
  });

  it('un día ocupado sale bloqueado y no se puede pedir; el resto sí', async () => {
    const manana = new Date(); manana.setDate(manana.getDate() + 1);
    estado.respuesta = { fechas: [iso(manana)], ultima_marca: new Date().toISOString() };
    render(<AvailabilityCalendar userId="u1" mode="view-request" />);
    await waitFor(() => expect(screen.getByText(/Última fecha marcada por el profesional: hoy\./)).toBeTruthy());
    const bloqueados = diasBoton().filter(b => (b as HTMLElement).style.textDecoration === 'line-through');
    expect(bloqueados).toHaveLength(1);
    expect(bloqueados[0].textContent).toContain(String(manana.getDate()));
    expect(diasBoton().length).toBe(14);
  });

  it('si nunca ha marcado nada lo dice y todo queda libre', async () => {
    render(<AvailabilityCalendar userId="u1" mode="view-request" />);
    expect(await screen.findByText(/aún no ha marcado fechas ocupadas/)).toBeTruthy();
    // Solo quedan sin poder pedir los días ya pasados de esta semana.
    const pasados = (new Date().getDay() + 6) % 7;
    expect(diasBoton().filter(b => (b as HTMLButtonElement).disabled)).toHaveLength(pasados);
    expect(diasBoton().filter(b => (b as HTMLElement).style.textDecoration === 'line-through')).toHaveLength(0);
    // Sin nada marcado no se promete: ni verde ni «Disponible» (31 dic 2026).
    expect(screen.queryByText('Disponible')).toBeNull();
    expect(screen.getByText('Pregúntale')).toBeTruthy();
    expect(diasBoton().some(b => (b as HTMLElement).style.background.includes('47, 165, 97'))).toBe(false);
  });

  it('si ha marcado alguna fecha, los libres sí salen como disponibles', async () => {
    estado.respuesta = { fechas: [], ultima_marca: new Date().toISOString() };
    render(<AvailabilityCalendar userId="u1" mode="view-request" />);
    expect(await screen.findByText('Disponible')).toBeTruthy();
    expect(screen.queryByText('Pregúntale')).toBeNull();
  });

  it('si la función falla, no rompe y deja el aviso de confirmar por mensaje', async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'boom' } } as never);
    render(<AvailabilityCalendar userId="u1" mode="view-request" />);
    expect(await screen.findByText(/aún no ha marcado fechas ocupadas/)).toBeTruthy();
  });
});
