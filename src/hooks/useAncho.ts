import { useEffect, useState } from 'react';

/** true desde `px` de ancho: para montar laterales o franjas, nunca las dos cosas. */
export function useAncho(px: number) {
  const consulta = `(min-width: ${px}px)`;
  const [ancho, setAncho] = useState(() => typeof window === 'undefined' ? false : window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const cambio = () => setAncho(mq.matches);
    cambio();
    mq.addEventListener('change', cambio);
    return () => mq.removeEventListener('change', cambio);
  }, [consulta]);
  return ancho;
}
