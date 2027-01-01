import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
import Valorar from '@/pages/Valorar';

const abrir = (q: string) => { window.history.pushState({}, '', `/valorar?${q}`); render(<HelmetProvider><Valorar /></HelmetProvider>); };
const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const pro = { ok: true, nombre: 'DJ Poly' };

describe('enlace «Pide tu reseña»', () => {
  beforeEach(() => invoke.mockReset());

  it('con estrellas, día, nombre y correo se envía y pide mirar el correo', async () => {
    invoke.mockResolvedValue({ data: pro, error: null });
    abrir('p=uid');
    fireEvent.click(await screen.findByRole('radio', { name: '5 estrellas' }));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi reseña' }));
    expect(screen.getByRole('alert').textContent).toMatch(/qué día/);
    fireEvent.change(screen.getByLabelText('¿Qué día fue?'), { target: { value: hoy } });
    fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Lucía' } });
    fireEvent.change(screen.getByLabelText('Tu correo'), { target: { value: 'lucia@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi reseña' }));
    expect(await screen.findByText(/mira tu correo/)).toBeTruthy();
    expect(invoke).toHaveBeenCalledTimes(2);
    expect(invoke.mock.calls[1]).toEqual(['resena-enlace', { body: expect.objectContaining({ p: 'uid', accion: 'enviar', rating: 5, event_date: hoy, nombre: 'Lucía', email: 'lucia@example.com', comment: '', llego_puntual: null }) }]);
  });

  it('si el servidor pone una pega, se enseña y no se pierde lo escrito', async () => {
    invoke.mockResolvedValueOnce({ data: pro, error: null }).mockResolvedValueOnce({ data: { ok: false, aviso: 'Ya has valorado a DJ Poly con ese correo.' }, error: null });
    abrir('p=uid');
    fireEvent.click(await screen.findByRole('radio', { name: '3 estrellas' }));
    fireEvent.change(screen.getByLabelText('¿Qué día fue?'), { target: { value: hoy } });
    fireEvent.change(screen.getByLabelText('Tu nombre'), { target: { value: 'Lucía' } });
    fireEvent.change(screen.getByLabelText('Tu correo'), { target: { value: 'lucia@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi reseña' }));
    expect(await screen.findByText(/Ya has valorado/)).toBeTruthy();
    expect((screen.getByLabelText('Tu nombre') as HTMLInputElement).value).toBe('Lucía');
  });

  it('abrir el correo no confirma: hace falta pulsar', async () => {
    invoke.mockResolvedValue({ data: { ...pro, rating: 4, comment: 'Muy bien', ya: false }, error: null });
    abrir('c=firma');
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar mi reseña' }));
    expect(await screen.findByText(/está confirmada/)).toBeTruthy();
    await waitFor(() => expect(invoke.mock.calls.map(x => x[1].body.accion)).toEqual(['ver', 'confirmar']));
  });

  it('un enlace malo lo dice', async () => {
    invoke.mockResolvedValue({ data: null, error: new Error('400') });
    abrir('c=mala');
    expect(await screen.findByText('Este enlace ya no sirve')).toBeTruthy();
  });
});
