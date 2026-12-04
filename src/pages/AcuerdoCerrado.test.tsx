import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';

const invoke = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } } }));

import AcuerdoCerrado from './AcuerdoCerrado';

const pintar = (query: string) => {
  window.history.pushState({}, '', `/acuerdo-cerrado${query}`);
  return render(<HelmetProvider><AcuerdoCerrado /></HelmetProvider>);
};
const ver = { ok: true, titulo: 'Boda en Casares', fecha: '2026-12-01', respuesta: null, esProfesional: false, anadido: false };

describe('AcuerdoCerrado', () => {
  beforeEach(() => { invoke.mockReset(); });

  it('sin enlace dice que no es válido', async () => {
    pintar('');
    expect(await screen.findByText('El enlace no es válido')).toBeTruthy();
    expect(invoke).not.toHaveBeenCalled();
  });

  it('abrir el enlace solo pregunta; responde al pulsar Sí', async () => {
    invoke.mockResolvedValueOnce({ data: ver, error: null });
    pintar('?t=abc');
    expect(await screen.findByText('¿Se cerró el acuerdo para Boda en Casares?')).toBeTruthy();
    expect(invoke).toHaveBeenCalledTimes(1);
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'si' }, error: null });
    fireEvent.click(screen.getByRole('button', { name: 'Sí, se cerró' }));
    await waitFor(() => expect(invoke).toHaveBeenLastCalledWith('acuerdo-cerrado-responder', { body: { t: 'abc', accion: 'responder', r: 'si' } }));
    expect(await screen.findByText('Gracias por contestar')).toBeTruthy();
  });

  it('el profesional que dice Sí puede añadirlo a su trayectoria', async () => {
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'si', esProfesional: true }, error: null });
    pintar('?t=abc');
    const boton = await screen.findByRole('button', { name: 'Añadir a mi trayectoria' });
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'si', esProfesional: true, anadido: true }, error: null });
    fireEvent.click(boton);
    await waitFor(() => expect(invoke).toHaveBeenLastCalledWith('acuerdo-cerrado-responder', { body: { t: 'abc', accion: 'anadir' } }));
    expect(await screen.findByText('Añadido a tu trayectoria')).toBeTruthy();
  });

  it('quien no es profesional no ve el botón de añadir', async () => {
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'si' }, error: null });
    pintar('?t=abc');
    await screen.findByText('Gracias por contestar');
    expect(screen.queryByRole('button', { name: 'Añadir a mi trayectoria' })).toBeNull();
  });

  it('con doble Sí, quien contrató ve el botón de valorar a la ficha del profesional', async () => {
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'si', valorarA: 'u-dj' }, error: null });
    pintar('?t=abc');
    const enlace = await screen.findByRole('link', { name: 'Valorar el servicio' });
    expect(enlace.getAttribute('href')).toBe('/p/u-dj#resenas');
  });

  it('si solo ha dicho Sí una parte, avisa de que falta la otra', async () => {
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'si', valorarA: null }, error: null });
    pintar('?t=abc');
    expect(await screen.findByText('Cuando la otra parte también lo confirme, podrás valorar el servicio.')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Valorar el servicio' })).toBeNull();
  });

  it('con doble Sí, el DJ ve el botón de valorar al organizador', async () => {
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'si', esProfesional: true, anadido: true, valorarOrganizador: true }, error: null });
    pintar('?t=abc');
    const enlace = await screen.findByRole('link', { name: 'Valorar al organizador' });
    expect(enlace.getAttribute('href')).toBe('/dashboard?view=flashbooking&tab=solicitudes&valorar=1');
  });

  it('quien dice No no ve nada de valorar', async () => {
    invoke.mockResolvedValueOnce({ data: { ...ver, respuesta: 'no', valorarA: null }, error: null });
    pintar('?t=abc');
    await screen.findByText('Gracias por contestar');
    expect(screen.queryByText(/valorar/i)).toBeNull();
  });

  it('quita el token de la barra de direcciones', async () => {
    invoke.mockResolvedValueOnce({ data: ver, error: null });
    pintar('?t=secreto');
    await screen.findByText('¿Se cerró el acuerdo para Boda en Casares?');
    expect(window.location.search).toBe('');
  });

  it('no promete lo que no es cierto sobre la otra parte', async () => {
    invoke.mockResolvedValueOnce({ data: ver, error: null });
    const { container } = pintar('?t=abc');
    await screen.findByText('¿Se cerró el acuerdo para Boda en Casares?');
    expect(container.textContent).not.toMatch(/No se lo contamos a la otra parte/);
  });

  describe('cliente: ¿con quién lo cerraste?', () => {
    const grupo = {
      ok: true, grupo: true, tipo: 'Cumpleaños', lugar: 'Madrid', fecha: '2026-12-19', elegido: null, valorarA: null,
      opciones: [
        { id: 'f1', nombre: 'deejayantuan', oficio: 'DJ', zona: 'Madrid', foto: '' },
        { id: 'f2', nombre: 'Dj Poly', oficio: 'DJ', zona: 'Madrid', foto: '' },
      ],
    };

    it('llega con el DJ del correo marcado y no contesta hasta pulsar Confirmar', async () => {
      invoke.mockResolvedValueOnce({ data: grupo, error: null });
      pintar('?t=abc&e=f2');
      expect(await screen.findByText('¿Con quién cerraste tu cumpleaños?')).toBeTruthy();
      expect(screen.getByRole('button', { name: /Dj Poly/ }).getAttribute('aria-pressed')).toBe('true');
      expect(invoke).toHaveBeenCalledTimes(1);
      invoke.mockResolvedValueOnce({ data: { ...grupo, elegido: 'f2' }, error: null });
      fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
      await waitFor(() => expect(invoke).toHaveBeenLastCalledWith('acuerdo-cerrado-responder', { body: { t: 'abc', accion: 'responder', eleccion: 'f2' } }));
      expect(await screen.findByText('Lo cerraste con Dj Poly.')).toBeTruthy();
      expect(screen.getByText('Cuando Dj Poly también lo confirme, podrás valorar el servicio.')).toBeTruthy();
    });

    it('sin marcar nada, Confirmar está apagado; se puede elegir ninguno', async () => {
      invoke.mockResolvedValueOnce({ data: grupo, error: null });
      pintar('?t=abc');
      const confirmar = await screen.findByRole('button', { name: 'Confirmar' }) as HTMLButtonElement;
      expect(confirmar.disabled).toBe(true);
      fireEvent.click(screen.getByRole('button', { name: 'Con ninguno de XPEAK' }));
      expect(confirmar.disabled).toBe(false);
    });

    it('si el DJ elegido también dijo Sí, puede valorarlo', async () => {
      invoke.mockResolvedValueOnce({ data: { ...grupo, elegido: 'f1', valorarA: 'u-dj' }, error: null });
      pintar('?t=abc');
      const enlace = await screen.findByRole('link', { name: 'Valorar a deejayantuan' });
      expect(enlace.getAttribute('href')).toBe('/p/u-dj#resenas');
    });
  });
});
