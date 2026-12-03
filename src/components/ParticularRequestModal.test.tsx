import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/metaPixel', () => ({ metaLead: vi.fn() }));

import ParticularRequestModal, { avisoPendiente } from './ParticularRequestModal';

// 4 dic 2026: "¿Dónde quieres recibir los presupuestos?" (opción A de Daniel).
describe('WhatsApp o correo', () => {
  it('por defecto WhatsApp, con el número obligatorio', () => {
    render(<ParticularRequestModal onClose={() => {}} />);
    expect(screen.getByRole('radio', { name: /WhatsApp/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText('Tu WhatsApp *')).toBeTruthy();
  });

  it('con Correo no se pide el teléfono', () => {
    render(<ParticularRequestModal onClose={() => {}} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Correo' }));
    expect(screen.queryByText('Tu WhatsApp *')).toBeNull();
  });

  it('el aviso del botón dice qué falta del WhatsApp', () => {
    expect(avisoPendiente([], { email: true, ciudad: true, telefono: false, whatsapp: true })).toBe('Pon tu WhatsApp (9 cifras) o elige Correo.');
    expect(avisoPendiente([], { email: true, ciudad: true, telefono: false })).toBe('Revisa el teléfono o déjalo en blanco.');
  });
});
