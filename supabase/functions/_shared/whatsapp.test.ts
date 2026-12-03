// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { construirMensaje, decidirEnvio, normalizarTelefono, sufijoEnlace, tipoDeAviso, TOPE_DIARIO, type EstadoUsuario } from './whatsapp';

const base: EstadoUsuario = {
  tier: 'business', activo: true, optinAt: '2026-12-02T10:00:00Z',
  telefono: '612 345 678', enviadosHoy: 0,
};

describe('tipoDeAviso', () => {
  it('reconoce solicitudes y mensajes; los recordatorios no van por WhatsApp', () => {
    expect(tipoDeAviso('flash-rem-abc-24h', '/dashboard?view=flashbooking')).toBeNull();
    expect(tipoDeAviso('oferta-123', '/dashboard?view=flashbooking')).toBe('solicitud');
    expect(tipoDeAviso('elegido-9', null)).toBe('solicitud');
    expect(tipoDeAviso(null, '/dashboard?view=messages&c=1')).toBe('mensaje');
  });
  it('lo desconocido no se manda', () => {
    expect(tipoDeAviso('comunicado-1', '/dashboard?view=novedades')).toBeNull();
    expect(tipoDeAviso('anulada-1', '/x')).toBeNull();
  });
});

describe('normalizarTelefono', () => {
  it('formatos españoles e internacionales', () => {
    expect(normalizarTelefono('612 345 678')).toBe('34612345678');
    expect(normalizarTelefono('+34 612-345-678')).toBe('34612345678');
    expect(normalizarTelefono('0034612345678')).toBe('34612345678');
    expect(normalizarTelefono('+44 7911 123456')).toBe('447911123456');
  });
  it('rechaza basura', () => {
    expect(normalizarTelefono('')).toBeNull();
    expect(normalizarTelefono('hola')).toBeNull();
    expect(normalizarTelefono('12345')).toBeNull();
  });
});

describe('decidirEnvio', () => {
  it('Premium con opt-in y teléfono: envía', () => {
    expect(decidirEnvio(base)).toEqual({ enviar: true, telefono: '34612345678' });
  });
  it('los antiguos tiers premium cuentan', () => {
    expect(decidirEnvio({ ...base, tier: 'elite' }).enviar).toBe(true);
  });
  it('Profesional o sin plan: no', () => {
    expect(decidirEnvio({ ...base, tier: 'starter' })).toEqual({ enviar: false, motivo: 'no_premium' });
    expect(decidirEnvio({ ...base, tier: null })).toEqual({ enviar: false, motivo: 'no_premium' });
  });
  it('sin opt-in explícito: no', () => {
    expect(decidirEnvio({ ...base, activo: false }).enviar).toBe(false);
    expect(decidirEnvio({ ...base, optinAt: null }).enviar).toBe(false);
  });
  it('tope diario', () => {
    expect(decidirEnvio({ ...base, enviadosHoy: TOPE_DIARIO - 1 }).enviar).toBe(true);
    expect(decidirEnvio({ ...base, enviadosHoy: TOPE_DIARIO })).toEqual({ enviar: false, motivo: 'tope' });
  });
});

describe('construirMensaje', () => {
  it('plantilla de utilidad en español con dos variables recortadas', () => {
    const m = construirMensaje('34612345678', 'solicitud', 'DJ Prueba', 'x'.repeat(300));
    expect(m.template.name).toBe('xpeak_solicitud_nueva');
    expect(m.template.language.code).toBe('es');
    expect(m.template.components[0].parameters[1].text).toHaveLength(120);
  });
  it('variables vacías no rompen la plantilla (Meta rechaza texto vacío)', () => {
    const m = construirMensaje('34612345678', 'mensaje', '', '   ');
    expect(m.template.components[0].parameters.map((p) => p.text)).toEqual(['-', '-']);
  });
  it('servicio realizado: su plantilla y el enlace firmado sin el dominio', () => {
    const m = construirMensaje('34612345678', 'servicio', 'DJ', 'Boda en Madrid', 'https://xpeak.es/acuerdo-cerrado?t=abc.def');
    expect(m.template.name).toBe('xpeak_servicio_realizado');
    expect(m.template.components[1].parameters[0].text).toBe('acuerdo-cerrado?t=abc.def');
  });
  it('lleva el botón con el enlace del aviso', () => {
    const m = construirMensaje('34612345678', 'mensaje', 'DJ', 'hola', '/dashboard?view=messages');
    expect(m.template.components[1]).toEqual({
      type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: 'dashboard?view=messages' }],
    });
  });
});

describe('sufijoEnlace', () => {
  it('rutas internas sin la barra inicial', () => {
    expect(sufijoEnlace('/dashboard?view=flashbooking&tab=solicitudes')).toBe('dashboard?view=flashbooking&tab=solicitudes');
    expect(sufijoEnlace('https://xpeak.es/dashboard?view=messages')).toBe('dashboard?view=messages');
  });
  it('sin enlace o externo: al panel', () => {
    expect(sufijoEnlace(undefined)).toBe('dashboard');
    expect(sufijoEnlace('/')).toBe('dashboard');
    expect(sufijoEnlace('https://otra-web.com/x')).toBe('dashboard');
    expect(sufijoEnlace('//otra-web.com')).toBe('dashboard');
  });
});
