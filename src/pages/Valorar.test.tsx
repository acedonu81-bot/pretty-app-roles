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

  it('no deja enviar sin estrellas', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, quiero valorarlo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi valoración' }));
    expect(screen.getByText('Elige cuántas estrellas le das.')).toBeTruthy();
    expect(invoke.mock.calls.map((c) => c[1].body.accion)).toEqual(['ver', 'contrate']);
  });

  it('con solo las estrellas ya se puede enviar', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, quiero valorarlo' }));
    fireEvent.click(screen.getByRole('radio', { name: '4 estrellas' }));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi valoración' }));
    await waitFor(() => expect(screen.getByText('Gracias por valorar')).toBeTruthy());
    expect(invoke.mock.calls[2][1].body).toMatchObject({ rating: 4, comment: '', llego_puntual: null });
  });

  it('envía la valoración completa una vez', async () => {
    invoke.mockResolvedValueOnce({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null })
      .mockResolvedValueOnce({ data: { ok: true }, error: null })
      .mockResolvedValueOnce({ data: { ok: true, nombre: 'DJ Poly' }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, quiero valorarlo' }));
    fireEvent.click(screen.getByRole('radio', { name: '5 estrellas' }));
    for (const b of screen.getAllByRole('button', { name: 'Sí' })) fireEvent.click(b);
    fireEvent.change(screen.getByLabelText(/Cuéntalo en dos líneas/), { target: { value: 'Todo genial' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi valoración' }));
    await waitFor(() => expect(screen.getByText('Gracias por valorar')).toBeTruthy());
    expect(invoke.mock.calls[2][1].body).toEqual({
      t: 'firma', accion: 'enviar', rating: 5, comment: 'Todo genial',
      llego_puntual: true, cumplio_acordado: true, volveria_contratar: true,
    });
  });

  it('«Sí» cierra la reserva y el precio final viaja con la valoración', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, quiero valorarlo' }));
    await waitFor(() => expect(invoke.mock.calls[1][1].body.accion).toBe('contrate'));
    fireEvent.click(screen.getByRole('radio', { name: '4 estrellas' }));
    for (const b of screen.getAllByRole('button', { name: 'Sí' })) fireEvent.click(b);
    fireEvent.change(screen.getByLabelText(/¿Cuánto pagaste al final\?/), { target: { value: '390' } });
    fireEvent.change(screen.getByLabelText(/Cuéntalo en dos líneas/), { target: { value: 'Muy bien' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi valoración' }));
    await waitFor(() => expect(invoke.mock.calls[2][1].body.precio).toBe('390'));
  });

  it('«No, al final no» apunta la respuesta y no pide valoración', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'DJ Poly', ya: false }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'No, al final no' }));
    await waitFor(() => expect(screen.getByText('Entendido')).toBeTruthy());
    expect(invoke.mock.calls[1][1].body.accion).toBe('no');
  });

  it('al valorar enseña lo que el profesional escribió de ella; antes no', async () => {
    invoke.mockResolvedValueOnce({ data: { ok: true, nombre: 'Alvany', ya: false, suya: null }, error: null })
      .mockResolvedValueOnce({ data: { ok: true }, error: null })
      .mockResolvedValueOnce({ data: { ok: true, nombre: 'Alvany', suya: { rating: 5, comment: 'Una maravilla, atenta' } }, error: null });
    abrir();
    fireEvent.click(await screen.findByRole('button', { name: 'Sí, quiero valorarlo' }));
    expect(screen.queryByText('Una maravilla, atenta')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '5 estrellas' }));
    for (const b of screen.getAllByRole('button', { name: 'Sí' })) fireEvent.click(b);
    fireEvent.change(screen.getByLabelText(/Cuéntalo en dos líneas/), { target: { value: 'Todo genial' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi valoración' }));
    expect(await screen.findByText('Una maravilla, atenta')).toBeTruthy();
    expect(screen.getByText('Lo que Alvany ha escrito de ti')).toBeTruthy();
  });

  it('si ya había valorado, al abrir el enlace ve lo que le escribieron', async () => {
    invoke.mockResolvedValue({ data: { ok: true, nombre: 'Alvany', ya: true, suya: { rating: 4, comment: 'Gran clienta' } }, error: null });
    abrir();
    expect(await screen.findByText('Gran clienta')).toBeTruthy();
  });
});
