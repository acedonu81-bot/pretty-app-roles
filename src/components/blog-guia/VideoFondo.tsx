import { useEffect, useRef } from 'react';

/** Vídeo mudo en bucle que solo corre cuando se ve. Con "reducir movimiento" se queda la foto. */
export default function VideoFondo({ src, poster, className = '' }: { src: string; poster: string; className?: string }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) void el.play().catch(() => {}); else el.pause(); });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return <video ref={v} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" className={className} />;
}
