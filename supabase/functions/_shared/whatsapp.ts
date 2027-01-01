// Avisos por WhatsApp solo para Premium (2 dic 2026, ficha XDS 75,0).
// Lógica pura (sin red) para poder probarla; el envío real está en
// enviarWhatsApp() y send-push la llama antes de mirar las suscripciones push.
//
// Reglas: solo plantillas de UTILIDAD (nunca marketing), solo Premium con
// opt-in explícito y respeta "Darme de baja de todo". Sin tope diario (12 dic,
// Daniel: que no se pierda ningún bolo).
import { enlaceWhatsApp } from './accesoParticular.ts';
import { enlaceContestar } from './contestar.ts';
import { esPremium } from './repartoCercania.ts';
import { enlaceFiesta } from './tuFiesta.ts';

// 'servicio' no sale de un push: lo manda acuerdo-cerrado-reminder tras la fecha del evento.
export type TipoAviso = 'mensaje' | 'solicitud' | 'servicio';

/** Nombres de plantilla tal y como se registran en Meta (minúsculas y guion bajo). */
export const PLANTILLAS: Record<TipoAviso, string> = {
  mensaje: 'xpeak_mensaje_nuevo',
  solicitud: 'xpeak_solicitud_nueva',
  servicio: 'xpeak_servicio_realizado',
};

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
  // Cliente particular que pidió WhatsApp en el formulario (16 dic 2026): sin plan.
  particular?: boolean;
};

export type Decision =
  | { enviar: true; telefono: string }
  | { enviar: false; motivo: 'no_premium' | 'sin_optin' | 'sin_telefono' };

export function decidirEnvio(u: EstadoUsuario): Decision {
  if (!esPremium(u.tier) && !u.particular) return { enviar: false, motivo: 'no_premium' };
  // "Darme de baja de todo" pone whatsapp_activo = false. No se mira
  // email_opt_out: apagar solo los emails no debe apagar WhatsApp.
  if (!u.activo || !u.optinAt) return { enviar: false, motivo: 'sin_optin' };
  const telefono = normalizarTelefono(u.telefono);
  if (!telefono) return { enviar: false, motivo: 'sin_telefono' };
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
  auth?: any;
  rpc?: any;
};

/**
 * El particular que pidió por el formulario no tiene contraseña: con el enlace normal cae en
 * la pantalla de entrar y se va. Lleva el mismo enlace firmado que los correos (30 dic 2026).
 * Si no se puede firmar, el enlace de siempre: mejor avisar que callar.
 */
async function enlaceDelAviso(admin: Cliente, userId: string, telefono: string, url?: string): Promise<string | undefined> {
  try {
    const { data } = await admin.auth.admin.getUserById(userId);
    if (data?.user?.user_metadata?.particular !== 'true') return url;
    // «Tu fiesta» (30 dic 2026): con alguna propuesta, el botón abre su página, sin entrar.
    if (/view=messages/.test(url ?? '')) {
      const fiesta = await enlaceFiesta(admin, userId, { con: /[?&]con=([0-9a-f-]{36})/.exec(url ?? '')?.[1], tel: { numero: telefono, normalizar: normalizarTelefono } });
      if (fiesta) return fiesta;
    }
    return await enlaceWhatsApp(admin, userId, `/${sufijoEnlace(url)}`, telefono, normalizarTelefono) ?? url;
  } catch (err) {
    console.warn('[whatsapp] sin enlace de acceso:', err);
    return url;
  }
}

/** de: el profesional que escribe o da precio. mensaje_id: el mensaje del chat, si lo es. */
export interface AvisoWhatsApp { user_id: string; title: string; body: string; url?: string; tag?: string; de?: string | null; mensaje_id?: string | null }

/** Cada cuánto puede avisar un mismo profesional al mismo cliente. */
export const ESPERA_MISMO_PRO_MS = 10 * 60_000;
// El «Sí, puedo. Mi precio…» que pone XPEAK en el chat: de ese precio ya salió su aviso.
const TEXTO_AUTOMATICO = /^Sí, puedo\. Mi precio: /;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** De quién es el aviso: lo dice el chat, o el enlace «con=» cuando da precio. */
export function deQuienEs(aviso: { de?: string | null; url?: string | null; body: string }): string | null {
  if (TEXTO_AUTOMATICO.test(aviso.body)) return null;
  const de = aviso.de ?? /[?&]con=([^&#]+)/.exec(aviso.url ?? '')?.[1] ?? '';
  return UUID.test(de) ? de : null;
}

/**
 * Envío real. Sin WHATSAPP_TOKEN / WHATSAPP_PHONE_ID no hace nada, así que es
 * seguro desplegarlo antes de que Meta apruebe el número y las plantillas.
 * Nunca lanza: un fallo de WhatsApp no puede tumbar el push.
 */
export async function enviarWhatsApp(
  admin: Cliente,
  aviso: AvisoWhatsApp,
  tipoForzado?: TipoAviso,
): Promise<{ enviado: boolean; motivo?: string }> {
  try {
    const token = Deno.env.get('WHATSAPP_TOKEN');
    const phoneId = Deno.env.get('WHATSAPP_PHONE_ID');
    if (!token || !phoneId) return { enviado: false, motivo: 'sin_config' };

    const tipo = tipoForzado ?? tipoDeAviso(aviso.tag, aviso.url);
    if (!tipo) return { enviado: false, motivo: 'tipo_no_reconocido' };

    const { data: perfil } = await admin.from('profiles')
      .select('display_name, subscription_tier, role').eq('user_id', aviso.user_id).maybeSingle();
    const { data: pref } = await admin.from('alert_preferences')
      .select('whatsapp_activo, whatsapp_optin_at, whatsapp_phone').eq('user_id', aviso.user_id).maybeSingle();
    if (!perfil || !pref) return { enviado: false, motivo: 'sin_datos' };

    const d = decidirEnvio({
      tier: perfil.subscription_tier, activo: pref.whatsapp_activo, optinAt: pref.whatsapp_optin_at,
      telefono: pref.whatsapp_phone, particular: perfil.role === 'pending' || perfil.role === 'particular',
    });
    if (!d.enviar) return { enviado: false, motivo: d.motivo };
    // Al cliente le llega todo lo que le digan (Daniel, 1 ene 2027). Los 10 minutos son por profesional:
    // otro que escriba o dé precio avisa al momento, y lo que el mismo escriba seguido sale junto después.
    let turno: number | null = null;
    if (!esPremium(perfil.subscription_tier)) {
      const de = deQuienEs(aviso);
      const { data, error } = await admin.rpc('whatsapp_turno', {
        p_user: aviso.user_id, p_tipo: tipo, p_desde: new Date(Date.now() - ESPERA_MISMO_PRO_MS).toISOString(), p_de: de,
      });
      if (error) console.warn('[whatsapp] sin turno:', error);
      else if (!data) {
        if (!de) return { enviado: false, motivo: 'reciente' };
        const { error: eAplazar } = await admin.rpc('whatsapp_aplazar', {
          p_user: aviso.user_id, p_tipo: tipo, p_de: de, p_mensaje: aviso.mensaje_id ?? null,
          p_aviso: { title: aviso.title, body: aviso.body, url: aviso.url, tag: aviso.tag },
        });
        if (eAplazar) console.warn('[whatsapp] no se ha podido aplazar:', eAplazar);
        return { enviado: false, motivo: eAplazar ? 'reciente' : 'aplazado' };
      }
      turno = data ?? null;
    }

    const particular = perfil.role === 'pending' || perfil.role === 'particular';
    const url = particular ? await enlaceDelAviso(admin, aviso.user_id, d.telefono, aviso.url)
      // Solicitud nueva: el profesional pone precio y contesta sin contraseña (31 dic 2026).
      : await enlaceContestar(admin, aviso.user_id, /^flash-([0-9a-f-]{36})$/.exec(aviso.tag ?? '')?.[1], d.telefono) ?? aviso.url;
    return await mandar(admin, token, phoneId, aviso.user_id, tipo,
      construirMensaje(d.telefono, tipo, perfil.display_name ?? '', aviso.body, url), turno);
  } catch (err) {
    console.warn('[whatsapp] fallo no crítico:', err);
    return { enviado: false, motivo: 'excepcion' };
  }
}

/** Manda lo que esperaba a que pasaran los 10 minutos. Lo llama el cron de particular-comparativa. Nunca lanza. */
export async function soltarAplazados(admin: Cliente): Promise<number> {
  try {
    // Sin credenciales no se cogen: cogerlos los borra.
    if (!Deno.env.get('WHATSAPP_TOKEN') || !Deno.env.get('WHATSAPP_PHONE_ID')) return 0;
    const { data, error } = await admin.rpc('whatsapp_aplazados_listos', { p_desde: new Date(Date.now() - ESPERA_MISMO_PRO_MS).toISOString() });
    if (error) { console.warn('[whatsapp] aplazados:', error); return 0; }
    let n = 0;
    for (const a of (data ?? []) as { user_id: string; tipo: TipoAviso; de: string; mensaje_id: string | null; aviso: { title: string; body: string; url?: string; tag?: string } }[]) {
      const r = await enviarWhatsApp(admin, { ...a.aviso, user_id: a.user_id, de: a.de, mensaje_id: a.mensaje_id }, a.tipo);
      if (r.enviado) n++;
    }
    return n;
  } catch (err) {
    console.warn('[whatsapp] aplazados:', err);
    return 0;
  }
}

// --- Cliente que pide presupuesto (13 dic 2026) ---
// Con el presupuesto de un Premium, o 2 de los demás, le llega el aviso de mensaje nuevo (plantilla ya
// aprobada). Sin plan ni opt-in de Ajustes: ha dejado su WhatsApp en el
// formulario para recibirlos. Uno por solicitud.
export const MINIMO_OFERTAS_WHATSAPP = 2;

/** premium: uno por cada presupuesto recibido. El Premium va solo. */
export function tocaAvisarCliente(premium: boolean[]): boolean {
  return premium.some(Boolean) || premium.length >= MINIMO_OFERTAS_WHATSAPP;
}

export function resumenOfertas(nombres: string[]): string {
  const [a, b, ...resto] = nombres;
  if (!b) return `${a} te ha escrito con su precio`;
  const quienes = resto.length ? `${a}, ${b} y ${resto.length} más` : `${a} y ${b}`;
  return `${quienes} te han escrito con su precio`;
}

export async function enviarWhatsAppCliente(
  admin: Cliente,
  aviso: { user_id: string; nombre: string; resumen: string; url: (telefono: string) => Promise<string | null>; desde: string },
  antesDeEnviar: () => Promise<void>,
): Promise<{ enviado: boolean; motivo?: string }> {
  try {
    const token = Deno.env.get('WHATSAPP_TOKEN');
    const phoneId = Deno.env.get('WHATSAPP_PHONE_ID');
    if (!token || !phoneId) return { enviado: false, motivo: 'sin_config' };

    // "Darme de baja de todo" (whatsapp_activo = false) también vale para el cliente.
    const { data: pref, error: ePref } = await admin.from('alert_preferences')
      .select('whatsapp_activo, whatsapp_phone').eq('user_id', aviso.user_id).maybeSingle();
    if (ePref) return { enviado: false, motivo: 'sin_datos' };
    if (pref?.whatsapp_activo === false) return { enviado: false, motivo: 'sin_optin' };

    const { data: priv } = await admin.from('profile_private_data')
      .select('phone').eq('user_id', aviso.user_id).maybeSingle();
    // Primero el que tiene puesto para WhatsApp: el privado puede ser el de quien rellenó el
    // primer formulario, y el mensaje lleva un enlace que entra en la cuenta (28 dic 2026).
    const telefono = normalizarTelefono(pref?.whatsapp_phone) ?? normalizarTelefono(priv?.phone);
    if (!telefono) return { enviado: false, motivo: 'sin_telefono' };
    const url = await aviso.url(telefono);
    if (!url) return { enviado: false, motivo: 'sin_enlace' };

    // También cuenta un envío fallido: no se reintenta cada 15 minutos. El turno se coge antes de
    // escribir en el chat: cada mensaje dispara su propio aviso y salían dos (30 dic 2026).
    const { data: turno, error } = await admin.rpc('whatsapp_turno', {
      p_user: aviso.user_id, p_tipo: 'mensaje', p_desde: aviso.desde,
    });
    if (error) return { enviado: false, motivo: 'sin_datos' };
    if (!turno) return { enviado: false, motivo: 'ya_enviado' };

    await antesDeEnviar();
    return await mandar(admin, token, phoneId, aviso.user_id, 'mensaje',
      construirMensaje(telefono, 'mensaje', aviso.nombre, aviso.resumen, url), turno);
  } catch (err) {
    console.warn('[whatsapp] fallo no crítico:', err);
    return { enviado: false, motivo: 'excepcion' };
  }
}

/** Petición a Meta y apunte en whatsapp_envios (en la fila del turno, si se cogió). */
async function mandar(admin: Cliente, token: string, phoneId: string, userId: string, tipo: TipoAviso, mensaje: unknown, turno: number | null = null) {
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(mensaje),
  });
  const ok = res.ok;
  const detalle = ok ? null : (await res.text().catch(() => '')).slice(0, 500);
  // El id permite cruzar después el estado de entrega (función whatsapp-estados).
  const waId = ok ? (await res.json().catch(() => null))?.messages?.[0]?.id ?? null : null;
  const apunte = { estado: ok ? 'enviado' : 'error', detalle, wa_message_id: waId };
  if (turno) await admin.from('whatsapp_envios').update(apunte).eq('id', turno);
  else await admin.from('whatsapp_envios').insert({ user_id: userId, tipo, ...apunte });
  return ok ? { enviado: true } : { enviado: false, motivo: 'meta_error' };
}
