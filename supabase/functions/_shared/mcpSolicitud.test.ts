// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { CORREO_REVISION, esRevision, origenIA, paraLog, prepararSolicitud, ROLES_REPARTIBLES, TEXTO_REVISION, textoSolicitud } from './mcpSolicitud';

const DJ_ID = '9c94a53b-0532-45ac-af69-488329a5d73f';
const base = {
  rol: 'dj', nombre_solicitante: 'Marta Ruiz', contacto_solicitante: ' Marta@Example.com ',
  fecha_evento: '2027-03-14', ubicacion_evento: 'Torrejón de Ardoz', tipo_evento: 'Cumpleaños',
};
const cuerpo = (args: Record<string, unknown>) => {
  const r = prepararSolicitud(args, 'ia|chatgpt');
  if (!r.ok) throw new Error(r.error);
  return r.body;
};
const fallo = (args: Record<string, unknown>) => {
  const r = prepararSolicitud(args, 'ia|chatgpt');
  return r.ok ? null : r.error;
};

describe('prepararSolicitud', () => {
  it('sin elegir profesional, la solicitud va a varios: sin profesional_id y con el servicio del formulario', () => {
    const b = cuerpo(base);
    expect(b).toMatchObject({
      name: 'Marta Ruiz', email: 'marta@example.com', eventType: 'Cumpleaños', service: 'DJ',
      date: '2027-03-14', location: 'Torrejón de Ardoz', origen: 'ia|chatgpt',
    });
    expect(b.profesional_id).toBeUndefined();
  });

  it('con un profesional elegido, va solo a él', () => {
    expect(cuerpo({ ...base, professional_user_id: DJ_ID }).profesional_id).toBe(DJ_ID);
  });

  it('con un profesional elegido no hace falta el rol: lo pone XPEAK', () => {
    const { rol: _rol, ...sinRol } = base;
    const b = cuerpo({ ...sinRol, professional_user_id: DJ_ID });
    expect(b.service).toBe('');
  });

  it('pasa los datos opcionales: personas, horario, estilos de música y detalles', () => {
    expect(cuerpo({ ...base, personas: '60', horario: '21:00 a 02:00', estilos_musica: ['Reggaetón y urbano', 'Inventado'], descripcion: 'En un local' }))
      .toMatchObject({ personas: '60', horario: '21:00 a 02:00', musica: 'Reggaetón y urbano', message: 'En un local' });
  });

  it('cada rol usa un servicio que particular-solicitud reparte a ese mismo rol', () => {
    // Si allí cambia el nombre de un servicio, la solicitud se quedaría sin destinatarios.
    const fuente = readFileSync('supabase/functions/particular-solicitud/index.ts', 'utf8');
    const tabla = fuente.slice(fuente.indexOf('const ROLES_POR_SERVICIO'), fuente.indexOf('const ULTIMO_DATO'));
    for (const rol of ROLES_REPARTIBLES) {
      const fila = tabla.split('\n').find(l => l.trim().startsWith(`'${cuerpo({ ...base, rol }).service}':`));
      expect(fila, rol).toContain(`'${rol}'`);
    }
  });

  it('dice qué dato falta', () => {
    for (const campo of ['nombre_solicitante', 'contacto_solicitante', 'fecha_evento', 'ubicacion_evento', 'tipo_evento']) {
      expect(fallo({ ...base, [campo]: ' ' })).toContain(campo);
    }
  });

  it('sin rol ni profesional pide uno de los dos', () => {
    expect(fallo({ ...base, rol: undefined })).toMatch(/rol.*professional_user_id/);
  });

  it('un oficio que no tiene reparto (humorista) pide elegir a uno en concreto', () => {
    expect(fallo({ ...base, rol: 'humorista' })).toMatch(/buscar_profesionales/);
    expect(fallo({ ...base, rol: 'humorista', professional_user_id: DJ_ID })).toBeNull();
  });

  it('rechaza un teléfono como contacto y una fecha que no sea AAAA-MM-DD', () => {
    expect(fallo({ ...base, contacto_solicitante: '600123123' })).toMatch(/email/);
    expect(fallo({ ...base, fecha_evento: 'el sábado' })).toMatch(/AAAA-MM-DD/);
  });
});

describe('textoSolicitud', () => {
  it('cuenta a cuántos ha llegado', () => {
    const r = textoSolicitud(200, { ok: true, enviadas: 3, servicio: 'DJ' });
    expect(r.isError).toBe(false);
    expect(r.text).toMatch(/3 profesionales/);
    expect(textoSolicitud(200, { ok: true, enviadas: 1 }).text).toMatch(/1 profesional\b/);
  });

  it('nombra al profesional si era directa', () => {
    expect(textoSolicitud(200, { ok: true, enviadas: 1, profesional: 'RUBEN TRIAS' }).text).toMatch(/RUBEN TRIAS/);
  });

  it('si hay que confirmar el correo, no dice que está enviada', () => {
    const r = textoSolicitud(200, { ok: true, verificar: true });
    expect(r.text).toMatch(/confirmar/i);
    expect(r.text).toMatch(/todavía no/i);
  });

  it('si no hay nadie cerca, lo dice claro', () => {
    expect(textoSolicitud(200, { ok: true, enviadas: 0, manual: true }).text).toMatch(/equipo de XPEAK/);
  });

  it('nunca enseña el enlace de acceso a la cuenta', () => {
    const r = textoSolicitud(200, { ok: true, enviadas: 2, acceso: 'https://xpeak.es/acceso?t=secreto' });
    expect(r.text).not.toMatch(/secreto|acceso\?/);
  });

  it('pasa el motivo si la web la rechaza, y uno genérico si falla sin motivo', () => {
    expect(textoSolicitud(400, { error: 'Pon la fecha del evento' })).toEqual({ text: 'Pon la fecha del evento', isError: true });
    expect(textoSolicitud(500, null).isError).toBe(true);
    expect(textoSolicitud(500, null).text).toMatch(/xpeak\.es/);
  });
});

describe('paraLog', () => {
  it('guarda qué se busca pero no quién lo pide', () => {
    const l = paraLog({ ...base, descripcion: 'llámame al 600123123', professional_name: 'X', _origen: 'agente-voz' });
    expect(l).toEqual({ rol: 'dj', fecha_evento: '2027-03-14', ubicacion_evento: 'Torrejón de Ardoz', tipo_evento: 'Cumpleaños', _origen: 'agente-voz' });
  });
});

describe('origenIA', () => {
  it('distingue desde qué asistente llega', () => {
    expect(origenIA('openai-mcp/1.0.0')).toBe('ia|chatgpt');
    expect(origenIA('Claude-User')).toBe('ia|claude');
    expect(origenIA(null)).toBe('ia|otra');
  });
});

describe('esRevision', () => {
  it('reconoce el correo de revisión aunque llegue con espacios o mayúsculas', () => {
    expect(esRevision(CORREO_REVISION)).toBe(true);
    expect(esRevision(`  ${CORREO_REVISION.toUpperCase()} `)).toBe(true);
  });

  it('ningún otro correo cuenta como revisión: esas solicitudes sí se envían', () => {
    for (const otro of ['marta@example.com', `x${CORREO_REVISION}`, `${CORREO_REVISION}.es`, CORREO_REVISION.replace('@', '+1@'), '', null, undefined, 7]) {
      expect(esRevision(otro)).toBe(false);
    }
  });

  it('el texto dice que no se ha avisado a nadie', () => {
    expect(TEXTO_REVISION).toMatch(/no se ha (enviado|avisado) a ningún profesional/);
  });
});
