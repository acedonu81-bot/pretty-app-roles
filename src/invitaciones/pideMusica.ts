import type { DatosInvitacion } from './reglas';

/**
 * De la invitación al formulario de pedir (30 dic 2026): quien hacía una invitación sin haber
 * pedido nada no veía en ningún momento que XPEAK también tiene DJs.
 * El paso va por sessionStorage: ni la fecha ni el código de la fiesta salen en la dirección.
 */
export interface DeInvitacion { codigo: string; service: string; eventType?: string; date: string }
const CLAVE = 'xpeak_inv_pide';
const CLAVE_HECHO = 'xpeak_inv_musica_hecho';

/** Tipo de la invitación → el del formulario. Sin equivalente claro, se pregunta allí. */
const EVENTO: Partial<Record<DatosInvitacion['tipo'], string>> = {
  'Cumpleaños': 'Cumpleaños', 'Aniversario': 'Aniversario', 'Comunión': 'Comunión', 'Bautizo': 'Bautizo',
  'Despedida': 'Despedida', 'Fiesta privada': 'Fiesta privada', 'Graduación': 'Fiesta privada',
};

/** Hasta 11 años se ofrece mago o animador; a los demás, DJ. */
export const esInfantil = (d: DatosInvitacion): boolean => d.tipo === 'Cumpleaños' && /^\d+$/.test(d.edad) && Number(d.edad) <= 11;

export function guardarParaPedir(codigo: string, d: DatosInvitacion) {
  const v: DeInvitacion = { codigo, service: esInfantil(d) ? 'Animación' : 'DJ', eventType: EVENTO[d.tipo], date: d.fecha };
  try { sessionStorage.setItem(CLAVE, JSON.stringify(v)); } catch { /* sin almacenamiento: el formulario sale vacío */ }
}
export function leerParaPedir(): DeInvitacion | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null');
    return v && typeof v.codigo === 'string' && typeof v.service === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.date) ? v : null;
  } catch { return null; }
}

/** Fiestas que ya tienen música: lo pidió desde aquí o dijo «Ya lo tengo». No se le vuelve a ofrecer. */
const hechas = (): string[] => { try { const v = JSON.parse(localStorage.getItem(CLAVE_HECHO) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
export const musicaResuelta = (codigo: string): boolean => hechas().includes(codigo);
export const resolverMusica = (codigo: string) => { try { localStorage.setItem(CLAVE_HECHO, JSON.stringify([codigo, ...hechas().filter(c => c !== codigo)].slice(0, 20))); } catch { /* nada */ } };
