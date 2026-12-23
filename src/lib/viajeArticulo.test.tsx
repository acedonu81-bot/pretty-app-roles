import { act, render } from '@testing-library/react';
import { Suspense } from 'react';
import { MemoryRouter, Route } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { cargarRuta, lazy, Rutas } from './rutas';
import { seAbrioDesde, viajarAArticulo, volverDeArticulo } from './viajeArticulo';

describe('rutas que se pueden pedir antes de abrirlas', () => {
  it('pinta la ruta como <Routes> y descarga solo la que se pide', async () => {
    const cargarA = vi.fn(async () => ({ default: () => <h1>Artículo A</h1> }));
    const cargarB = vi.fn(async () => ({ default: () => <h1>Artículo B</h1> }));
    const A = lazy(cargarA);
    const B = lazy(cargarB);
    const { findByText } = render(
      <MemoryRouter initialEntries={['/blog/a']}>
        <Suspense fallback={null}>
          <Rutas>
            <Route path="/blog/a" element={<A />} />
            <Route path="/blog/b" element={<B />} />
            <Route path="/fija" element={<p>Fija</p>} />
          </Rutas>
        </Suspense>
      </MemoryRouter>,
    );
    expect(await findByText('Artículo A')).toBeTruthy();
    expect(cargarB).not.toHaveBeenCalled();
    await act(async () => { await cargarRuta('/blog/b'); });
    expect(cargarB).toHaveBeenCalledTimes(1);
    expect(cargarRuta('/fija')).toBeNull();
    expect(cargarRuta('/no-existe')).toBeNull();
  });
});

it('sin View Transitions el enlace y el botón de volver van como siempre', () => {
  document.body.innerHTML = '<a data-articulo href="/blog/a"><h2 data-articulo-titulo>A</h2></a>';
  const no = () => { throw new Error('no debe navegar'); };
  expect(viajarAArticulo(document.querySelector('a')!, no)).toBe(false);
  expect(volverDeArticulo(no)).toBe(false);
  expect(seAbrioDesde('/blog')).toBe(false);
});
