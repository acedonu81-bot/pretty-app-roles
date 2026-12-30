const CLAVE = 'xpeak_invitacion_ahora_no';

/** Dijo «Ahora no» a la invitación hace menos de 30 días: ni se le ofrece ni se le promete. */
export const ofertaEscondida = (): boolean => { try { return Date.now() - Number(localStorage.getItem(CLAVE) ?? 0) < 30 * 864e5; } catch { return false; } };
export const esconderOferta = () => { try { localStorage.setItem(CLAVE, String(Date.now())); } catch { /* nada */ } };
