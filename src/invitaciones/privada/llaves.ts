/** Llaves de los paneles abiertos en este navegador. La más reciente, la primera. */
export interface Llave { llave: string; titulo: string }
const CLAVE = 'xpeak_inv_llaves';
const id = (l: string) => { try { return JSON.parse(atob(l.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).i as string; } catch { return l; } };

export function leerLlaves(): Llave[] {
  try { const v = JSON.parse(localStorage.getItem(CLAVE) ?? '[]'); return Array.isArray(v) ? v.filter(x => typeof x?.llave === 'string') : []; } catch { return []; }
}
const guardar = (v: Llave[]) => { try { localStorage.setItem(CLAVE, JSON.stringify(v.slice(0, 10))); } catch { /* sin sitio */ } };
export const ponerLlave = (llave: string, titulo = '') => guardar([{ llave, titulo }, ...leerLlaves().filter(x => id(x.llave) !== id(llave))]);
export const quitarLlave = (llave: string) => guardar(leerLlaves().filter(x => id(x.llave) !== id(llave)));

/** La llave llega en el fragmento (#t=): se guarda y se quita de la barra antes de pintar nada. */
export function tomarLlave(): string | null {
  const t = /^#t=([A-Za-z0-9_.-]+)$/.exec(window.location.hash)?.[1];
  if (!t) return null;
  window.history.replaceState(null, '', window.location.pathname);
  ponerLlave(t);
  return t;
}
/** Identificador al azar de este navegador, para poder cambiar la respuesta. No sale tal cual en ningún sitio. */
export function navegador(): string {
  const k = 'xpeak_inv_navegador';
  let v = '';
  try { v = localStorage.getItem(k) ?? ''; } catch { /* nada */ }
  if (!/^[a-f0-9]{32}$/.test(v)) {
    v = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem(k, v); } catch { /* en privado: vale para esta visita */ }
  }
  return v;
}
