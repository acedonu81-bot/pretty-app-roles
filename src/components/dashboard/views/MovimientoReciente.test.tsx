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
    expect(await screen.findByRole('link', { name: 'Nueva. Ver qué piden: Alguien en Benicassim busca DJ para una boda' })).toBeTruthy();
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

  it('con reducir movimiento no rota', async () => {
    const mm = vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => ({ matches: q.includes('reduce'), media: q, onchange: null,
      addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn() }) as unknown as MediaQueryList);
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    expect(await screen.findByText(/Benicassim/)).toBeTruthy();
    act(() => { vi.advanceTimersByTime(11_000); });
    expect(screen.getByText(/Benicassim/)).toBeTruthy();
    mm.mockRestore();
  });

  it('sin reducir movimiento pasa sola a la siguiente', async () => {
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

describe('la novedad (23 dic 2026: va la primera y 10 s; 30 dic: en verde y solo un día)', () => {
  const hace = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
  const f = (tipo: string, h: number, servicio = 'dj') => ({ tipo, servicio, creado: hace(h) }) as never;
  it('pone delante la solicitud u oferta más reciente y deja 5 en total', async () => {
    const { ordenarFilas } = await import('./MovimientoReciente');
    const { filas: r, hayNueva } = ordenarFilas([f('contacto', 1), f('contacto', 2), f('contacto', 3), f('contacto', 4), f('contacto', 5), f('oferta', 6, 'mago'), f('solicitud', 7)]);
    expect(hayNueva).toBe(true);
    expect(r).toHaveLength(5);
    expect(r[0]).toMatchObject({ tipo: 'oferta', servicio: 'mago' });
    expect(r.slice(1).every(x => x.tipo === 'contacto')).toBe(true);
  });
  it('sin nada de las últimas 24 h no hay novedad y el orden no cambia', async () => {
    const { ordenarFilas } = await import('./MovimientoReciente');
    const lista = [f('contacto', 1), f('solicitud', 25)];
    expect(ordenarFilas(lista)).toEqual({ filas: lista, hayNueva: false });
  });
  it('se queda 10 s, con el banner de otro color; las demás, 5 s y sin él', async () => {
    vi.useFakeTimers();
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(document.querySelector('.mov-banner.mov-banner-nueva')).toBeTruthy();
    expect(screen.getByText('NUEVA')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(9900); });
    expect(screen.getByText(/Benicassim/)).toBeTruthy();
    act(() => { vi.advanceTimersByTime(200); });
    expect(screen.getByText(/Cliente y DJ ya están hablando/)).toBeTruthy();
    expect(document.querySelector('.mov-banner-nueva')).toBeNull();
    expect(screen.queryByText('NUEVA')).toBeNull();
    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.getByText(/Benicassim/)).toBeTruthy();
    vi.useRealTimers();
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

describe('titulo (30 dic 2026: "Nueva" solo un día)', () => {
  const hace = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
  it('antes de las 24 h es nueva', async () => {
    const { titulo } = await import('./MovimientoReciente');
    expect(titulo('solicitud', hace(23))).toBe('Nueva solicitud');
    expect(titulo('oferta', hace(1))).toBe('Nueva oferta');
  });
  it('pasadas las 24 h se queda sin "Nueva"', async () => {
    const { titulo } = await import('./MovimientoReciente');
    expect(titulo('solicitud', hace(25))).toBe('Solicitud');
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
    const oferta = (h: number) => fraseXpeaky({ tipo: 'oferta', servicio: 'dj', creado: new Date(Date.now() - h * 3_600_000).toISOString(), detalle: null });
    expect(oferta(2)).toBe('¡Hay oferta nueva!');
    expect(oferta(30)).toBe('Mira esta oferta.');
  });
});
