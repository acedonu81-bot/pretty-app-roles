// Avisos por WhatsApp solo para Premium (2 dic 2026, ficha XDS 75,0).
// Lógica pura (sin red) para poder probarla; el envío real está en
// enviarWhatsApp() y send-push la llama antes de mirar las suscripciones push.
//
// Reglas: solo plantillas de UTILIDAD (nunca marketing), solo Premium con
// opt-in explícito, respeta "Darme de baja de todo" y tiene tope diario.
import { esPremium } from './repartoCercania.ts';

// 'servicio' no sale de un push: lo manda acuerdo-cerrado-reminder tras la fecha del evento.
export type TipoAviso = 'mensaje' | 'solicitud' | 'servicio';

/** Nombres de plantilla tal y como se registran en Meta (minúsculas y guion bajo). */
export const PLANTILLAS: Record<TipoAviso, string> = {
  mensaje: 'xpeak_mensaje_nuevo',
  solicitud: 'xpeak_solicitud_nueva',
  servicio: 'xpeak_servicio_realizado',
};

export const TOPE_DIARIO = 6;

/**
 * Qué plantilla corresponde a un push. Conservador: si no se reconoce, null
 * y NO se manda WhatsApp (mejor callar que mandar algo mal clasificado).
 */
export function tipoDeAviso(tag?: string | null, url?: string | null): TipoAviso | null {
  const t = String(tag ?? '');
  const u = String(url ?? '');
  // Recordatorios: descartados por Daniel (3 dic). No sabemos si hubo acuerdo,
  // así que no se mandan por WhatsApp. Lo que importa va tras la fecha del evento.
  if (/(^|-)rem(-|$)/.test(t)) return null;
  if (/^(oferta|flash|elegido|respuesta)-/.test(t)) return 'solicitud';
  if (/view=messages/.test(u)) return 'mensaje';
  if (/view=flashbooking/.test(u)) return 'solicitud';
  return null;
}

/** Teléfono a formato internacional sin "+" (lo que pide la API). España por defecto. */
export function normalizarTelefono(raw: string | null | undefined): string | null {
  const limpio = String(raw ?? '').replace(/[\s().-]/g, '');
  if (!limpio) return null;
  let d = limpio.startsWith('+') ? limpio.slice(1) : limpio;
  if (d.startsWith('00')) d = d.slice(2);
  if (!/^\d+$/.test(d)) return null;
  if (d.length === 9 && /^[6-9]/.test(d)) d = `34${d}`; // móvil o fijo español sin prefijo
  return d.length >= 10 && d.length <= 15 ? d : null;
}

export type EstadoUsuario = {
  tier: string | null;
  activo: boolean | null;
  optinAt: string | null;
  telefono: string | null;
  enviadosHoy: number;
};

export type Decision =
  | { enviar: true; telefono: string }
  | { enviar: false; motivo: 'no_premium' | 'sin_optin' | 'sin_telefono' | 'tope' };

export function decidirEnvio(u: EstadoUsuario): Decision {
  if (!esPremium(u.tier)) return { enviar: false, motivo: 'no_premium' };
  // "Darme de baja de todo" pone whatsapp_activo = false. No se mira
  // email_opt_out: apagar solo los emails no debe apagar WhatsApp.
  if (!u.activo || !u.optinAt) return { enviar: false, motivo: 'sin_optin' };
  const telefono = normalizarTelefono(u.telefono);
  if (!telefono) return { enviar: false, motivo: 'sin_telefono' };
  if (u.enviadosHoy >= TOPE_DIARIO) return { enviar: false, motivo: 'tope' };
  return { enviar: true, telefono };
}

/**
 * Sufijo del botón "Abrir XPEAK" (URL dinámica https://xpeak.es/{{1}} en las
 * tres plantillas). Solo rutas internas: si llega otra cosa, al panel.
 */
export function sufijoEnlace(url?: string | null): string {
  const u = String(url ?? '').trim().replace(/^https?:\/\/(www\.)?xpeak\.(es|site)/i, '');
  if (!u.startsWith('/') || u.startsWith('//')) return 'dashboard';
  return u.slice(1) || 'dashboard';
}

/** Cuerpo de la petición a la Cloud API de Meta. {{1}} = nombre, {{2}} = resumen corto, botón = enlace. */
export function construirMensaje(telefono: string, tipo: TipoAviso, nombre: string, resumen: string, url?: string | null) {
  const corto = (s: string, n: number) => s.replace(/\s+/g, ' ').trim().slice(0, n) || '-';
  return {
    messaging_product: 'whatsapp',
    to: telefono,
    type: 'template',
    template: {
      name: PLANTILLAS[tipo],
      language: { code: 'es' },
      components: [{
        type: 'body',
        parameters: [
          { type: 'text', text: corto(nombre, 40) },
          { type: 'text', text: corto(resumen, 120) },
        ],
      }, {
        type: 'button',
        sub_type: 'url',
        index: '0',
        parameters: [{ type: 'text', text: sufijoEnlace(url) }],
      }],
    },
  };
}

type Cliente = {
  from: (t: string) => any;
};

/**
 * Envío real. Sin WHATSAPP_TOKEN / WHATSAPP_PHONE_ID no hace nada, así que es
 * seguro desplegarlo antes de que Meta apruebe el número y las plantillas.
 * Nunca lanza: un fallo de WhatsApp no puede tumbar el push.
 */
export async function enviarWhatsApp(
  admin: Cliente,
  aviso: { user_id: string; title: string; body: string; url?: string; tag?: string },
  tipoForzado?: TipoAviso,
): Promise<{ enviado: boolean; motivo?: string }> {
  try {
    const token = Deno.env.get('WHATSAPP_TOKEN');
    const phoneId = Deno.env.get('WHATSAPP_PHONE_ID');
    if (!token || !phoneId) return { enviado: false, motivo: 'sin_config' };

    const tipo = tipoForzado ?? tipoDeAviso(aviso.tag, aviso.url);
    if (!tipo) return { enviado: false, motivo: 'tipo_no_reconocido' };

    const { data: perfil } = await admin.from('profiles')
      .select('display_name, subscription_tier').eq('user_id', aviso.user_id).maybeSingle();
    const { data: pref } = await admin.from('alert_preferences')
      .select('whatsapp_activo, whatsapp_optin_at, whatsapp_phone').eq('user_id', aviso.user_id).maybeSingle();
    if (!perfil || !pref) return { enviado: false, motivo: 'sin_datos' };

    const desde = new Date(); desde.setHours(0, 0, 0, 0);
    const { count } = await admin.from('whatsapp_envios')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', aviso.user_id).eq('estado', 'enviado').gte('created_at', desde.toISOString());

    const d = decidirEnvio({
      tier: perfil.subscription_tier, activo: pref.whatsapp_activo, optinAt: pref.whatsapp_optin_at,
      telefono: pref.whatsapp_phone, enviadosHoy: count ?? 0,
    });
    if (!d.enviar) return { enviado: false, motivo: d.motivo };

    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(construirMensaje(d.telefono, tipo, perfil.display_name ?? '', aviso.body, aviso.url)),
    });
    const ok = res.ok;
    const detalle = ok ? null : (await res.text().catch(() => '')).slice(0, 500);
    // El id permite cruzar después el estado de entrega (función whatsapp-estados).
    const waId = ok ? (await res.json().catch(() => null))?.messages?.[0]?.id ?? null : null;
    await admin.from('whatsapp_envios').insert({
      user_id: aviso.user_id, tipo, estado: ok ? 'enviado' : 'error', detalle, wa_message_id: waId,
    });
    return ok ? { enviado: true } : { enviado: false, motivo: 'meta_error' };
  } catch (err) {
    console.warn('[whatsapp] fallo no crítico:', err);
    return { enviado: false, motivo: 'excepcion' };
  }
}
