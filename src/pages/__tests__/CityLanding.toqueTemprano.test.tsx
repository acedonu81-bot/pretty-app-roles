import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const logEvent = vi.hoisted(() => vi.fn());
vi.mock('@/lib/track', async original => ({ ...(await original<object>()), logEvent }));
vi.mock('@/components/ParticularRequestModalLazy', () => ({
  default: ({ enLinea, inicial }: { enLinea?: boolean; inicial?: { service?: string; eventType?: string; location?: string } }) =>
    enLinea ? null : <div data-testid="formulario">{[inicial?.service ?? '', inicial?.eventType ?? '', inicial?.location ?? ''].join('|')}</div>,
}));
import CityLanding from '../CityLanding';

const abrir = (ciudad: string, tocado: string) => {
  window.__pedirPendiente = tocado;
  render(
    <HelmetProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[`/contratar-dj/${ciudad}`]}>
      <Routes><Route path="/contratar-dj/:ciudad" element={<CityLanding />} /></Routes>
    </MemoryRouter></QueryClientProvider></HelmetProvider>,
  );
  return screen.getAllByTestId('formulario').map(f => f.textContent);
};
afterEach(() => { cleanup(); window.__pedirPendiente = undefined; logEvent.mockClear(); });

describe('DJ por ciudad: toque antes de que cargue la app', () => {
  it('«¿Qué celebras?» abre con su evento y se mide igual', () => {
    expect(abrir('madrid', 'ciudad:evento:Boda')).toEqual(['DJ|Boda|Madrid']);
    expect(logEvent).toHaveBeenCalledWith('cta_click', expect.any(String), 'anuncio celebra=Boda');
  });
  it('«pide también» abre con su servicio', () => {
    expect(abrir('barcelona', 'ciudad:servicio:Catering')).toEqual(['Catering||Barcelona']);
  });
  it('el botón de desplazados abre solo su formulario', () => {
    expect(abrir('zaragoza', 'desplazan')).toEqual(['||Zaragoza']);
  });
});
