import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('@/lib/metaPixel', () => ({ metaLead: vi.fn() }));

const logEvent = vi.hoisted(() => vi.fn());
vi.mock('@/lib/track', () => ({ logEvent }));

import ParticularRequestModal, { avisoPendiente } from './ParticularRequestModal';

// Paso 1 relleno (5 dic 2026: el formulario va en dos pasos).
function irAlPaso2() {
  const manana = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'Camareros', location: 'Madrid', eventType: 'Boda' }} />);
  fireEvent.change(document.querySelector('input[type="date"]')!, { target: { value: manana } });
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
}

describe('Dos pasos', () => {
  it('empieza por la fiesta, sin aviso de "Falta" ni datos de contacto', () => {
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños' }} />);
    expect(screen.getByText(/Paso 1 de 2/)).toBeTruthy();
    expect(screen.queryByText('Tu nombre *')).toBeNull();
    expect(screen.queryByText(/^Falta/)).toBeNull();
    // El tipo de evento viene de la página: no se pregunta.
    expect(screen.queryByText('Tipo de evento *')).toBeNull();
    expect(screen.getByText('Pides: DJ · Cumpleaños')).toBeTruthy();
  });

  it('con la fiesta completa pasa a los datos de contacto', () => {
    irAlPaso2();
    expect(screen.getByText(/Paso 2 de 2/)).toBeTruthy();
    expect(screen.getByText('Tu nombre *')).toBeTruthy();
  });
});

// 7 dic 2026: el paso 1 solo pide fecha, tipo y ciudad; lo demás sigue siendo obligatorio en el 2.
describe('Paso 1 corto', () => {
  it('no pide música, personas ni horario hasta el paso 2', () => {
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    expect(screen.queryByText(/Qué música quieres/)).toBeNull();
    expect(screen.queryByText(/Personas \(aprox/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(screen.getByText(/Qué música quieres/)).toBeTruthy();
    expect(screen.getByText(/Personas \(aprox/)).toBeTruthy();
  });

  it('en el paso 2 no deja enviar sin música, personas y horario', () => {
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.change(screen.getByPlaceholderText('Nombre'), { target: { value: 'Carmen' } });
    fireEvent.change(screen.getByPlaceholderText('tu@email.com'), { target: { value: 'carmen@gmail.com' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Correo' }));
    const enviar = () => screen.getByRole('button', { name: /Enviar/ }) as HTMLButtonElement;
    expect(enviar().disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Reggaetón y urbano' }));
    fireEvent.change(screen.getByDisplayValue('Elige'), { target: { value: 'Hasta 30' } });
    expect(enviar().disabled).toBe(true);
    fireEvent.change(screen.getByPlaceholderText('De 22:00 a 03:00'), { target: { value: 'De 20:00 a 23:00' } });
    expect(enviar().disabled).toBe(false);
  });
});

describe('Medición', () => {
  it('registra apertura, campo tocado (una vez, sin su valor), paso 2 y cierre', () => {
    logEvent.mockClear();
    render(<ParticularRequestModal onClose={() => {}} inicial={{ service: 'DJ', location: 'Madrid', eventType: 'Cumpleaños', date: '2099-01-10' }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    const nombre = screen.getByPlaceholderText('Nombre');
    fireEvent.change(nombre, { target: { value: 'Car' } });
    fireEvent.change(nombre, { target: { value: 'Carmen' } });
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    const d = logEvent.mock.calls.map(c => c[2] as string);
    expect(d).toEqual(['formulario abre servicio=DJ ads=no', 'formulario paso2 ads=no', 'formulario campo=name ads=no', 'formulario cierra paso=2 ads=no']);
    expect(d.join()).not.toContain('Carmen');
  });
});

// 4 dic 2026: "¿Dónde quieres recibir los presupuestos?" (opción A de Daniel).
describe('WhatsApp o correo', () => {
  it('por defecto WhatsApp, con el número obligatorio', () => {
    irAlPaso2();
    expect(screen.getByRole('radio', { name: /WhatsApp/ }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText('Tu WhatsApp *')).toBeTruthy();
  });

  it('con Correo no se pide el teléfono', () => {
    irAlPaso2();
    fireEvent.click(screen.getByRole('radio', { name: 'Correo' }));
    expect(screen.queryByText('Tu WhatsApp *')).toBeNull();
  });

  it('el aviso del botón dice qué falta del WhatsApp', () => {
    expect(avisoPendiente([], { email: true, ciudad: true, telefono: false, whatsapp: true })).toBe('Pon tu WhatsApp (9 cifras) o elige Correo.');
    expect(avisoPendiente([], { email: true, ciudad: true, telefono: false })).toBe('Revisa el teléfono o déjalo en blanco.');
  });
});
