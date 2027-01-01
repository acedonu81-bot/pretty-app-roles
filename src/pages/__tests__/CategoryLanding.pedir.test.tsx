import { it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('@/components/ParticularRequestModalLazy', () => ({
  default: ({ inicial }: { inicial?: { service?: string } }) => <div data-testid="formulario">{inicial?.service}</div>,
}));
import CategoryLanding from '../CategoryLanding';

const pintar = (oficio: string) => render(
  <HelmetProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[`/contratar-${oficio}`]}>
    <CategoryLanding />
  </MemoryRouter></QueryClientProvider></HelmetProvider>,
);
afterEach(cleanup);

// 1 ene 2027: a estas páginas llega la gente de los artículos de precios y no había dónde pedir.
it.each([['dj', 'DJ'], ['camareros', 'Camareros'], ['grupo-musical', 'Música en directo'], ['azafata', 'Azafatas']])(
  '/contratar-%s lleva su formulario y el botón de arriba va a él', (oficio, servicio) => {
    pintar(oficio);
    expect(screen.getByTestId('formulario').textContent).toBe(servicio);
    expect(document.querySelector('nav a[href="#pedir"]')).toBeTruthy();
    expect(document.getElementById('pedir')!.contains(screen.getByTestId('formulario'))).toBe(true);
  });
it('un oficio que el formulario no reparte sigue llevando a las fichas', () => {
  pintar('speaker');
  expect(screen.queryByTestId('formulario')).toBeNull();
  expect(screen.getAllByRole('link', { name: /Ver profesionales disponibles/ })).toHaveLength(2);
});
