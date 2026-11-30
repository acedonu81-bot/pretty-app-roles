import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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
  it('solicitud clicable con lo que piden, sin datos del cliente, y contacto cerrado', async () => {
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    expect(await screen.findByText(/Nueva solicitud de DJ para una boda en Benicassim/)).toBeTruthy();
    expect(screen.getByText(/Contacto cerrado por ambas partes: DJ en Madrid/)).toBeTruthy();
    expect(screen.getAllByText('Ver qué piden →')).toHaveLength(1);

    fireEvent.click(screen.getByText('Ver qué piden →'));
    expect(await screen.findByText('10 sept 2027')).toBeTruthy();
    expect(screen.getByText('23:00 a 03:00')).toBeTruthy();
    expect(screen.getByText('80 a 150')).toBeTruthy();
    expect(screen.getByText('Reggaetón y urbano')).toBeTruthy();
    expect(screen.getByText('Remember, disco y pachanga')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Hazte Premium/ }).getAttribute('href')).toBe('/precios');
    expect(document.body.textContent).not.toMatch(/@|Maria/);
  });
});
