/**
 * Toques antes de que cargue la app (31 dic 2026). La portada llega ya pintada, pero hasta que React la
 * sustituye (entre 1 y 1,5 s) sus botones no hacían nada y el toque se perdía. En esa copia los botones
 * de pedir llevan `data-pedir`; el script de index.html apunta el toque y la portada lo recoge aquí.
 */
type Abrir = (sitio: string) => void;
declare global {
  interface Window { __pedirPendiente?: string; __abrirPedir?: Abrir }
}

/** Solo en la copia ya pintada: en los botones de React el toque lo atiende su onClick. */
export const marcaPedir = (sitio: string): { 'data-pedir'?: string } =>
  typeof window === 'undefined' ? { 'data-pedir': sitio } : {};

/** Abre lo que se tocó antes y atiende la copia mientras siga a la vista. Devuelve la limpieza. */
export function atenderToquesTempranos(abrir: Abrir): () => void {
  const pendiente = window.__pedirPendiente;
  window.__pedirPendiente = undefined;
  window.__abrirPedir = abrir;
  if (pendiente) abrir(pendiente);
  return () => { if (window.__abrirPedir === abrir) window.__abrirPedir = undefined; };
}
