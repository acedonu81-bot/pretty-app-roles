import { useCallback, useEffect, useRef, useState } from 'react';
import { medirBlogDJ } from '@/components/blog-dj/Piezas';

/**
 * Platos para pinchar y hacer scratch en el artículo de DJs (idea de Daniel, 10 dic 2026).
 * - Foto: Fastily, Wikimedia Commons, CC BY-SA 4.0.
 * - Música: «Werq» y «Funkorama», Kevin MacLeod (incompetech.com), CC BY 4.0.
 */
const FOTO = '/images/blog/dj/platos.jpg';
const COMPASES = 15.36; // segundos: 8 compases a 125 bpm
const VUELTA = 1.8; // segundos de música por vuelta (33⅓ rpm)

// Posiciones sobre la foto (1920 × 859).
const PLATOS = [
  { nombre: 'Tema 1', tema: '/sounds/dj/tema-a.mp3', x: 309, y: 515, r: 265, boton: { x: 553, y: 748, w: 62, h: 80 } },
  { nombre: 'Tema 2', tema: '/sounds/dj/tema-b.mp3', x: 1566, y: 508, r: 277, boton: { x: 1820, y: 746, w: 66, h: 82 } },
];

type Motor = { ctx: AudioContext; nodo: Promise<AudioWorkletNode> };

export default function Platos() {
  const [suena, setSuena] = useState([false, false]);
  const [cruce, setCruce] = useState(0.5);
  const [scratches, setScratches] = useState(0);
  const [fallo, setFallo] = useState(false);
  const motor = useRef<Motor | null>(null);
  const suenaRef = useRef(suena);
  suenaRef.current = suena;
  const giro = useRef([{ angulo: 0, vel: 0, mano: null as number | null }, { angulo: 0, vel: 0, mano: null as number | null }]);
  const discos = useRef(new Map<SVGGElement, number>());
  const seccion = useRef<HTMLElement>(null);
  const medido = useRef(false);

  const preparar = useCallback(() => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (!motor.current) {
      const ctx = new AudioContext();
      const nodo = (async () => {
        await ctx.audioWorklet.addModule('/sounds/dj/plato.js');
        const n = new AudioWorkletNode(ctx, 'platos', { numberOfInputs: 0, outputChannelCount: [2] });
        n.connect(ctx.destination);
        await Promise.all(PLATOS.map(async (p, i) => {
          const bytes = await (await fetch(p.tema)).arrayBuffer();
          const audio = await new Promise<AudioBuffer>((ok, mal) => { void ctx.decodeAudioData(bytes, ok, mal); });
          const datos = audio.getChannelData(0).slice(0, Math.round(COMPASES * audio.sampleRate));
          n.port.postMessage({ tipo: 'carga', plato: i, datos });
        }));
        return n;
      })();
      nodo.catch(() => setFallo(true));
      motor.current = { ctx, nodo };
    }
    if (motor.current.ctx.state === 'suspended') void motor.current.ctx.resume();
    if (!medido.current) { medido.current = true; medirBlogDJ('platos'); }
    return motor.current;
  }, []);

  const enviar = useCallback((mensaje: Record<string, unknown>) => {
    void preparar().nodo.then(n => n.port.postMessage(mensaje)).catch(() => {});
  }, [preparar]);

  const alternar = (i: number) => {
    const on = !suenaRef.current[i];
    enviar({ tipo: 'motor', plato: i, on });
    setSuena(s => s.map((v, j) => (j === i ? on : v)));
  };

  const mezclar = (valor: number) => {
    const v = Math.min(1, Math.max(0, valor));
    setCruce(v);
    enviar({ tipo: 'cruce', valor: v });
  };

  // Giro de los discos: se pinta sin repintar React.
  useEffect(() => {
    let antes = performance.now();
    let raf = 0;
    const paso = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      giro.current.forEach((g, i) => {
        if (g.mano !== null) return;
        g.vel += ((suenaRef.current[i] ? 1 : 0) - g.vel) * Math.min(1, dt / 0.12);
        g.angulo += (360 / VUELTA) * g.vel * dt;
      });
      discos.current.forEach((i, el) => el.setAttribute('transform', `rotate(${giro.current[i].angulo} ${PLATOS[i].x} ${PLATOS[i].y})`));
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => () => { void motor.current?.ctx.close(); motor.current = null; }, []);

  const anguloDe = (e: React.PointerEvent<SVGCircleElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  };

  /** El disco que gira y la zona que se agarra con el dedo o el ratón. */
  const disco = (i: number, prefijo: string) => {
    const p = PLATOS[i];
    const soltar = () => {
      const g = giro.current[i];
      if (g.mano === null) return;
      g.mano = null;
      g.vel = 0;
      enviar({ tipo: 'toca', plato: i, on: false });
      setScratches(n => n + 1);
    };
    return (
      <>
        <clipPath id={`${prefijo}-${i}`}><circle cx={p.x} cy={p.y} r={p.r} /></clipPath>
        <g clipPath={`url(#${prefijo}-${i})`}>
          <g ref={el => { if (el) discos.current.set(el, i); }}>
            <image href={FOTO} width="1920" height="859" />
          </g>
        </g>
        <circle className="vinilo" cx={p.x} cy={p.y} r={p.r} fill="transparent" role="button" aria-label={`Disco del ${p.nombre}: arrastra para hacer scratch`}
          onPointerDown={e => {
            e.currentTarget.setPointerCapture(e.pointerId);
            giro.current[i].mano = anguloDe(e);
            enviar({ tipo: 'toca', plato: i, on: true });
          }}
          onPointerMove={e => {
            const g = giro.current[i];
            if (g.mano === null) return;
            const nuevo = anguloDe(e);
            let d = nuevo - g.mano;
            if (d > Math.PI) d -= 2 * Math.PI;
            if (d < -Math.PI) d += 2 * Math.PI;
            g.mano = nuevo;
            g.angulo += d * 180 / Math.PI;
            const hz = motor.current?.ctx.sampleRate ?? 44100;
            enviar({ tipo: 'mueve', plato: i, muestras: d / (2 * Math.PI) * VUELTA * hz });
          }}
          onPointerUp={() => { preparar(); soltar(); }}
          onPointerCancel={soltar} />
      </>
    );
  };

  const agarrarCruce = (e: React.PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mezclar((e.clientX - r.left - r.width * 0.12) / (r.width * 0.76));
  };

  return (
    <section ref={seccion} id="platos" className="sm:px-4 py-10 text-center select-none" style={{ background: 'radial-gradient(ellipse at 50% 20%,#8B5CF6,#5B21B6 75%)' }}>
      <style>{`
        #platos .vinilo { cursor: grab; touch-action: none; -webkit-tap-highlight-color: transparent }
        #platos .vinilo:active { cursor: grabbing }
        #platos .boton { cursor: pointer; -webkit-tap-highlight-color: transparent }
        @keyframes pulso { 0%, 100% { stroke-opacity: 1 } 50% { stroke-opacity: .15 } }
      `}</style>
      <h2 className="text-3xl sm:text-4xl font-black mb-2 px-3" style={{ color: '#fff' }}>Pincha tú</h2>
      <p className="text-base sm:text-lg font-bold mb-5 px-3" style={{ color: '#FFD84D' }}>Dale al play, agarra el disco y haz scratch.</p>

      <figure className="max-w-5xl mx-auto">
        <svg viewBox="0 0 1920 859" className="block w-full h-auto sm:rounded-2xl overflow-hidden" style={{ boxShadow: '0 24px 60px rgba(20,0,50,.5)' }}>
          <image href={FOTO} width="1920" height="859" />
          {disco(0, 'foto')}
          {disco(1, 'foto')}
          {PLATOS.map((p, i) => (
            <g key={p.nombre} className="boton" role="button" tabIndex={0} aria-label={`${suena[i] ? 'Parar' : 'Poner'} ${p.nombre}`} aria-pressed={suena[i]}
              onClick={() => alternar(i)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar(i); } }}>
              <rect x={p.boton.x} y={p.boton.y} width={p.boton.w} height={p.boton.h} rx="6" fill={suena[i] ? 'rgba(255,216,77,.45)' : 'transparent'} stroke="#FFD84D" strokeWidth="7"
                style={{ animation: suena[0] || suena[1] ? undefined : 'pulso 1.2s ease-in-out infinite' }} />
            </g>
          ))}
          {/* Crossfader: se tapa el de la foto y se dibuja uno que se mueve */}
          <rect x="842" y="778" width="196" height="46" rx="4" fill="#4A4F55" />
          <rect x="860" y="798" width="162" height="7" rx="3" fill="#0B0B0C" />
          <rect x={868 + cruce * 118} y="772" width="28" height="58" rx="5" fill="#E5E7EB" stroke="#111" strokeWidth="3" />
          <rect x={880.5 + cruce * 118} y="776" width="3" height="50" fill="#111" style={{ pointerEvents: 'none' }} />
          <rect x="830" y="755" width="222" height="92" fill="transparent" style={{ cursor: 'ew-resize', touchAction: 'none' }}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); agarrarCruce(e); }}
            onPointerMove={e => { if (e.buttons) agarrarCruce(e); }} />
        </svg>
        <figcaption className="text-[11px] mt-2 px-3" style={{ color: '#DDD6FE' }}>
          Foto: <a href="https://commons.wikimedia.org/wiki/File:Technics_1200_and_Xone_42_1_2016-06-17.jpg" target="_blank" rel="noopener" className="underline">Fastily</a> (CC BY-SA 4.0) · Música: «Werq» y «Funkorama», <a href="https://incompetech.com" target="_blank" rel="noopener" className="underline">Kevin MacLeod</a> (CC BY 4.0)
        </figcaption>
      </figure>

      <div className="flex justify-center gap-3 mt-4 px-3">
        {PLATOS.map((p, i) => (
          <button key={p.nombre} type="button" onClick={() => alternar(i)} aria-pressed={suena[i]}
            className="px-6 py-3 rounded-full text-base font-black transition-transform hover:scale-105"
            style={{ background: suena[i] ? '#fff' : '#FFD84D', color: '#161412' }}>
            {suena[i] ? '■' : '▶'} {p.nombre}
          </button>
        ))}
      </div>
      <label className="flex items-center justify-center gap-3 mt-4 px-4 text-sm font-black whitespace-nowrap" style={{ color: '#fff' }}>
        Tema 1
        <input type="range" min="0" max="1" step="0.01" value={cruce} onChange={e => mezclar(Number(e.target.value))} aria-label="Mezclar entre los dos temas"
          className="w-full max-w-xs h-8" style={{ accentColor: '#FFD84D' }} />
        Tema 2
      </label>

      {/* En el móvil la foto queda pequeña: un disco grande para el dedo */}
      <div className="sm:hidden mt-5">
        <p className="text-sm font-black mb-2" style={{ color: '#fff' }}>Haz scratch aquí con el dedo 👇</p>
        <svg viewBox={`${PLATOS[0].x - PLATOS[0].r} ${PLATOS[0].y - PLATOS[0].r} ${PLATOS[0].r * 2} ${PLATOS[0].r * 2}`} className="block w-[72%] max-w-xs h-auto mx-auto rounded-full" style={{ boxShadow: '0 16px 40px rgba(20,0,50,.55)' }}>
          {disco(0, 'grande')}
        </svg>
      </div>

      {fallo && <p className="mt-4 text-sm font-bold px-3" style={{ color: '#fff' }}>Tu navegador no ha podido cargar el sonido. Prueba a recargar la página.</p>}
      {scratches >= 3 && (
        <p className="mt-5 text-lg font-black px-3" style={{ color: '#fff' }}>
          Tienes mano. Para tu fiesta, mejor un DJ de verdad. <a href="/contratar-dj" className="underline" style={{ color: '#FFD84D' }}>Ver DJs →</a>
        </p>
      )}
    </section>
  );
}
