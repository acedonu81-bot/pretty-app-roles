import { beforeEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { leerBorrador } from '../borrador';
import { hoyMadrid, validarDatos } from '../reglas';
import { datosDe, DISENOS } from './piezas';
import CumplePage from './CumplePage';

vi.mock('@/lib/track', () => ({ logEvent: vi.fn(), logEventDirecto: vi.fn() }));
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
});
const abrir = () => render(
  <HelmetProvider><MemoryRouter initialEntries={['/invitaciones/cumpleanos']}><Routes>
    <Route path="/invitaciones/cumpleanos" element={<CumplePage />} /><Route path="/invitaciones/crear" element={<p>Creador</p>} />
  </Routes></MemoryRouter></HelmetProvider>);

it('todos los ejemplos son cumpleaños válidos, también los de diseños pensados para otra fiesta', () => {
  for (const g of ['adultos', 'ninos'] as const) for (const id of DISENOS[g]) {
    const d = datosDe(id, g);
    expect(d.tipo).toBe('Cumpleaños');
    expect(validarDatos(d, hoyMadrid()).ok, id).toBe(true);
    if (g === 'ninos') expect(Number(d.edad), id).toBeLessThanOrEqual(11);
  }
});
it('con nombre y sin edad no enseña la edad del ejemplo', () => expect(datosDe('espejos', 'adultos', 'Paco').edad).toBe(''));
it('lleva al creador el diseño, el nombre y la edad', () => {
  abrir();
  fireEvent.change(screen.getByLabelText('¿Quién cumple?'), { target: { value: 'Valentina' } });
  fireEvent.change(screen.getByLabelText('¿Cuántos?'), { target: { value: '07a' } });
  fireEvent.click(screen.getByRole('button', { name: 'Ver el diseño Fondo del mar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Hacer mi invitación' }));
  expect(screen.getByText('Creador')).toBeTruthy();
  expect(leerBorrador()).toMatchObject({ plantilla: 'papel', datos: { tipo: 'Cumpleaños', nombre: 'Valentina', edad: '7' } });
});
it('lo que contesta el invitado sale en la lista, y se puede cambiar', () => {
  abrir();
  fireEvent.click(screen.getByRole('button', { name: 'Sí, voy' }));
  expect(screen.getByText('Tú')).toBeTruthy();
  expect(screen.getByText('viene')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'No puedo' }));
  expect(screen.getByText('No puede')).toBeTruthy();
  expect(screen.getByText('vienen')).toBeTruthy();
});
