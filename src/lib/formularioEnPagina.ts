/**
 * Páginas con el formulario ya dibujado (31 dic 2026). Sus otros botones de pedir abrían encima
 * otro formulario vacío y lo escrito parecía perdido: ahora llevan al que ya está en la página.
 */
export const marcaFormulario = { 'data-formulario-pagina': '' };
/** El botón grande de pedir de una página sin formulario dibujado. */
export const marcaPrincipal = { 'data-pedir-principal': '' };
/** Nota del botón fijo donde no solo hay DJs (cabe en una línea). */
export const NOTA_OFICIOS = 'Gratis y sin registro · Te contestan los que están libres';
const buscar = () => document.querySelector<HTMLElement>('[data-formulario-pagina]');

/** Si la página ya tiene su formulario, baja o sube hasta él y devuelve true. */
export function irAlFormulario(): boolean {
  const el = buscar();
  if (!el) return false;
  const quieto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView?.({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  return true;
}

/** ¿Se ve ahora mismo dónde pedir? (para no repetir debajo un botón fijo) */
export function pedirALaVista(): boolean {
  return [...document.querySelectorAll('[data-formulario-pagina],[data-pedir-principal]')].some(el => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.bottom > 60 && r.top < window.innerHeight - 90;
  });
}
