import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
import SolicitudesSinTerminar, { deDonde, dondeLoDejo, type Fila } from './SolicitudesSinTerminar';

const fila = (x: Partial<Fila>): Fila => ({
  id: 'a', updated_at: '2026-12-21T18:49:00Z', enviado: false, service: 'DJ', event_type: 'Boda', event_date: '2027-01-08',
  location: 'Madrid', name: null, email: null, phone: null, origen: null, entrada: null, ads: false, paso: null, senal: null, ...x,
});

describe('solicitudes sin terminar', () => {
  it('dice de dónde vino', () => {
    expect(deDonde(fila({ origen: 'www.google.com', entrada: '/blog/dj-bodas-granada' }))).toBe('Vino de Google y entró por /blog/dj-bodas-granada');
    expect(deDonde(fila({ origen: 'www.google.com', entrada: '/para-djs', ads: true }))).toBe('Vino de un anuncio y entró por /para-djs');
    expect(deDonde(fila({ entrada: '/' }))).toBe('Entró directo por la portada');
    expect(deDonde(fila({}))).toBe('No se sabe de dónde vino');
  });
  it('dice dónde lo dejó', () => {
    expect(dondeLoDejo(fila({ paso: 2 }))).toBe('Paso 2: no dejó sus datos');
    expect(dondeLoDejo(fila({ paso: 1 }))).toBe('Paso 1: no llegó a los datos');
    expect(dondeLoDejo(fila({ paso: 2, email: 'a@example.com' }))).toBe('Empezó a dejar sus datos y no envió');
    expect(dondeLoDejo(fila({ enviado: true, paso: 2 }))).toBe('Enviada, sin confirmar el correo');
    expect(dondeLoDejo(fila({}))).toBe('No le dio a enviar');
  });
  it('señala a quien parece un profesional y lo cuenta', async () => {
    rpc.mockResolvedValue({ data: [fila({ senal: 'para_djs' }), fila({ id: 'b' })], error: null });
    render(<SolicitudesSinTerminar />);
    const titulo = await screen.findByRole('button', { name: /Solicitudes sin terminar \(2\)/ });
    expect(screen.queryByText(/^Parece un profesional/)).toBeNull();
    fireEvent.click(titulo);
    expect(screen.getByText(/1 parece un profesional mirando/)).toBeTruthy();
    expect(screen.getAllByText(/^Parece un profesional/)).toHaveLength(1);
  });
});
