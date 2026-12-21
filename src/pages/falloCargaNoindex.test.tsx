import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// Google marcaba "Excluida por noindex" páginas con DJs reales porque un fallo de la
// consulta se trataba como "no hay nadie" (22 dic 2026).
const respuesta = vi.hoisted(() => ({ actual: { data: null, error: null } as { data: unknown; error: unknown } }));
vi.mock('@/integrations/supabase/client', () => {
  const cadena = (): unknown => new Proxy(() => {}, {
    get: (_t, k) => k === 'then'
      ? (ok: (v: unknown) => unknown, ko?: (e: unknown) => unknown) => Promise.resolve(respuesta.actual).then(ok, ko)
      : k === 'catch' || k === 'finally' ? undefined : () => cadena(),
    apply: () => cadena(),
  });
  return { supabase: {
    from: () => cadena(), rpc: () => cadena(), channel: () => cadena(), removeChannel: () => {}, functions: { invoke: () => cadena() },
    auth: { getSession: async () => ({ data: { session: null } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  } };
});

import Novedades from './Novedades';
import CityLanding from './CityLanding';

const robots = () => [...document.head.querySelectorAll('meta[name="robots"]')].map(m => m.getAttribute('content')).join(',');
const pinta = (ruta: string, patron: string, el: JSX.Element) => render(
  <HelmetProvider><MemoryRouter initialEntries={[ruta]}><Routes><Route path={patron} element={el} /></Routes></MemoryRouter></HelmetProvider>);

beforeEach(() => { document.head.innerHTML = ''; });
afterEach(cleanup);

describe('un fallo de red no saca la página de Google', () => {
  it('novedad: no dice "ya no está publicada" ni pone noindex', async () => {
    respuesta.actual = { data: null, error: { message: 'Failed to fetch' } };
    pinta('/novedades/algo-12345678', '/novedades/:slug', <Novedades />);
    await screen.findByText(/No hemos podido cargar las novedades/);
    expect(robots()).not.toContain('noindex');
  });
  it('novedad que de verdad no existe: sigue siendo noindex', async () => {
    respuesta.actual = { data: [], error: null };
    pinta('/novedades/algo-12345678', '/novedades/:slug', <Novedades />);
    await screen.findByText(/ya no está publicada/);
    await waitFor(() => expect(robots()).toContain('noindex'));
  });
  it('ciudad: avisa del fallo, sin "Aún no hay" y sin noindex', async () => {
    respuesta.actual = { data: null, error: { message: 'Failed to fetch' } };
    pinta('/contratar-dj/valencia', '/contratar-dj/:ciudad', <CityLanding />);
    await screen.findByText(/No hemos podido cargar los profesionales/);
    expect(screen.queryByText(/Aún no hay/)).toBeNull();
    expect(robots()).not.toContain('noindex');
  });
});
