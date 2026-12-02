import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const estado: { nivel: string; filas: unknown; error: boolean; filasColgadas?: boolean; admin: boolean; sim: string | null; apuntar?: unknown } = { nivel: 'base', filas: [], error: false, admin: false, sim: null };

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: vi.fn(async (fn: string) => {
      if (estado.error) throw new Error('caída');
      if (fn === 'movimiento_nivel') return { data: estado.nivel };
      if (fn === 'admin_ver_como_get') return { data: estado.sim, error: null };
      if (fn === 'admin_ver_como_set') { estado.sim = null; estado.nivel = 'premium'; return { data: null, error: null }; }
      if (fn === 'movimiento_reciente_pagina') return estado.filasColgadas ? new Promise(() => {}) : { data: estado.filas };
      if (fn === 'movimiento_apuntarme') return { data: estado.apuntar ?? { ok: true }, error: null };
      if (fn === 'movimiento_resumen') return { data: { solicitudes: 4, conversaciones: 0, zonas: 2 } };
      return { data: null };
    }),
  },
}));
vi.mock('@/hooks/useProfile', () => ({ useProfile: () => ({ zone: 'Madrid' }) }));
vi.mock('@/hooks/useIsAdmin', () => ({ useIsAdmin: () => ({ isAdmin: estado.admin, loading: false }) }));
vi.mock('@/lib/track', () => ({ logEvent: vi.fn() }));

import MovimientoView from '../MovimientoView';

const filaBase = {
  tipo: 'solicitud', servicio: 'dj', lugar: 'Madrid', creado: new Date().toISOString(),
  detalle: { fecha: 'diciembre', evento: 'Boda' }, oculto: ['personas', 'horario', 'musica'], muestra: false,
};

const pinta = () => render(<MemoryRouter><MovimientoView /></MemoryRouter>);

describe('MovimientoView', () => {
  beforeEach(() => { vi.clearAllMocks(); estado.nivel = 'base'; estado.filas = []; estado.error = false; estado.filasColgadas = false; estado.admin = false; estado.sim = null; estado.apuntar = undefined; });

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

  it('admin simulando: aviso fijo con el nivel y botón para volver a Premium', async () => {
    estado.admin = true; estado.sim = 'base'; estado.filas = [filaBase];
    pinta();
    expect(await screen.findByText(/Estás viendo como: Nivel base/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Volver a Premium/ }));
    await waitFor(() => expect(screen.queryByText(/Estás viendo como/)).toBeNull());
    expect((await screen.findAllByText('Eres Premium')).length).toBeGreaterThan(0);
  });

  it('un usuario que no es admin nunca ve el aviso ni consulta el "ver como"', async () => {
    estado.admin = false; estado.sim = 'base'; estado.filas = [filaBase];
    pinta();
    expect(await screen.findByText(/DJ para una boda/)).toBeTruthy();
    expect(screen.queryByText(/Estás viendo como/)).toBeNull();
    const { supabase } = await import('@/integrations/supabase/client');
    expect((supabase.rpc as unknown as { mock: { calls: string[][] } }).mock.calls.some(c => c[0] === 'admin_ver_como_get')).toBe(false);
  });

  describe('Me apunto', () => {
    const abierta = { abierta: true, puede: true, apuntado: false, plazas: 2, si: 1, clave: 'clave-1' };

    it('premium que puede: ve cuántos pueden, las plazas y al pulsar se apunta con la clave', async () => {
      estado.nivel = 'premium';
      estado.filas = [{ ...filaBase, oculto: [], apunte: abierta }];
      pinta();
      expect(await screen.findByText('Abierta a Premium')).toBeTruthy();
      expect(screen.getByText('Solo 1 profesional ha dicho que puede')).toBeTruthy();
      expect(screen.getByText('Quedan 2 plazas')).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Me apunto' }));
      expect(await screen.findByText('Te has apuntado')).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Ver en Solicitudes' }).getAttribute('href')).toBe('/dashboard?view=flashbooking&tab=solicitudes');
      const { supabase } = await import('@/integrations/supabase/client');
      expect((supabase.rpc as unknown as { mock: { calls: unknown[][] } }).mock.calls).toContainEqual(['movimiento_apuntarme', { p_clave: 'clave-1', p_servicio: 'dj' }]);
    });

    it('si el servidor dice que ya no hay plazas: lo explica y no marca apuntado', async () => {
      estado.nivel = 'premium';
      estado.apuntar = { ok: false, motivo: 'sin_plazas' };
      estado.filas = [{ ...filaBase, oculto: [], apunte: abierta }];
      pinta();
      fireEvent.click(await screen.findByRole('button', { name: 'Me apunto' }));
      expect(await screen.findByText(/Ya se han apuntado 3 profesionales/)).toBeTruthy();
      expect(screen.queryByText('Te has apuntado')).toBeNull();
    });

    it('profesional con una abierta: candado y Sube a Premium, sin botón de apuntarse', async () => {
      estado.nivel = 'profesional';
      estado.filas = [{ ...filaBase, apunte: { abierta: true } }];
      pinta();
      expect(await screen.findByText('Abierta a Premium')).toBeTruthy();
      expect(screen.getByText(/Con Premium podrías apuntarte a esta solicitud/)).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Me apunto' })).toBeNull();
    });

    it('premium ya apuntado: estado verde al cargar', async () => {
      estado.nivel = 'premium';
      estado.filas = [{ ...filaBase, oculto: [], apunte: { ...abierta, puede: false, apuntado: true, clave: undefined } }];
      pinta();
      expect(await screen.findByText('Te has apuntado')).toBeTruthy();
      expect(screen.queryByText('Abierta a Premium')).toBeNull();
    });

    it('el lateral de Premium cuenta la ventaja', async () => {
      estado.nivel = 'premium';
      pinta();
      expect(await screen.findByText(/Si una solicitud de tu zona tiene pocas respuestas, puedes apuntarte/)).toBeTruthy();
    });
  });

  // 2-3 dic 2026: la página solo cargaba al abrirla; un cliente que empezaba a
  // hablar con otro DJ no se veía hasta recargar a mano.
  describe('se refresca sola', () => {
    it('al volver a la pestaña vuelve a pedir las solicitudes, sin contar otra visita', async () => {
      const { supabase } = await import('@/integrations/supabase/client');
      const { logEvent } = await import('@/lib/track');
      const pedidas = () => (supabase.rpc as unknown as { mock: { calls: string[][] } }).mock.calls.filter(c => c[0] === 'movimiento_reciente_pagina').length;
      pinta();
      await waitFor(() => expect(pedidas()).toBe(1));
      await waitFor(() => expect(logEvent).toHaveBeenCalledTimes(1));
      fireEvent(document, new Event('visibilitychange'));
      await waitFor(() => expect(pedidas()).toBe(2));
      await new Promise(r => setTimeout(r, 20));
      expect(logEvent).toHaveBeenCalledTimes(1);
    });
  });
});
