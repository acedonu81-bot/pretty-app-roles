// Permiso para enviar datos a la IA de Anthropic (norma 5.1.2(i) de Apple). Solo
// se pide en la app: el ayudante manda lo que escribes y las fotos de la ficha
// se revisan al subirlas. 23 dic 2026.
const CLAVE = 'xpeak_permiso_ia';
const PEDIR = 'xpeak:permiso-ia';

export const hayPermisoIA = () => { try { return localStorage.getItem(CLAVE) === 'si'; } catch { return false; } };
export const guardarPermisoIA = (si: boolean) => { try { if (si) localStorage.setItem(CLAVE, 'si'); else localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento: se vuelve a pedir */ } };

/** Resuelve a true si ya lo dio o lo da ahora. */
export function pedirPermisoIA(): Promise<boolean> {
  if (hayPermisoIA()) return Promise.resolve(true);
  return new Promise(resolver => { window.dispatchEvent(new CustomEvent(PEDIR, { detail: resolver })); });
}

export function alPedirPermisoIA(fn: (resolver: (si: boolean) => void) => void) {
  const h = (e: Event) => fn((e as CustomEvent<(si: boolean) => void>).detail);
  window.addEventListener(PEDIR, h);
  return () => window.removeEventListener(PEDIR, h);
}
