// Cuánto aguanta quien entra en una página de ciudad y hasta dónde baja (14 dic
// 2026). Los hitos de "sigue" son la medida fiable: al cerrar el navegador de
// Facebook la salida no siempre llega. El panel "Online ahora" deja de contar a
// quien ya mandó su salida.
import { useEffect } from 'react';
import { logEventAlSalir } from '@/lib/track';

const HITOS_SEG = [3, 10, 20, 40, 60, 120];

export function useMedirSalida() {
  useEffect(() => {
    const t0 = performance.now();
    const ruta = location.pathname;
    let scroll = 0;
    let fuera = false;
    const resumen = (tipo: 'sigue' | 'salida') =>
      `permanencia ${tipo} seg=${Math.round((performance.now() - t0) / 1000)} scroll=${scroll}`;

    const onScroll = () => {
      const alto = document.documentElement.scrollHeight - window.innerHeight;
      if (alto > 0) scroll = Math.max(scroll, Math.min(100, Math.round((window.scrollY / alto) * 100)));
    };
    const salir = () => { if (!fuera) { fuera = true; logEventAlSalir(resumen('salida'), ruta); } };
    const onVisibilidad = () => {
      if (document.visibilityState === 'hidden') salir();
      else fuera = false;
    };

    const timers = HITOS_SEG.map(s => window.setTimeout(() => {
      if (document.visibilityState === 'visible') logEventAlSalir(resumen('sigue'), ruta);
    }, s * 1000));
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilidad);
    window.addEventListener('pagehide', salir);
    return () => {
      // Cambiar de página dentro de la web también es salir de esta.
      salir();
      timers.forEach(clearTimeout);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilidad);
      window.removeEventListener('pagehide', salir);
    };
  }, []);
}
