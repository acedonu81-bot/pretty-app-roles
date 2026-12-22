import { useEffect } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { cargarFicha, puedeViajar, recuperarSitio, viajarAFicha } from '@/lib/viajeFicha';

const enlaceAFicha = (e: Event) =>
  (e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="/p/"]') : null);

/** Escucha los toques en tarjetas de profesionales y abre la ficha con la foto viajando. No pinta nada. */
export default function ViajeFicha() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const tipo = useNavigationType();

  useEffect(() => {
    if (!puedeViajar()) return;
    const pedir = () => { void cargarFicha().catch(() => undefined); };
    const precargar = (e: Event) => { if (enlaceAFicha(e)) pedir(); };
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
      const a = enlaceAFicha(e);
      if (!a || a.hash || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      if (document.getElementById('ssr-snapshot')) return;
      if (viajarAFicha(a, ruta => navigate(ruta))) e.preventDefault();
    };
    window.addEventListener('click', clic);
    window.addEventListener('touchstart', precargar, { passive: true });
    window.addEventListener('mouseover', precargar, { passive: true });
    window.addEventListener('scroll', alBajar, { passive: true });
    return () => {
      window.removeEventListener('click', clic);
      window.removeEventListener('touchstart', precargar);
      window.removeEventListener('mouseover', precargar);
      window.removeEventListener('scroll', alBajar);
    };
  }, [navigate]);

  useEffect(() => (tipo === 'POP' ? recuperarSitio() : undefined), [pathname, search, tipo]);

  return null;
}
