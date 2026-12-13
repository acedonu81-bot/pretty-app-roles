import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const rpc = vi.fn();
const upload = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...a: unknown[]) => rpc(...a),
    auth: { getUser: async () => ({ data: { user: { id: 'yo' } } }) },
    storage: { from: () => ({ upload: (...a: unknown[]) => upload(...a), getPublicUrl: (p: string) => ({ data: { publicUrl: p } }) }) },
  },
}));
vi.mock('@/lib/image', () => ({ compressImage: async (f: File) => f, MAX_RAW_IMAGE_MB: 25 }));

import PublicarAnuncio from './PublicarAnuncio';

const props = (extra = {}) => ({
  abierto: true, puedeTrabajo: true, esCliente: false, ciudadInicial: 'Madrid', usuarioId: 'yo',
  onCerrar: vi.fn(), onEnviado: vi.fn(), onVerPlan: vi.fn(), ...extra,
});

const rellenar = () => {
  fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Vendo altavoces de 12' } });
  fireEvent.change(screen.getByLabelText('Cuéntalo'), { target: { value: 'Muy cuidados, con fundas.' } });
};

beforeEach(() => { rpc.mockReset(); upload.mockReset(); });

describe('PublicarAnuncio', () => {
  it('sin plan, elegir Trabajo lleva al plan y no envía nada', () => {
    const p = props({ puedeTrabajo: false });
    render(<PublicarAnuncio {...p} />);
    fireEvent.click(screen.getByRole('button', { name: /^Trabajo/ }));
    expect(p.onVerPlan).toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });

  it('un cliente que elige Trabajo va al formulario de solicitud', () => {
    render(<PublicarAnuncio {...props({ esCliente: true })} />);
    fireEvent.click(screen.getByRole('button', { name: /^Trabajo/ }));
    expect(screen.getByRole('link', { name: /formulario de solicitud/i })).toBeTruthy();
  });

  it('envío correcto publica y avisa de la revisión', async () => {
    rpc.mockResolvedValue({ data: 'nuevo-id', error: null });
    const p = props();
    render(<PublicarAnuncio {...p} />);
    fireEvent.click(screen.getByRole('button', { name: /^Equipo y material/ }));
    rellenar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('tablon_publicar', expect.objectContaining({
      p_tipo: 'equipo', p_titulo: 'Vendo altavoces de 12', p_ciudad: 'Madrid', p_fecha: null,
    })));
    expect(await screen.findByText(/Sale en cuanto lo aprobemos/)).toBeTruthy();
    expect(p.onEnviado).toHaveBeenCalled();
  });

  it('error del servidor se explica en palabras', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'demasiados_pendientes' } });
    render(<PublicarAnuncio {...props()} />);
    fireEvent.click(screen.getByRole('button', { name: /^Equipo y material/ }));
    rellenar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByText(/5 anuncios esperando revisión/)).toBeTruthy();
  });

  it('la foto se sube con un nombre nuevo, sin el original', async () => {
    rpc.mockResolvedValue({ data: 'id', error: null });
    upload.mockResolvedValue({ error: null });
    render(<PublicarAnuncio {...props()} />);
    fireEvent.click(screen.getByRole('button', { name: /^Equipo y material/ }));
    rellenar();
    const f = new File(['x'], 'altavoces-de-maria-garcia.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText(/Añadir foto/), { target: { files: [f] } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    await waitFor(() => expect(upload).toHaveBeenCalled());
    const ruta = upload.mock.calls[0][0] as string;
    expect(ruta.startsWith('yo/')).toBe(true);
    expect(ruta).not.toMatch(/maria/);
  });

  it('rechaza una foto que no es JPG, PNG ni WebP', async () => {
    render(<PublicarAnuncio {...props()} />);
    fireEvent.click(screen.getByRole('button', { name: /^Equipo y material/ }));
    rellenar();
    fireEvent.change(screen.getByLabelText(/Añadir foto/), { target: { files: [new File(['x'], 'a.gif', { type: 'image/gif' })] } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByText(/JPG, PNG o WebP/)).toBeTruthy();
    expect(upload).not.toHaveBeenCalled();
  });

  it('en Trabajo no hay foto', () => {
    render(<PublicarAnuncio {...props()} />);
    fireEvent.click(screen.getByRole('button', { name: /^Trabajo/ }));
    expect(screen.queryByLabelText(/Añadir foto/)).toBeNull();
  });

  const rellenarDirecto = (enlace: string, hora = '20:00') => {
    fireEvent.click(screen.getByRole('button', { name: /^Evento/ }));
    rellenar();
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2030-01-12' } });
    fireEvent.change(screen.getByLabelText(/^Hora/), { target: { value: hora } });
    fireEvent.change(screen.getByLabelText(/Enlace del directo/), { target: { value: enlace } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
  };

  it('evento con enlace: publica y programa el directo', async () => {
    rpc.mockImplementation((fn: string) => Promise.resolve({ data: fn === 'tablon_publicar' ? 'id-1' : null, error: null }));
    render(<PublicarAnuncio {...props()} />);
    rellenarDirecto('www.twitch.tv/djana');
    await waitFor(() => expect(rpc).toHaveBeenCalledWith('tablon_programar_directo', { p_anuncio: 'id-1', p_url: 'https://www.twitch.tv/djana', p_horas: 2 }));
    expect(await screen.findByText(/se enciende solo/i)).toBeTruthy();
  });

  it('un enlace que no se puede emitir no publica nada', async () => {
    render(<PublicarAnuncio {...props()} />);
    rellenarDirecto('https://www.instagram.com/djana/live');
    expect((await screen.findByRole('alert')).textContent).toMatch(/Twitch, YouTube o Hearthis/);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('con enlace la hora es obligatoria', async () => {
    render(<PublicarAnuncio {...props()} />);
    rellenarDirecto('https://www.twitch.tv/djana', '');
    expect(await screen.findByText(/pon la hora/i)).toBeTruthy();
    expect(rpc).not.toHaveBeenCalled();
  });

  it('un cliente no ve la casilla del directo', () => {
    render(<PublicarAnuncio {...props({ esCliente: true })} />);
    fireEvent.click(screen.getByRole('button', { name: /^Evento/ }));
    expect(screen.queryByLabelText(/Enlace del directo/)).toBeNull();
  });
});
