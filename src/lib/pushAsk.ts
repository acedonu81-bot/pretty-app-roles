/**
 * Pedir el push en momentos de valor (Ficha XDS 7 oct 2026, 74,5 pts).
 *
 * Antes el permiso solo se pedía desde Ajustes y lo tenían 4 de 92 usuarios.
 * Cualquier parte de la app llama a askForPush(motivo) y PushAskCard decide si
 * se muestra: nunca si ya está activado o bloqueado, una vez por sesión como
 * mucho y 14 días de descanso tras un "Ahora no".
 */
// 'instalada' (25 oct 2026): app instalada sin avisos. Es el único motivo que
// también sale con los avisos bloqueados, para explicar cómo desbloquearlos.
export type PushAskMotivo = 'alta' | 'mensaje' | 'solicitud' | 'instalada';

/** Una vez por sesión: lo comparten la tarjeta y la última pantalla del alta. */
export const PUSH_ASK_SESION = 'xpeak_push_ask_shown';
export const marcarAvisosPedidos = () => { try { sessionStorage.setItem(PUSH_ASK_SESION, '1'); } catch { /* sin almacenamiento */ } };

export const PUSH_ASK_EVENT = 'xpeak:push-ask';

export function askForPush(motivo: PushAskMotivo) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<PushAskMotivo>(PUSH_ASK_EVENT, { detail: motivo }));
}
