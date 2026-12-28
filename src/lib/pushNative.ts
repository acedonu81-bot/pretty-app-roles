/**
 * XPEAK — Push notifications NATIVAS (iOS / Android vía Capacitor).
 *
 * El módulo hermano (pushNotifications.ts) usa la Web Push API: service worker
 * + VAPID. Eso funciona en Chrome de escritorio y Android web, pero en iOS
 * SOLO si el usuario instala la PWA desde Safari — dentro de la app nativa no
 * llega ni una notificación. El plugin @capacitor/push-notifications estaba
 * instalado en package.json pero ningún fichero lo importaba.
 *
 * Importa por dos motivos:
 *   1. Las notificaciones son la razón de ser de Flash Booking: una oferta que
 *      caduca en horas no sirve si el profesional se entera al día siguiente.
 *   2. Apple rechaza por "mínima funcionalidad" (guideline 4.2) las apps que
 *      son solo una web envuelta. Push nativo es funcionalidad de plataforma
 *      real, no un envoltorio.
 *
 * El token nativo se guarda en la MISMA tabla que las suscripciones web
 * (push_subscriptions), usando `endpoint` para distinguir la plataforma. Así
 * el emisor consulta un único sitio.
 */

import { Capacitor } from '@capacitor/core';
import { supabase } from '@/integrations/supabase/client';

/** Prefijos que identifican la plataforma dentro de `endpoint`. */
const PREFIJO = {
  ios: 'apns://',
  android: 'fcm://',
} as const;

const CLAVE_TOKEN = 'xpeak_push_nativo';
type Registro = { endpoint: string; userId: string };
const leerRegistro = (): Registro | null => {
  try { return JSON.parse(localStorage.getItem(CLAVE_TOKEN) ?? 'null'); } catch { return null; }
};
/** ¿Los avisos de este aparato son de esta cuenta? El token se guarda con su dueño. */
export const pushNativoActivo = (userId?: string) => !!userId && leerRegistro()?.userId === userId;

export const esAppNativa = () => Capacitor.isNativePlatform();

/**
 * ¿Puede este aparato usar el plugin de avisos? En Android hace falta Firebase
 * (google-services.json). Sin él, `register` y `unregister` lanzan en el hilo
 * nativo y cierran la app de golpe: un try/catch de aquí no lo evita, así que no
 * se llaman. __FCM_LISTO__ lo pone vite.config.ts al compilar.
 */
const avisosDisponibles = () => esAppNativa()
  && (Capacitor.getPlatform() !== 'android' || (typeof __FCM_LISTO__ !== 'undefined' && __FCM_LISTO__));

/**
 * Registra el dispositivo para push nativo y guarda el token.
 *
 * Devuelve false —sin lanzar— si no es app nativa, si el usuario deniega el
 * permiso o si el plugin no está disponible: la app nunca debe romperse por
 * una notificación.
 */
export async function registrarPushNativo(userId: string): Promise<boolean> {
  if (!avisosDisponibles() || !userId) return false;

  try {
    // Import dinámico: en web el plugin no existe y un import estático
    // rompería el bundle del navegador.
    const { PushNotifications } = await import('@capacitor/push-notifications');

    const permiso = await PushNotifications.checkPermissions();
    let estado = permiso.receive;
    if (estado === 'prompt' || estado === 'prompt-with-rationale') {
      estado = (await PushNotifications.requestPermissions()).receive;
    }
    if (estado !== 'granted') return false;

    // El token llega por evento, no como valor de retorno.
    const token = await new Promise<string | null>((resolve) => {
      const tiempoLimite = setTimeout(() => resolve(null), 12_000);

      PushNotifications.addListener('registration', (t) => {
        clearTimeout(tiempoLimite);
        resolve(t.value);
      });
      PushNotifications.addListener('registrationError', () => {
        clearTimeout(tiempoLimite);
        resolve(null);
      });
      PushNotifications.register();
    });

    if (!token) return false;

    const plataforma = Capacitor.getPlatform() === 'ios' ? PREFIJO.ios : PREFIJO.android;
    const sb = supabase as unknown as {
      from: (t: string) => {
        upsert: (v: Record<string, unknown>, o?: Record<string, unknown>) => Promise<{ error: unknown }>;
      };
    };

    // Mismo esquema que la suscripción web: p256dh/auth son NOT NULL, así que
    // se rellenan con la plataforma en vez de dejarlos vacíos — el emisor
    // distingue por el prefijo del endpoint.
    const { error } = await sb.from('push_subscriptions').upsert({
      user_id: userId,
      endpoint: plataforma + token,
      p256dh: Capacitor.getPlatform(),
      auth: 'native',
    }, { onConflict: 'endpoint' });
    // Sin fila guardada no llega ningún aviso: no se puede decir que están activos.
    // Puede ser que el móvil siga a nombre de otra cuenta: se da de baja para que
    // no reciba los avisos de esa persona.
    if (error) { await PushNotifications.unregister().catch(() => {}); return false; }
    try { localStorage.setItem(CLAVE_TOKEN, JSON.stringify({ endpoint: plataforma + token, userId })); } catch { /* sin almacenamiento */ }

    return true;
  } catch {
    return false;
  }
}

// Quien apaga los avisos en Ajustes no vuelve a ver la app encenderlos sola.
const claveNo = (userId: string) => `xpeak_push_no_${userId}`;
export const recordarAvisosApagados = (userId: string, apagados: boolean) => {
  try { if (apagados) localStorage.setItem(claveNo(userId), '1'); else localStorage.removeItem(claveNo(userId)); } catch { /* sin almacenamiento */ }
};

/** Al entrar en el panel: avisos encendidos por defecto (25 dic 2026). El iPhone
 *  pide permiso una sola vez; si ya se denegó, no se vuelve a preguntar. */
export async function activarAvisosAlEntrar(userId: string): Promise<boolean> {
  try { if (localStorage.getItem(claveNo(userId))) return false; } catch { /* sigue */ }
  return registrarPushNativo(userId);
}

/** Ruta interna de un aviso. send-push la manda en `url`, a veces con https://xpeak.es delante. */
export function rutaDeAviso(data: unknown): string | null {
  const d = data as Record<string, unknown> | undefined;
  const u = d?.url ?? d?.route;
  if (typeof u !== 'string') return null;
  const ruta = u.replace(/^https:\/\/(www\.)?xpeak\.es(?=\/)/, '');
  return /^\/(?!\/)/.test(ruta) ? ruta : null;
}

/**
 * Escucha las notificaciones entrantes. Se llama una vez al arrancar la app.
 *
 * `onAbrir` recibe la ruta interna a la que navegar cuando el usuario toca la
 * notificación — sin esto, tocar un aviso de Flash Booking abre la app en la
 * pantalla de inicio y el profesional tiene que buscar la oferta a mano.
 */
export async function escucharPushNativo(onAbrir?: (ruta: string) => void) {
  if (!esAppNativa()) return;

  try {
    const { PushNotifications } = await import('@capacitor/push-notifications');

    // Sesión caducada o cerrada por otra vía: el móvil deja de recibir igualmente.
    supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT' && leerRegistro()) setTimeout(() => { void desregistrarPushNativo(); }, 0);
    });

    // App en primer plano: iOS no muestra el aviso solo, así que sin este
    // listener la notificación se pierde en silencio.
    await PushNotifications.addListener('pushNotificationReceived', () => {
      // El aviso lo pinta el sistema (presentationOptions en capacitor.config).
    });

    await PushNotifications.addListener('pushNotificationActionPerformed', (accion) => {
      const ruta = rutaDeAviso(accion.notification.data);
      if (ruta) onAbrir?.(ruta);
    });
  } catch {
    // Plugin no disponible: la app sigue funcionando sin push.
  }
}

/**
 * Quita el registro de este dispositivo (al desactivar avisos o cerrar sesión).
 *
 * Al cerrar sesión hay que llamarla ANTES de supabase.auth.signOut(): borrar la
 * fila necesita la sesión. Sin esto el móvil seguía recibiendo los mensajes de
 * quien salió. `unregister` va siempre, aunque falle el borrado: sin él, el
 * iPhone seguiría aceptando avisos.
 */
export async function desregistrarPushNativo(): Promise<void> {
  if (!avisosDisponibles()) return;
  const guardado = leerRegistro();
  try { localStorage.removeItem(CLAVE_TOKEN); } catch { /* sin almacenamiento */ }
  try {
    const { PushNotifications } = await import('@capacitor/push-notifications');
    await PushNotifications.unregister();
  } catch { /* plugin no disponible */ }
  if (!guardado) return;
  try {
    // Con tope: sin cobertura no se puede dejar a nadie sin cerrar sesión.
    await Promise.race([
      supabase.from('push_subscriptions').delete().eq('endpoint', guardado.endpoint),
      new Promise(r => setTimeout(r, 4000)),
    ]);
  } catch { /* la fila se limpia sola cuando Apple dice que ya no vale */ }
}
