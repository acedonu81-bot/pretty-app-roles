import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const estado: { nivel: string; filas: unknown; error: boolean; filasColgadas?: boolean } = { nivel: 'base', filas: [], error: false };

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: vi.fn(async (fn: string) => {
      if (estado.error) throw new Error('caída');
      if (fn === 'movimiento_nivel') return { data: estado.nivel };
      if (fn === 'movimiento_reciente_pagina') return estado.filasColgadas ? new Promise(() => {}) : { data: estado.filas };
      if (fn === 'movimiento_resumen') return { data: { solicitudes: 4, conversaciones: 0, zonas: 2 } };
      return { data: null };
    }),
  },
}));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => ({ zone: 'Madrid' }) }));
vi.mock('@/lib/track', () => ({ logEvent: vi.fn() }));

import MovimientoView from '../MovimientoView';

const filaBase = {
  tipo: 'solicitud', servicio: 'dj', lugar: 'Madrid', creado: new Date().toISOString(),
  detalle: { fecha: 'diciembre', evento: 'Boda' }, oculto: ['personas', 'horario', 'musica'], muestra: false,
};

const pinta = () => render(<MemoryRouter><MovimientoView /></MemoryRouter>);

describe('MovimientoView', () => {
  beforeEach(() => { estado.nivel = 'base'; estado.filas = []; estado.error = false; estado.filasColgadas = false; });

  it('premium mientras cargan las solicitudes: nunca se le ofrece un plan inferior', async () => {
    estado.nivel = 'premium';
    estado.filasColgadas = true;
    pinta();
    expect(screen.queryByText(/Contesta a clientes con Profesional/)).toBeNull();
    expect(await screen.findByText('Eres Premium')).toBeTruthy();
    expect(screen.queryByText(/Contesta a clientes con Profesional/)).toBeNull();
  });

  it('nivel base: botón a Profesional, lo oculto con candado y relleno, cifras sin ceros', async () => {
    estado.filas = [filaBase];
    pinta();
    expect(await screen.findByText(/DJ para una boda/)).toBeTruthy();
    expect(screen.getAllByText('Contesta a clientes con Profesional · 6,99 €').length).toBeGreaterThan(0);
    expect(document.body.textContent).toMatch(/Invitados: con Profesional\. Horario y música: con Premium/);
    expect(document.body.textContent).toMatch(/4\s*solicitudes/);
    expect(document.body.textContent).not.toMatch(/0\s*clientes ya hablando/);
  });

  it('sin filas: estado vacío honesto', async () => {
    pinta();
    expect(await screen.findByText('Ahora mismo no hay solicitudes nuevas')).toBeTruthy();
    expect(document.querySelectorAll('article')).toHaveLength(0);
  });

  it('premium: sin botón de compra', async () => {
    estado.nivel = 'premium';
    estado.filas = [{ ...filaBase, oculto: [], detalle: { ...filaBase.detalle, horario: '23-3', n: 4 } }];
    pinta();
    expect(await screen.findByText('23:00 a 03:00')).toBeTruthy();
    expect(screen.queryByText(/Sube a Premium|Contesta a clientes con Profesional/)).toBeNull();
    expect(document.body.textContent).toMatch(/Eres Premium/);
  });

  it('si falla el servidor: estado vacío, sin romper', async () => {
    estado.error = true;
    pinta();
    expect(await screen.findByText('Ahora mismo no hay solicitudes nuevas')).toBeTruthy();
  });
});
