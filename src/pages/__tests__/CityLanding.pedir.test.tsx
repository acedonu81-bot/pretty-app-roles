import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('@/components/ParticularRequestModalLazy', () => ({
  default: ({ inicial }: { inicial?: { service?: string; location?: string } }) =>
    <div data-testid="formulario">{[inicial?.service ?? '', inicial?.location ?? ''].join('|')}</div>,
}));
import CityLanding from '../CityLanding';

const pintar = (oficio: string, ciudad = 'madrid') => render(
  <HelmetProvider><QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[`/contratar-${oficio}/${ciudad}`]}>
    <Routes><Route path={`/contratar-${oficio}/:ciudad`} element={<CityLanding />} /></Routes>
  </MemoryRouter></QueryClientProvider></HelmetProvider>,
);
const alRegistro = () => screen.getAllByRole('link').filter(a => a.getAttribute('href')?.includes('role=empresario'));
afterEach(cleanup);

// 31 dic 2026: el botón principal era «Publicar oferta» y mandaba al cliente al registro de empresa.
describe('páginas de oficio por ciudad: el cliente pide sin registrarse', () => {
  it.each([['mago', 'Animación'], ['disco-movil', 'Disco móvil'], ['camareros', 'Camareros']])('%s: el formulario está ya en la página con su servicio y antes que el texto', (oficio, servicio) => {
    pintar(oficio);
    const texto = document.querySelector('section p.leading-relaxed')!;
    expect(screen.getByTestId('formulario').compareDocumentPosition(texto) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByTestId('formulario').textContent).toBe(`${servicio}|Madrid`);
  });
  // Madrid y Barcelona (DJ) se están midiendo hasta mediados de enero: su orden no cambia.
  it('DJ en Barcelona sigue con el texto antes que el formulario, y un solo texto', () => {
    pintar('dj', 'barcelona');
    const textos = document.querySelectorAll('section p.sm\\:text-lg.leading-relaxed');
    expect(textos).toHaveLength(1);
    expect(textos[0].compareDocumentPosition(screen.getByTestId('formulario')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it.each([['camareros', 'barcelona'], ['dj', 'murcia']])('%s en %s: un formulario y un texto, sin prometer a nadie «ahora mismo»', (oficio, ciudad) => {
    pintar(oficio, ciudad);
    expect(screen.getAllByTestId('formulario')).toHaveLength(1);
    expect(document.querySelectorAll('section p.sm\\:text-lg.leading-relaxed')).toHaveLength(1);
    expect(document.body.textContent).not.toContain('disponibles ahora mismo');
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
