import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('@/components/ParticularRequestModalLazy', () => ({
  default: ({ inicial }: { inicial?: { service?: string; location?: string } }) =>
    <div data-testid="formulario">{[inicial?.service ?? '', inicial?.location ?? ''].join('|')}</div>,
}));
import CityLanding from '../CityLanding';

const pintar = (oficio: string) => render(
  <HelmetProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[`/contratar-${oficio}/madrid`]}>
    <Routes><Route path={`/contratar-${oficio}/:ciudad`} element={<CityLanding />} /></Routes>
  </MemoryRouter></QueryClientProvider></HelmetProvider>,
);
const alRegistro = () => screen.getAllByRole('link').filter(a => a.getAttribute('href')?.includes('role=empresario'));
afterEach(cleanup);

// 31 dic 2026: el botón principal era «Publicar oferta» y mandaba al cliente al registro de empresa.
describe('páginas de oficio por ciudad: el cliente pide sin registrarse', () => {
  it.each([['mago', 'Animación'], ['disco-movil', 'Disco móvil'], ['camareros', 'Camareros']])('%s abre el formulario con su servicio', (oficio, servicio) => {
    pintar(oficio);
    fireEvent.click(screen.getAllByRole('button', { name: 'Pedir presupuesto' })[0]);
    expect(screen.getByTestId('formulario').textContent).toBe(`${servicio}|Madrid`);
  });
  it('un oficio que el formulario no reparte lleva a las fichas', () => {
    pintar('maquillaje');
    expect(screen.getByRole('link', { name: /Ver fichas y pedir presupuesto/ }).getAttribute('href')).toContain('/directorio/');
  });
  it.each(['mago', 'maquillaje'])('%s: al registro de empresa solo va el enlace para salas', oficio => {
    pintar(oficio);
    expect(alRegistro().map(a => a.textContent)).toEqual(['Publica una oferta']);
    expect(document.body.textContent).not.toContain('Flash Booking');
  });
});
