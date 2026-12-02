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
  it('solicitud clicable con lo que piden, sin datos del cliente, y contacto en marcha', async () => {
    render(<MemoryRouter><MovimientoReciente /></MemoryRouter>);
    expect(await screen.findByText(/Nueva solicitud de DJ para una boda en Benicassim/)).toBeTruthy();
    expect(screen.getByText(/Cliente y DJ ya están hablando en Madrid/)).toBeTruthy();
    expect(screen.getAllByText('Ver qué piden →')).toHaveLength(1);

    fireEvent.click(screen.getByText('Ver qué piden →'));
    expect(await screen.findByText('10 sept 2027')).toBeTruthy();
    expect(screen.getByText('23:00 a 03:00')).toBeTruthy();
    expect(screen.getByText('80 a 150')).toBeTruthy();
    expect(screen.getByText('Reggaetón y urbano')).toBeTruthy();
    expect(screen.getByText('Remember, disco y pachanga')).toBeTruthy();
    // 2 dic 2026: que no parezca una solicitud propia con el contacto oculto.
    expect(document.body.textContent).toMatch(/Movimiento en XPEAK/);
    expect(document.body.textContent).not.toMatch(/Solicitud nueva/);
    expect(document.body.textContent).toMatch(/te llegan con aviso a Solicitudes/);
    expect(screen.getByRole('link', { name: /Hazte Premium/ }).getAttribute('href')).toBe('/dashboard?view=subscription');
    expect(document.body.textContent).not.toMatch(/@|Maria/);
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
