import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
import AdminInvitaciones, { type Creada } from './AdminInvitaciones';

const creada = (n: number, x: Partial<Creada> = {}): Creada => ({
  id: String(n), creada_en: '2026-12-30T16:13:00Z', correo: `persona${n}@example.com`, nombre: `Persona ${n}`,
  origen: 'web', tipo: 'Cumpleaños', festejado: 'Lola', fecha: '2027-01-15', respuestas: 0, ...x,
});
const pinta = (creadas?: Creada[]) => {
  rpc.mockResolvedValue({ data: { pasos: {}, ventas: 0, gratis: creadas?.length ?? 1, cobrado: 0, devuelto: 0, productos: [], activas: 0, visitas: 0, respuestas: 0, creadas }, error: null });
  render(<AdminInvitaciones />);
};

describe('quién crea las invitaciones', () => {
  it('dice quién, para qué fiesta y de dónde vino', async () => {
    pinta([creada(1, { origen: 'solicitud', respuestas: 2 })]);
    expect(await screen.findByText('Persona 1')).toBeTruthy();
    expect(screen.getByText('persona1@example.com')).toBeTruthy();
    expect(screen.getByText('Cumpleaños de Lola, 15 ene 2027')).toBeTruthy();
    expect(screen.getByText('Creada el 30 dic, 17:13, tras pedir un profesional. 2 respuestas')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Ver/ })).toBeNull();
  });
  it('sin nombre enseña el correo una vez, y una ya borrada lo dice', async () => {
    pinta([creada(1, { nombre: null }), creada(2, { nombre: null, correo: null, origen: null, tipo: null, festejado: null, fecha: null })]);
    expect(await screen.findAllByText('persona1@example.com')).toHaveLength(1);
    expect(screen.getByText('Invitación ya borrada')).toBeTruthy();
  });
  it('tres caben; con más, «Ver más» despliega el resto y se recoge', async () => {
    pinta([1, 2, 3, 4, 5, 6].map(n => creada(n)));
    expect(await screen.findByText('Persona 3')).toBeTruthy();
    expect(screen.queryByText('Persona 4')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ver más (3)' }));
    expect(screen.getByText('Persona 6')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ver menos' }));
    expect(screen.queryByText('Persona 4')).toBeNull();
  });
  it('con la función antigua, sin lista, no falla', async () => {
    pinta(undefined);
    expect(await screen.findByText('invitación creada gratis')).toBeTruthy();
  });
});
