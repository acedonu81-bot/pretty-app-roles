/**
 * Toques antes de que cargue la app (31 dic 2026). La portada y las páginas de DJ por ciudad llegan ya
 * pintadas, pero hasta que React las sustituye (entre 1 y 1,5 s) sus botones no hacían nada y el toque se
 * perdía. En esa copia los botones de pedir llevan `data-pedir`; el script de index.html apunta el toque y
 * quien abre el formulario lo recoge aquí. Puede haber varios en una página: cada uno dice cuáles son suyos.
 */
type Atiende = (sitio: string) => boolean;
declare global {
  interface Window { __pedirPendiente?: string; __abrirPedir?: (sitio: string) => void }
}

/** Solo en la copia ya pintada: en los botones de React el toque lo atiende su onClick. */
export const marcaPedir = (sitio: string): { 'data-pedir'?: string } =>
  typeof window === 'undefined' ? { 'data-pedir': sitio } : {};

const atienden = new Set<Atiende>();
const repartir = (sitio: string) => {
  // Si quien lo abre aún no está montado, se queda apuntado para él.
  if (![...atienden].some(a => a(sitio))) window.__pedirPendiente = sitio;
};

/** Abre lo que se tocó antes y atiende la copia mientras siga a la vista. Devuelve la limpieza. */
export function atenderToquesTempranos(abrir: (sitio: string) => void, esMio: Atiende = () => true): () => void {
  const atiende: Atiende = sitio => esMio(sitio) && (abrir(sitio), true);
  atienden.add(atiende);
  window.__abrirPedir = repartir;
  const pendiente = window.__pedirPendiente;
  if (pendiente && esMio(pendiente)) {
    window.__pedirPendiente = undefined;
    abrir(pendiente);
  }
  return () => {
    atienden.delete(atiende);
    if (!atienden.size) window.__abrirPedir = undefined;
  };
}
