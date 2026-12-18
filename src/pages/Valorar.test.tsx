import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));

import Valorar from './Valorar';

const abrir = () => render(<HelmetProvider><Valorar /></HelmetProvider>);

describe('Valorar', () => {
  beforeEach(() => {
    invoke.mockReset();
    window.history.pushState({}, '', '/valorar?t=firma');
  });

  it('sin firma dice que el enlace no sirve y no llama a nada', async () => {
    window.history.pushState({}, '', '/valorar');
    abrir();
    expect(await screen.findByText('Este enlace ya no sirve')).toBeTruthy();
    expect(invoke).not.toHaveBeenCalled();
  });

  it('abrir el enlace solo consulta: no valora ni apunta nada', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null });
    abrir();
    expect(await screen.findByText('¿Contaste con DJ Poly?')).toBeTruthy();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][1].body.accion).toBe('ver');
  });

  it('no deja enviar sin nota, comentario y las 3 preguntas', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, quiero valorarlo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi valoración' }));
    expect(screen.getByText('Elige cuántas estrellas le das.')).toBeTruthy();
    expect(invoke).toHaveBeenCalledTimes(1);
  });

  it('envía la valoración completa una vez', async () => {
    invoke.mockResolvedValueOnce({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null })
      .mockResolvedValueOnce({ data: { ok: true, nombre: 'DJ Poly' }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, quiero valorarlo' }));
    fireEvent.click(screen.getByRole('radio', { name: '5 estrellas' }));
    for (const b of screen.getAllByRole('button', { name: 'Sí' })) fireEvent.click(b);
    fireEvent.change(screen.getByLabelText('Cuéntalo en dos líneas'), { target: { value: 'Todo genial' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi valoración' }));
    await waitFor(() => expect(screen.getByText('Gracias por valorar')).toBeTruthy());
    expect(invoke.mock.calls[1][1].body).toEqual({
      t: 'firma', accion: 'enviar', rating: 5, comment: 'Todo genial',
      llego_puntual: true, cumplio_acordado: true, volveria_contratar: true,
    });
  });

  it('«No, al final no» apunta la respuesta y no pide valoración', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'No, al final no' }));
    await waitFor(() => expect(screen.getByText('Entendido')).toBeTruthy());
    expect(invoke.mock.calls[1][1].body.accion).toBe('no');
  });
});
