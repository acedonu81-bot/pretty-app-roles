import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const filas = [
  { tipo: 'solicitud', servicio: 'dj', lugar: 'Benicassim', creado: new Date().toISOString(),
    detalle: { fecha: '2027-09-10', evento: 'Boda' }, oculto: ['personas', 'horario', 'musica'], muestra: false },
  { tipo: 'contacto', servicio: 'dj', lugar: 'Madrid', creado: '2026-11-25T19:03:53Z', detalle: null, oculto: [], muestra: false },
];
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: vi.fn(async (fn: string) => ({ data: fn === 'movimiento_reciente_pagina' ? filas : null })) },
}));

import MovimientoReciente from './MovimientoReciente';

describe('MovimientoReciente', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('una sola fila, Ver qué piden y Ver todo llevan a la página (los datos ya vienen recortados)', async () => {
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    expect(await screen.findByRole('link', { name: 'Ver qué piden: Alguien en Benicassim busca DJ para una boda' })).toBeTruthy();
    expect(screen.getByText('¡Que se casan! ¿Quién pone la música?')).toBeTruthy();
    expect(document.querySelectorAll('section li')).toHaveLength(1);
    expect(screen.queryByText(/Cliente y DJ ya están hablando/)).toBeNull();
    expect(screen.getByRole('link', { name: /Ver todo/ }).getAttribute('href')).toBe('/dashboard?view=movimiento');
    expect(screen.getByRole('link', { name: /Ver qué piden/ }).getAttribute('href')).toBe('/dashboard?view=movimiento');
    expect(screen.queryByRole('dialog')).toBeNull();
    const visible = document.body.cloneNode(true) as HTMLElement;
    visible.querySelectorAll('style').forEach(e => e.remove());
    expect(visible.textContent).not.toMatch(/antes que|@|Maria/);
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
    // Reloj falso SIN avance real (4 dic 2026): con shouldAdvanceTime el
    // tiempo real seguía corriendo bajo carga y rotaba dos veces.
    vi.useFakeTimers();
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(screen.getByText(/Benicassim/)).toBeTruthy();
    // Una rotación exacta: con el reloj que avanza también en tiempo real, con
    // toda la batería en paralelo a veces pasaban casi 5 s antes de avanzar a
    // mano, rotaba dos veces y volvía a Benicassim (3 dic 2026).
    const antesBenicassim = !!screen.queryByText(/Benicassim/);
    act(() => { vi.advanceTimersToNextTimer(); });
    expect(!!screen.queryByText(/Benicassim/)).toBe(!antesBenicassim);
    expect(!!screen.queryByText(/Cliente y DJ ya están hablando en Madrid/)).toBe(antesBenicassim);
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

describe('titulo (11 dic 2026: "Nueva" solo 48 h)', () => {
  const hace = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
  it('antes de las 48 h es nueva', async () => {
    const { titulo } = await import('./MovimientoReciente');
    expect(titulo('solicitud', hace(47))).toBe('Nueva solicitud');
    expect(titulo('oferta', hace(1))).toBe('Nueva oferta');
  });
  it('pasadas las 48 h se queda sin "Nueva"', async () => {
    const { titulo } = await import('./MovimientoReciente');
    expect(titulo('solicitud', hace(49))).toBe('Solicitud');
    expect(titulo('oferta', hace(200))).toBe('Oferta');
  });
});

describe('banner (11 dic 2026)', () => {
  const ahora = new Date().toISOString();
  const vieja = new Date(Date.now() - 49 * 3_600_000).toISOString();
  it('"busca" mientras es reciente y "pidió" pasadas 48 h', async () => {
    const { quienBusca } = await import('./MovimientoReciente');
    expect(quienBusca('Madrid', ahora)).toBe('Alguien en Madrid busca');
    expect(quienBusca('Cerca de Getafe', vieja)).toBe('Alguien cerca de Getafe pidió');
    expect(quienBusca(null, ahora)).toBe('Alguien busca');
  });
  it('Xpeaky no da por hecho que haya niños ni que se quiera música', async () => {
    const { fraseXpeaky } = await import('./MovimientoReciente');
    const f = (servicio: string, evento: string, creado = ahora) => fraseXpeaky({ tipo: 'solicitud', servicio, creado, detalle: { evento } });
    expect(f('mago', 'Cumpleaños')).toBe('¡Se busca magia! ¿Quién saca el as?');
    expect(f('catering', 'Boda')).toBe('¡Que se casan!');
    expect(f('disco-movil', 'Cumpleaños')).toBe('¡Que alguien cumple años y quiere bailar!');
    expect(f('dj', 'Boda', vieja)).toBe('Mira lo que andan pidiendo.');
  });
});
