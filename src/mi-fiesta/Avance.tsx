import { useEffect, useRef, useState } from 'react';

const N = 38;
const BARRAS = Array.from({ length: N }, (_, i) => 0.3 + 0.7 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * 0.47)));
export function minuto(s: number): string {
  const t = Math.max(0, Math.floor(s)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, seg = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${seg}` : `${m}:${seg}`;
}
/** Punto de la sesión según dónde está el dedo. */
export const punto = (x: number, izq: number, ancho: number) => (ancho > 0 ? Math.min(1, Math.max(0, (x - izq) / ancho)) : 0);

/**
 * La onda de la sesión: se toca o se arrastra para avanzar. No es un input de rango porque en el
 * iPhone esos solo se mueven si aciertas con el botoncito.
 */
export function Avance({ audio, nombre }: { audio: HTMLAudioElement; nombre: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(audio.currentTime);
  const [dura, setDura] = useState(audio.duration);
  const [dedo, setDedo] = useState<number | null>(null);
  useEffect(() => {
    const mira = () => { setT(audio.currentTime); setDura(audio.duration); };
    const que = ['timeupdate', 'durationchange', 'loadedmetadata', 'seeked'];
    mira(); que.forEach(e => audio.addEventListener(e, mira));
    return () => que.forEach(e => audio.removeEventListener(e, mira));
  }, [audio]);
  const vale = Number.isFinite(dura) && dura > 0;
  const donde = (x: number) => { const r = caja.current!.getBoundingClientRect(); return punto(x, r.left, r.width); };
  const salta = (s: number) => { audio.currentTime = Math.min(Math.max(0, s), dura - 1); setT(audio.currentTime); };
  const ahora = dedo !== null ? dedo * dura : t, parte = vale ? ahora / dura : 0;
  return (
    <>
      <span className="tx min" aria-hidden="true">{minuto(ahora)}</span>
      {vale && (
        <div className="avance" ref={caja} role="slider" tabIndex={0} aria-label={`Avanzar la sesión de ${nombre}`}
          aria-valuemin={0} aria-valuemax={Math.floor(dura)} aria-valuenow={Math.floor(ahora)} aria-valuetext={`${minuto(ahora)} de ${minuto(dura)}`}
          // Sin esto, el dedo pasaría al siguiente profesional.
          onPointerDown={e => { e.stopPropagation(); if (!e.isPrimary) return; e.currentTarget.setPointerCapture?.(e.pointerId); setDedo(donde(e.clientX)); }}
          onPointerMove={e => { if (dedo !== null) setDedo(donde(e.clientX)); }}
          onPointerUp={e => { if (dedo === null) return; salta(donde(e.clientX) * dura); setDedo(null); }}
          onPointerCancel={() => setDedo(null)}
          onKeyDown={e => {
            const s = { ArrowRight: 30, ArrowUp: 30, ArrowLeft: -30, ArrowDown: -30, PageUp: 300, PageDown: -300 }[e.key];
            if (s) { e.preventDefault(); e.stopPropagation(); salta(audio.currentTime + s); }
          }}>
          {BARRAS.map((h, i) => <i key={i} className={(i + 0.5) / N <= parte ? 'ya' : ''} style={{ height: `${Math.round(h * 100)}%` }} />)}
          <b style={{ left: `${parte * 100}%` }} />
        </div>
      )}
      {vale && <span className="total" aria-hidden="true">{minuto(dura)}</span>}
    </>
  );
}
