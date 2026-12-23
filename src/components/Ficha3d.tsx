import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import type { Recorte } from '@/lib/ficha3d';
import './Ficha3d.css';

/** Variables de color y salto que lee Ficha3d.css; van en el style del contenedor de la foto. */
export const estiloFicha3d = (r: Recorte) =>
  ({ '--f3d-c1': r.c1, '--f3d-c2': r.c2, '--f3d-pop': r.pop ?? 1.2, '--f3d-sube': r.sube ?? 0 }) as React.CSSProperties;

/** Fondo de color con el nombre grande detrás. Va DENTRO del recuadro de la foto (el que recorta). */
export function Ficha3dFondo({ nombre }: { nombre: string }) {
  const corto = nombre.trim().split(/\s+/)[0] || nombre;
  const tam = Math.min(34, 150 / Math.max(corto.length, 1));
  return (
    <div className="f3d-fondo" aria-hidden="true">
      <span className="f3d-nombre" style={{ fontSize: `${tam}cqw` }}>{corto}</span>
      <div className="f3d-holo" /><div className="f3d-brillo" />
    </div>
  );
}

/** El DJ recortado. Va FUERA del recuadro que recorta, para poder salirse por arriba. */
export function Ficha3dRecorte({ src, nombre }: { src: string; nombre: string }) {
  return <div className="f3d-capa"><img className="f3d-recorte" src={src} alt={nombre} loading="lazy" draggable={false} /></div>;
}

/**
 * Activa la ficha: con ratón, al pasar por encima (y sigue al puntero); en el móvil, cuando la
 * tarjeta queda en el centro de la pantalla, con un balanceo suave. Sin "reducir movimiento" no hace nada.
 */
let fichasMovidas = 0;

export function useFicha3dActiva(ref: RefObject<HTMLElement>, activa: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!activa || !el) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const carta = el.closest<HTMLElement>('.f3d-carta');
    const inclinar = (x: number, y: number, k: number) => {
      if (carta) carta.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10 * k}deg) rotateY(${(x - 0.5) * 12 * k}deg) scale(${1 + 0.02 * k})`;
    };
    const poner = (x: number, y: number, k = 1) => {
      inclinar(x, y, k);
      el.style.setProperty('--px', String((x - 0.5) * 2));
      el.style.setProperty('--py', String((y - 0.5) * 2));
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    };
    const apagar = () => { el.removeAttribute('data-f3d-on'); poner(0.5, 0.3); if (carta) carta.style.transform = ''; };

    if (!matchMedia('(hover:none)').matches) {
      const mover = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        poner((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      };
      const entrar = (e: PointerEvent) => { el.setAttribute('data-f3d-on', '1'); mover(e); };
      el.addEventListener('pointerenter', entrar);
      el.addEventListener('pointermove', mover);
      el.addEventListener('pointerleave', apagar);
      return () => { el.removeEventListener('pointerenter', entrar); el.removeEventListener('pointermove', mover); el.removeEventListener('pointerleave', apagar); };
    }

    // Cada ficha con su desfase y su ritmo: con el mismo reloj se balanceaban las tres a la vez, como un bloque.
    const n = fichasMovidas++;
    const fase = n * 2100, ritmo = 1 + (n % 3) * 0.17;
    let raf = 0;
    const balancear = (t: number) => {
      const s = t * ritmo + fase;
      poner(0.5 + Math.sin(s / 900) * 0.35, 0.35 + Math.cos(s / 1100) * 0.2, 0.5);
      raf = requestAnimationFrame(balancear);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && e.intersectionRatio > 0.8) { el.setAttribute('data-f3d-on', '1'); raf = requestAnimationFrame(balancear); }
      else apagar();
    }, { threshold: [0, 0.8, 1] });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [ref, activa]);
}

/**
 * Foto de una tarjeta pública con la ficha 3D: recuadro que recorta (con las esquinas de arriba
 * redondeadas) + el DJ recortado que se sale por arriba. Llena a su padre (position:absolute).
 * La tarjeta que lo use debe tener overflow visible y la clase `f3d-carta` (sube al pasar el ratón).
 */
export function Ficha3dFoto({ r, nombre, radio = 16, degradado = false, children }:
  { r: Recorte; nombre: string; radio?: number; degradado?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useFicha3dActiva(ref, true);
  return (
    <div ref={ref} className="f3d-hero" style={{ position: 'absolute', inset: 0, ...estiloFicha3d(r) }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: `${radio}px ${radio}px 0 0` }}>
        {children}
        <Ficha3dFondo nombre={nombre} />
        {degradado && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 45%)' }} />}
      </div>
      <Ficha3dRecorte src={r.src} nombre={nombre} />
    </div>
  );
}
