import { describe, it, expect } from 'vitest';
import { leerRespuestaConfirmar, tokenDeAcceso, destinoPanel, rutaFiesta } from './particularAcceso';
import { avisoPendiente } from '@/components/ParticularRequestModal';

describe('leerRespuestaConfirmar', () => {
  it('confirmación correcta con acceso', () => {
    expect(leerRespuestaConfirmar(200, { ok: true, enviadas: 5, servicio: 'DJ', acceso: 'https://xpeak.es/acceso?t=a.b' }))
      .toEqual({ estado: 'ok', enviadas: 5, servicio: 'DJ', acceso: 'https://xpeak.es/acceso?t=a.b', ya: false, profesional: null, claveAnulada: false });
  });
  it('solicitud directa: trae el nombre del profesional', () => {
    expect(leerRespuestaConfirmar(200, { ok: true, enviadas: 1, servicio: 'DJ', profesional: ' Saad ' }))
      .toMatchObject({ estado: 'ok', enviadas: 1, profesional: 'Saad' });
  });
  it('contraseña anterior anulada: solo con true', () => {
    expect(leerRespuestaConfirmar(200, { ok: true, clave_anulada: true })).toMatchObject({ claveAnulada: true });
    expect(leerRespuestaConfirmar(200, { ok: true, clave_anulada: 'true' })).toMatchObject({ claveAnulada: false });
  });
  it('doble pulsación (ya)', () => {
    expect(leerRespuestaConfirmar(200, { ok: true, ya: true, servicio: 'DJ' })).toMatchObject({ estado: 'ok', ya: true, enviadas: null, acceso: null });
  });
  it('enlace caducado: error con motivo, no se reintenta', () => {
    expect(leerRespuestaConfirmar(400, { error: 'El enlace ha caducado' })).toEqual({ estado: 'error', motivo: 'El enlace ha caducado' });
  });
  it('sin red o error del servidor: se reintenta', () => {
    expect(leerRespuestaConfirmar(0, null)).toEqual({ estado: 'reintentar' });
    expect(leerRespuestaConfirmar(500, { error: 'x' })).toEqual({ estado: 'reintentar' });
  });
  it('200 sin ok es error', () => {
    expect(leerRespuestaConfirmar(200, { error: 'Faltan datos' })).toEqual({ estado: 'error', motivo: 'Faltan datos' });
  });
});

describe('tokenDeAcceso', () => {
  it('saca el token del enlace firmado', () => {
    expect(tokenDeAcceso('https://xpeak.es/acceso?t=abc_-1.XYZ-_9')).toBe('abc_-1.XYZ-_9');
  });
  it('rechaza otros dominios, rutas o tokens raros', () => {
    expect(tokenDeAcceso('https://evil.es/acceso?t=a.b')).toBeNull();
    expect(tokenDeAcceso('https://xpeak.es/otra?t=a.b')).toBeNull();
    expect(tokenDeAcceso('https://xpeak.es/acceso?t=<script>')).toBeNull();
    expect(tokenDeAcceso(null)).toBeNull();
    expect(tokenDeAcceso('no es url')).toBeNull();
  });
});

describe('rutaFiesta', () => {
  it('solo la página «Tu fiesta» de xpeak.es', () => {
    expect(rutaFiesta('https://xpeak.es/mi-fiesta?t=abc_-1.XYZ-_9')).toBe('/mi-fiesta?t=abc_-1.XYZ-_9');
    for (const malo of [null, undefined, '', 'https://evil.es/mi-fiesta?t=a.b', 'https://xpeak.es/acceso?t=a.b', 'https://xpeak.es/mi-fiesta?t=<x>', 'javascript:alert(1)'])
      expect(rutaFiesta(malo)).toBeNull();
  });
});

describe('destinoPanel', () => {
  it('solo rutas del panel', () => {
    expect(destinoPanel('/dashboard?view=messages')).toBe('/dashboard?view=messages');
    expect(destinoPanel('https://evil.es')).toBe('/dashboard?view=messages');
    expect(destinoPanel('//evil.es')).toBe('/dashboard?view=messages');
    expect(destinoPanel(undefined)).toBe('/dashboard?view=messages');
  });
});

describe('avisoPendiente', () => {
  const ok = { email: true, ciudad: true, telefono: true };
  it('corto con muchos datos pendientes', () => {
    expect(avisoPendiente(['la fecha del evento', 'tu nombre', 'el horario', 'el tipo de evento'], ok))
      .toBe('Falta la fecha del evento, tu nombre y 2 datos más.');
  });
  it('dice por qué sigue gris aunque no falte ningún dato', () => {
    expect(avisoPendiente([], { ...ok, email: false })).toMatch(/email/);
    expect(avisoPendiente([], { ...ok, telefono: false })).toMatch(/WhatsApp/);
    expect(avisoPendiente([], ok)).toBe('');
  });
});
