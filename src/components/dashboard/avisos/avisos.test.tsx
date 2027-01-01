import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { tarjetasDe, temaDe, type AvisoBD } from './avisos';
import BandejaAvisos from './BandejaAvisos';

const AHORA = Date.parse('2027-01-01T18:00:00Z');
const bd = (id: string, type: string, title: string, link: string | null, min = 5): AvisoBD =>
  ({ id, type, title, body: 'Texto', link, is_read: false, created_at: new Date(AHORA - min * 60000).toISOString() });
const NADA = { solicitudes: 0, mensajes: 0 };

describe('tarjetas de la bandeja de avisos', () => {
  it('reparte cada tipo real en su tema', () => {
    for (const t of ['booking', 'booking_reminder', 'event_request', 'event_response', 'reserva_disponible', 'reserva_rejected', 'precio_pendiente', 'contratado', 'contratacion_anulada', 'no_seleccionado', 'preseleccionado', 'solicitud_resuelta', 'admin_booking', 'admin_contratacion'])
      expect(temaDe(t), t).toBe('Solicitudes');
    for (const t of ['comunicado', 'pide_resena', 'aviso_tarifa', 'seguridad', 'ficha3d', 'admin_comentario', 'un_tipo_nuevo'])
      expect(temaDe(t), t).toBe('Novedades');
    expect(temaDe('message')).toBe('Mensajes');
  });

  it('junta los mensajes de la misma persona y los apaga todos a la vez', () => {
    const t = tarjetasDe([bd('1', 'message', 'Marta te ha escrito', '/dashboard?view=messages'), bd('2', 'message', 'Luis te ha escrito', '/x'), bd('3', 'message', 'Marta te ha escrito', '/x', 60)], false, NADA, AHORA);
    expect(t).toHaveLength(2);
    expect(t[0].ids).toEqual(['1', '3']);
    expect(t[0].cuando).toBe('Hace 5 min, 2 mensajes');
  });

  it('no enseña el correo de quien no puso su nombre', () => {
    expect(tarjetasDe([bd('1', 'message', 'abc@ejemplo.invalid te ha escrito', '/x')], false, NADA, AHORA)[0].titulo).toBe('Alguien te ha escrito');
  });

  it('«Contestar» lleva al profesional a sus solicitudes, no a las ofertas', () => {
    const a = [bd('1', 'booking', 'Nueva solicitud', '/dashboard?view=flashbooking')];
    expect(tarjetasDe(a, false, NADA, AHORA)[0]).toMatchObject({ boton: 'Contestar', link: '/dashboard?view=flashbooking&tab=solicitudes' });
    expect(tarjetasDe(a, true, NADA, AHORA)[0].link).toBe('/dashboard?view=flashbooking');
    expect(tarjetasDe([bd('1', 'booking', 'Nueva solicitud', '/x', 60 * 24 * 9)], false, NADA, AHORA)[0].boton).toBe('Ver la solicitud');
  });

  it('los contadores en vivo no cuentan dos veces lo que ya tiene aviso', () => {
    const vivos = { solicitudes: 1, mensajes: 3 };
    const con = tarjetasDe([bd('1', 'message', 'Marta te ha escrito', '/x'), bd('2', 'booking', 'Nueva solicitud', '/x')], false, vivos, AHORA);
    expect(con).toHaveLength(2);
    const sin = tarjetasDe([], false, vivos, AHORA);
    expect(sin.map(t => t.titulo)).toEqual(['Tienes 1 solicitud por contestar', 'Tienes 3 mensajes sin leer']);
    expect(sin.every(t => !t.sePuedeLeer)).toBe(true);
  });
});

describe('BandejaAvisos', () => {
  const avisos = tarjetasDe([bd('1', 'booking', 'Nueva solicitud', '/a'), bd('2', 'message', 'Marta te ha escrito', '/b'), bd('3', 'comunicado', 'Noticia', '/c')], false, NADA, AHORA);
  const montar = (lista = avisos) => {
    const onAbrir = vi.fn(), onLeidos = vi.fn();
    render(<BandejaAvisos avisos={lista} onAbrir={onAbrir} onLeidos={onLeidos} />);
    fireEvent.click(screen.getByRole('button', { name: /^Avisos/ }));
    return { onAbrir, onLeidos, panel: screen.getByRole('dialog', { name: 'Avisos' }) };
  };

  it('cerrar la bandeja no marca nada como leído', async () => {
    const { onAbrir, onLeidos, panel } = montar();
    fireEvent.click(within(panel).getByRole('button', { name: 'Cerrar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(onAbrir).not.toHaveBeenCalled();
    expect(onLeidos).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Avisos, 3 sin leer' })).toBeInTheDocument();
  });

  it('cada pestaña enseña lo suyo y solo marca como leído lo que se ve', () => {
    const { onLeidos, panel } = montar();
    expect(within(panel).getAllByRole('article')).toHaveLength(3);
    fireEvent.click(within(panel).getByRole('button', { name: 'Mensajes' }));
    expect(within(panel).getAllByRole('article')).toHaveLength(1);
    fireEvent.click(within(panel).getByRole('button', { name: 'Marcar como leídos' }));
    expect(onLeidos).toHaveBeenCalledWith([avisos[1]]);
  });

  it('el botón de la tarjeta abre ese aviso y cierra la bandeja', async () => {
    const { onAbrir, panel } = montar();
    fireEvent.click(within(panel).getByRole('button', { name: 'Contestar: Nueva solicitud' }));
    expect(onAbrir).toHaveBeenCalledWith(avisos[0]);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('sin avisos lo dice y no ofrece marcar nada', () => {
    const { panel } = montar([]);
    expect(within(panel).getByText('No tienes avisos pendientes.')).toBeInTheDocument();
    expect(within(panel).queryByRole('button', { name: 'Marcar como leídos' })).toBeNull();
  });
});
