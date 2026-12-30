/**
 * Tiempo de lectura de cada artículo del blog (30 dic 2026): solo cuenta mientras
 * la página está a la vista, y apunta hasta dónde se bajó. Sale un trozo cada vez
 * que se deja de mirar (cambiar de app, cerrar o ir a otra página) y el panel los
 * suma por sesión. Va como cta_click «tiempo_blog <segundos> <% bajado>».
 */
import { logEventDirecto } from '@/lib/track';

export function medirTiempoBlog(path: string): () => void {
  if (!path.startsWith('/blog/')) return () => {};
  let desde: number | null = document.visibilityState === 'hidden' ? null : Date.now();
  let bajado = 0;
  const mirarScroll = () => {
    const alto = document.documentElement.scrollHeight;
    if (alto > 0) bajado = Math.max(bajado, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / alto) * 100)));
  };
  const enviar = () => {
    if (desde === null) return;
    // Tope de 30 min por trozo: una pestaña olvidada no es una lectura.
    const seg = Math.min(1800, Math.round((Date.now() - desde) / 1000));
    desde = null;
    if (seg >= 1) logEventDirecto('cta_click', path, `tiempo_blog ${seg} ${bajado}`);
  };
  const cambio = () => {
    if (document.visibilityState === 'hidden') enviar();
    else if (desde === null) desde = Date.now();
  };
  // Solo al hacer scroll: recién montada, la página aún no tiene su altura.
  window.addEventListener('scroll', mirarScroll, { passive: true });
  document.addEventListener('visibilitychange', cambio);
  window.addEventListener('pagehide', enviar);
  return () => {
    window.removeEventListener('scroll', mirarScroll);
    document.removeEventListener('visibilitychange', cambio);
    window.removeEventListener('pagehide', enviar);
    enviar();
  };
}
