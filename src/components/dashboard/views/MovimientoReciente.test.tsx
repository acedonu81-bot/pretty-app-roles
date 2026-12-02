import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const filas = [
  { tipo: 'solicitud', servicio: 'dj', lugar: 'Benicassim', creado: new Date().toISOString(),
    detalle: { fecha: '2027-09-10', evento: 'Boda', personas: '80 a 150', horario: '23-3',
      musica: 'Comercial y éxitos actuales, Reggaetón y urbano, Remember, disco y pachanga' } },
  { tipo: 'contacto', servicio: 'dj', lugar: 'Madrid', creado: '2026-11-25T19:03:53Z', detalle: null },
];
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: vi.fn(async (fn: string) => ({ data: fn === 'actividad_reciente_panel_v2' ? filas : null })) },
}));

import MovimientoReciente from './MovimientoReciente';

describe('MovimientoReciente', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('una sola fila (la más reciente), clicable, con Ver todo hacia la página', async () => {
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    expect(await screen.findByText(/Nueva solicitud de DJ para una boda en Benicassim/)).toBeTruthy();
    expect(document.querySelectorAll('section li')).toHaveLength(1);
    expect(screen.queryByText(/Cliente y DJ ya están hablando/)).toBeNull();
    expect(screen.getByRole('link', { name: /Ver todo/ }).getAttribute('href')).toBe('/dashboard?view=movimiento');

    fireEvent.click(screen.getByText('Ver qué piden →'));
    expect(await screen.findByText('10 sept 2027')).toBeTruthy();
    expect(screen.getByText('23:00 a 03:00')).toBeTruthy();
    expect(screen.getByText('80 a 150')).toBeTruthy();
    expect(screen.getByText('Reggaetón y urbano')).toBeTruthy();
    expect(screen.getByText('Remember, disco y pachanga')).toBeTruthy();
    expect(document.body.textContent).toMatch(/Movimiento en XPEAK/);
    expect(document.body.textContent).not.toMatch(/Solicitud nueva/);
    expect(document.body.textContent).toMatch(/te llegan con aviso a Solicitudes/);
    // 2 dic 2026: no se promete "te llega antes" (el adelanto aún no existe).
    expect(document.body.textContent).not.toMatch(/antes que/);
    expect(document.body.textContent).toMatch(/Mira lo que piden de verdad/);
    expect(screen.getByRole('link', { name: /Hazte Premium/ }).getAttribute('href')).toBe('/dashboard?view=subscription');
    expect(document.body.textContent).not.toMatch(/@|Maria/);
  });

  it('rota entre las últimas cada 5 s, salvo con reducir movimiento', async () => {
    const mm = vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ matches: q.includes('reduce'), media: q, onchange: null,
      addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn() }) as unknown as MediaQueryList);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    expect(await screen.findByText(/Benicassim/)).toBeTruthy();
    act(() => { vi.advanceTimersByTime(6000); });
    expect(screen.getByText(/Benicassim/)).toBeTruthy();
    mm.mockRestore();
  });

  it('sin reducir movimiento, a los 5 s pasa a la siguiente', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    expect(await screen.findByText(/Benicassim/)).toBeTruthy();
    act(() => { vi.advanceTimersByTime(5100); });
    expect(screen.getByText(/Cliente y DJ ya están hablando en Madrid/)).toBeTruthy();
    expect(screen.queryByText(/Benicassim/)).toBeNull();
  });
});

describe('textoContacto (1 dic 2026: una fila por cliente)', () => {
  it('varios DJ con evento y mes', async () => {
    const { textoContacto } = await import('./MovimientoReciente');
    expect(textoContacto({ servicio: 'dj', detalle: { n: 2, evento: 'Cumpleaños', fecha: 'diciembre de 2026' } }))
      .toBe('Un cliente habla con 2 DJ para un cumpleaños (diciembre)');
  });
  it('uno solo y sin datos de evento', async () => {
    const { textoContacto } = await import('./MovimientoReciente');
    expect(textoContacto({ servicio: 'dj', detalle: { n: 1 } })).toBe('Cliente y DJ ya están hablando');
  });
});
