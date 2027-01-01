import { useCallback, useEffect, useRef, useState } from 'react';
import { logEvent } from '@/lib/track';

export interface Pista { id: string; src: string; volumen: number; ritmo?: number; filtro?: { tipo: BiquadFilterType; hz: number } }
type Canal = { fuente: AudioBufferSourceNode; ganancia: GainNode };

/** Varias pistas en bucle que arrancan a la vez y se mezclan en directo (Web Audio).
 *  Con <audio> sueltos se van separando a los pocos segundos. Se calla al salir de pantalla. */
export function useMezcla(articulo: string, pieza: string) {
  const ctx = useRef<AudioContext | null>(null);
  const datos = useRef<Record<string, Promise<AudioBuffer>>>({});
  const canales = useRef<Record<string, Canal>>({});
  const inicio = useRef(0);
  const turno = useRef(0);
  const zona = useRef<HTMLElement>(null);
  const medido = useRef(false);
  const [suena, setSuena] = useState(false);

  const parar = () => {
    Object.values(canales.current).forEach(c => { try { c.fuente.stop(); } catch { /* ya estaba parada */ } });
    canales.current = {};
  };
  const callar = useCallback(() => { turno.current++; parar(); setSuena(false); }, []);

  const poner = useCallback(async (pistas: Pista[]) => {
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articulo, `blog_${pieza} usa`); }
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    const c = (ctx.current ??= new AudioContext());
    void c.resume();
    const mio = ++turno.current;
    setSuena(true);
    try {
      const audios = await Promise.all(pistas.map(p => (datos.current[p.src] ??= fetch(p.src).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)))));
      if (mio !== turno.current) return;
      parar();
      const cuando = c.currentTime + 0.05;
      inicio.current = cuando;
      pistas.forEach((p, i) => {
        const fuente = c.createBufferSource(), ganancia = c.createGain();
        fuente.buffer = audios[i]; fuente.loop = true; fuente.playbackRate.value = p.ritmo ?? 1;
        ganancia.gain.value = p.volumen;
        if (p.filtro) {
          const f = c.createBiquadFilter(); f.type = p.filtro.tipo; f.frequency.value = p.filtro.hz;
          fuente.connect(f).connect(ganancia);
        } else fuente.connect(ganancia);
        ganancia.connect(c.destination);
        fuente.start(cuando);
        canales.current[p.id] = { fuente, ganancia };
      });
    } catch { if (mio === turno.current) setSuena(false); }
  }, [articulo, pieza]);

  const volumen = useCallback((id: string, v: number) => {
    const c = canales.current[id];
    if (c && ctx.current) c.ganancia.gain.setTargetAtTime(v, ctx.current.currentTime, 0.05);
  }, []);
  /** Un golpe suelto encima de la mezcla; `en` son segundos desde que arrancó. Sin `en`, suena ya. */
  const golpe = useCallback(async (src: string, v = 1, en?: number) => {
    const c = ctx.current;
    if (!c) return;
    const audio = await (datos.current[src] ??= fetch(src).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)));
    const fuente = c.createBufferSource(), ganancia = c.createGain();
    fuente.buffer = audio; ganancia.gain.value = v;
    fuente.connect(ganancia).connect(c.destination);
    fuente.start(en === undefined ? 0 : Math.max(c.currentTime, inicio.current + en));
  }, []);
  /** Segundos desde que arrancaron las pistas. */
  const segundos = useCallback(() => (ctx.current ? Math.max(0, ctx.current.currentTime - inicio.current) : 0), []);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (!e.isIntersecting) callar(); });
    if (zona.current) obs.observe(zona.current);
    return () => { obs.disconnect(); parar(); void ctx.current?.close(); ctx.current = null; datos.current = {}; };
  }, [callar]);

  return { zona, poner, volumen, callar, segundos, suena, golpe };
}
