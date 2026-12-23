import { useEffect } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { cargarRuta, vueltaAnimada } from '@/lib/rutas';
import { seAbrioDesde, viajarAArticulo, volverDeArticulo } from '@/lib/viajeArticulo';
import { cargarFicha, puedeViajar, recuperarSitio, viajarAFicha, viajeEnCurso } from '@/lib/viajeFicha';
import '@/lib/viajeArticulo.css';

const enlaceAFicha = (e: Event) =>
  (e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="/p/"]') : null);

const enlaceAArticulo = (e: Event) =>
  (e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[data-articulo], a[href="/blog"]') : null);

/** Escucha los toques en tarjetas (de profesionales y del blog) y abre la página con la tarjeta viajando. No pinta nada. */
export default function ViajeFicha() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const tipo = useNavigationType();

  useEffect(() => {
    if (!puedeViajar()) return;
    const pedir = () => { void cargarFicha().catch(() => undefined); };
    const precargar = (e: Event) => {
      if (enlaceAFicha(e)) pedir();
      const a = enlaceAArticulo(e);
      if (a?.dataset.articulo !== undefined) void cargarRuta(a.pathname)?.catch(() => undefined);
    };
    // Quien baja por una lista acabará abriendo una ficha: se pide ya, sin esperar al toque.
    const alBajar = () => {
      if (!document.querySelector('a[href^="/p/"] img')) return;
      window.removeEventListener('scroll', alBajar);
      const ahorra = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (!ahorra) window.setTimeout(pedir, 300);
    };
    // En window y al final: los botones de dentro de la tarjeta (play, producciones) y los
    // enlaces con comportamiento propio ya han actuado y han marcado o parado el evento.
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const ficha = enlaceAFicha(e);
      const a = ficha ?? enlaceAArticulo(e);
      if (!a || a.hash || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      if (document.getElementById('ssr-snapshot')) return;
      // Doble toque: ya se está abriendo; sin esto el segundo recargaba la página entera.
      if (viajeEnCurso()) { e.preventDefault(); return; }
      const ir = (ruta: string) => { navigate(ruta); };
      const viaja = ficha ? viajarAFicha(a, ir)
        : a.dataset.articulo !== undefined ? viajarAArticulo(a, ir)
          // "← Todos los artículos": si se vino de la lista, se vuelve a ella y no se carga otra vez.
          : seAbrioDesde('/blog') && volverDeArticulo(() => navigate(-1));
      if (viaja) e.preventDefault();
    };
    vueltaAnimada.usar = volverDeArticulo;
    window.addEventListener('click', clic);
    window.addEventListener('touchstart', precargar, { passive: true });
    window.addEventListener('mouseover', precargar, { passive: true });
    window.addEventListener('scroll', alBajar, { passive: true });
    return () => {
      vueltaAnimada.usar = null;
      window.removeEventListener('click', clic);
      window.removeEventListener('touchstart', precargar);
      window.removeEventListener('mouseover', precargar);
      window.removeEventListener('scroll', alBajar);
    };
  }, [navigate]);

  useEffect(() => (tipo === 'POP' ? recuperarSitio() : undefined), [pathname, search, tipo]);

  return null;
}
