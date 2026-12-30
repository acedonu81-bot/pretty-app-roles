import { useCallback, useEffect, useRef } from 'react';
import { logEvent } from '@/lib/track';

/** Sonidos de las piezas de las guías: se cargan al primer toque, uno cada vez,
 *  y se callan al salir de la pantalla o de la página. */
export function useSonidos(articulo: string, pieza: string) {
  const audios = useRef<Record<string, HTMLAudioElement>>({});
  const zona = useRef<HTMLElement>(null);
  const medido = useRef(false);

  const callar = useCallback(() => Object.values(audios.current).forEach(a => a.pause()), []);
  const medir = useCallback((que = 'usa') => {
    if (medido.current) return;
    medido.current = true;
    void logEvent('cta_click', articulo, `blog_${pieza} ${que}`);
  }, [articulo, pieza]);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (!e.isIntersecting) callar(); });
    if (zona.current) obs.observe(zona.current);
    return () => { obs.disconnect(); callar(); };
  }, [callar]);

  const sonar = useCallback((src: string, { bucle = false, desde = 0, solo = true, volumen = 1 } = {}) => {
    medir();
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (solo) callar();
    const a = (audios.current[src] ??= new Audio(src));
    a.loop = bucle;
    a.volume = volumen;
    a.currentTime = desde;
    void a.play().catch(() => { /* sin sonido la pieza se entiende igual */ });
    return a;
  }, [callar, medir]);

  return { zona, sonar, callar, medir };
}
