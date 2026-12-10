import { useCallback, useEffect, useRef, useState } from 'react';
import { logEvent } from '@/lib/track';

/**
 * Batería que se toca en el artículo de grupos (idea de Daniel, 10 dic 2026).
 * Los sonidos se generan con Web Audio: no hay archivos que descargar. El audio
 * solo arranca al primer toque, que es lo que exigen los navegadores.
 */
type Pieza = 'crash' | 'hihat' | 'tom1' | 'tom2' | 'caja' | 'base' | 'ride' | 'bombo';

function ruido(ctx: AudioContext, t: number, dur: number, tipo: BiquadFilterType, freq: number, vol: number, salida: AudioNode) {
  const n = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filtro = ctx.createBiquadFilter();
  filtro.type = tipo;
  filtro.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filtro).connect(g).connect(salida);
  src.start(t);
}

function golpe(ctx: AudioContext, t: number, desde: number, hasta: number, dur: number, vol: number, salida: AudioNode, forma: OscillatorType = 'sine') {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = forma;
  o.frequency.setValueAtTime(desde, t);
  o.frequency.exponentialRampToValueAtTime(hasta, t + dur * 0.6);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(salida);
  o.start(t);
  o.stop(t + dur);
}

const SONIDOS: Record<Pieza, (c: AudioContext, t: number, s: AudioNode) => void> = {
  bombo: (c, t, s) => { golpe(c, t, 160, 42, 0.45, 1.2, s); ruido(c, t, 0.03, 'lowpass', 900, 0.5, s); },
  caja: (c, t, s) => { golpe(c, t, 230, 160, 0.13, 0.55, s, 'triangle'); ruido(c, t, 0.2, 'highpass', 1400, 0.75, s); },
  tom1: (c, t, s) => { golpe(c, t, 260, 140, 0.32, 0.9, s); ruido(c, t, 0.04, 'bandpass', 900, 0.25, s); },
  tom2: (c, t, s) => { golpe(c, t, 200, 105, 0.38, 0.9, s); ruido(c, t, 0.04, 'bandpass', 700, 0.25, s); },
  base: (c, t, s) => { golpe(c, t, 125, 62, 0.55, 1, s); ruido(c, t, 0.05, 'bandpass', 450, 0.25, s); },
  hihat: (c, t, s) => ruido(c, t, 0.07, 'highpass', 7500, 0.45, s),
  crash: (c, t, s) => { ruido(c, t, 1.5, 'highpass', 4200, 0.55, s); ruido(c, t, 0.7, 'bandpass', 9000, 0.3, s); },
  ride: (c, t, s) => { ruido(c, t, 0.7, 'highpass', 8500, 0.2, s); golpe(c, t, 3100, 3000, 0.6, 0.09, s, 'square'); },
};

// Posición de cada pieza en el dibujo (viewBox 800 × 520), vista desde el público.
const PIEZAS: { id: Pieza; nombre: string; tecla: string; x: number; y: number; rx: number; ry: number; plato?: boolean }[] = [
  { id: 'crash', nombre: 'Crash', tecla: 'Q', x: 140, y: 110, rx: 105, ry: 38, plato: true },
  { id: 'ride', nombre: 'Ride', tecla: 'P', x: 665, y: 125, rx: 110, ry: 40, plato: true },
  { id: 'tom1', nombre: 'Tom', tecla: 'E', x: 305, y: 185, rx: 72, ry: 60 },
  { id: 'tom2', nombre: 'Tom 2', tecla: 'R', x: 485, y: 185, rx: 72, ry: 60 },
  { id: 'hihat', nombre: 'Charles', tecla: 'A', x: 95, y: 275, rx: 82, ry: 28, plato: true },
  { id: 'bombo', nombre: 'Bombo', tecla: 'Espacio', x: 395, y: 375, rx: 122, ry: 122 },
  { id: 'caja', nombre: 'Caja', tecla: 'S', x: 195, y: 370, rx: 86, ry: 56 },
  { id: 'base', nombre: 'Tom base', tecla: 'L', x: 615, y: 380, rx: 92, ry: 66 },
];

// Un compás de rock, en corcheas.
const RITMO: Pieza[][] = [
  ['bombo', 'hihat'], ['hihat'], ['caja', 'hihat'], ['hihat'],
  ['bombo', 'hihat'], ['bombo', 'hihat'], ['caja', 'hihat'], ['hihat'],
];

export default function Bateria({ articlePath }: { articlePath: string }) {
  const audio = useRef<{ ctx: AudioContext; salida: AudioNode } | null>(null);
  const [sonando, setSonando] = useState<Partial<Record<Pieza, number>>>({});
  const [golpes, setGolpes] = useState(0);
  const [ritmo, setRitmo] = useState(false);
  const medido = useRef(false);

  const preparar = () => {
    if (!audio.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const comp = ctx.createDynamicsCompressor();
      comp.connect(ctx.destination);
      audio.current = { ctx, salida: comp };
    }
    if (audio.current.ctx.state === 'suspended') void audio.current.ctx.resume();
    return audio.current;
  };

  const sonar = useCallback((id: Pieza) => {
    const { ctx, salida } = preparar();
    SONIDOS[id](ctx, ctx.currentTime, salida);
    setSonando(s => ({ ...s, [id]: (s[id] ?? 0) + 1 }));
  }, []);

  const tocar = useCallback((id: Pieza) => {
    sonar(id);
    setGolpes(g => g + 1);
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articlePath, 'blog_grupos bateria'); }
  }, [sonar, articlePath]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, button, a, summary')) return;
      const p = PIEZAS.find(x => (x.tecla === 'Espacio' ? e.code === 'Space' : e.key.toUpperCase() === x.tecla));
      // El espacio solo toca el bombo si ya se está jugando: si no, debe bajar la página.
      if (!p || (p.id === 'bombo' && !medido.current)) return;
      e.preventDefault();
      tocar(p.id);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [tocar]);

  useEffect(() => {
    if (!ritmo) return;
    let paso = 0;
    const t = setInterval(() => { RITMO[paso % RITMO.length].forEach(sonar); paso++; }, 270);
    return () => clearInterval(t);
  }, [ritmo, sonar]);

  useEffect(() => () => { void audio.current?.ctx.close(); }, []);

  return (
    <section id="bateria" className="px-3 py-10 text-center select-none" style={{ background: 'radial-gradient(ellipse at 50% 20%,#FF7A45,#E8430F 70%)' }}>
      <style>{`
        @keyframes pegar { 0% { transform: scale(.9) } 55% { transform: scale(1.05) } 100% { transform: scale(1) } }
        @keyframes vibrar { 0% { transform: rotate(-7deg) } 35% { transform: rotate(5deg) } 70% { transform: rotate(-2deg) } 100% { transform: none } }
        @keyframes onda { from { opacity: .9; transform: scale(1) } to { opacity: 0; transform: scale(1.45) } }
        #bateria g.pieza { cursor: pointer; outline: none }
        #bateria g.pieza:focus-visible .aro { stroke: #fff; stroke-width: 10 }
        #bateria g.anima { transform-box: fill-box; transform-origin: center }
      `}</style>
      <h2 className="text-3xl sm:text-4xl font-black mb-2" style={{ color: '#fff' }}>Toca la batería</h2>
      <p className="text-base sm:text-lg font-bold mb-4" style={{ color: '#161412' }}>Sube el volumen y dale a los tambores.</p>

      <svg viewBox="0 0 800 520" className="w-full max-w-3xl mx-auto" style={{ touchAction: 'manipulation' }} aria-label="Batería para tocar">
        {/* Soportes */}
        <g stroke="#E5E7EB" strokeWidth="7" strokeLinecap="round" fill="none">
          <path d="M140 110 L165 500 M165 440 L120 500 M165 440 L210 500" />
          <path d="M665 125 L645 500 M645 440 L600 500 M645 440 L690 500" />
          <path d="M95 275 L105 500 M105 450 L65 500 M105 450 L140 500" />
          <path d="M305 220 L370 290 M485 220 L420 290" />
        </g>
        {PIEZAS.map(p => {
          const n = sonando[p.id] ?? 0;
          return (
            <g key={p.id} className="pieza" role="button" tabIndex={0} aria-label={`${p.nombre} (tecla ${p.tecla})`}
              onPointerDown={() => tocar(p.id)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(p.id); } }}>
              <g key={n} className="anima" style={{ animation: n ? `${p.plato ? 'vibrar .45s' : 'pegar .18s'} ease-out` : undefined }}>
                {p.plato ? <>
                  <ellipse className="aro" cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill="#F2C14E" stroke="#A87412" strokeWidth="4" />
                  <ellipse cx={p.x} cy={p.y} rx={p.rx * 0.66} ry={p.ry * 0.66} fill="none" stroke="#C9921F" strokeWidth="2" />
                  <ellipse cx={p.x} cy={p.y} rx={p.rx * 0.18} ry={p.ry * 0.24} fill="#FFE29A" />
                </> : p.id === 'bombo' ? <>
                  <circle className="aro" cx={p.x} cy={p.y} r={p.rx} fill="#5B21B6" stroke="#E5E7EB" strokeWidth="12" />
                  <circle cx={p.x} cy={p.y} r={p.rx - 24} fill="#FFF8E7" />
                  <text x={p.x} y={p.y + 2} textAnchor="middle" fontSize="44" fontWeight="900" fill="#161412">XPEAK</text>
                </> : <>
                  <path d={`M${p.x - p.rx} ${p.y} v${p.ry * 0.85} a${p.rx} ${p.ry * 0.6} 0 0 0 ${p.rx * 2} 0 v${-p.ry * 0.85}`} fill="#5B21B6" stroke="#3B0764" strokeWidth="3" />
                  {[-0.6, 0, 0.6].map(k => <rect key={k} x={p.x + p.rx * k - 4} y={p.y + p.ry * 0.45} width="8" height={p.ry * 0.6} rx="3" fill="#E5E7EB" />)}
                  <ellipse className="aro" cx={p.x} cy={p.y} rx={p.rx} ry={p.ry * 0.62} fill="#FFF8E7" stroke="#E5E7EB" strokeWidth="9" />
                </>}
              </g>
              {n > 0 && (
                <ellipse key={`onda${n}`} cx={p.x} cy={p.y} rx={p.rx} ry={p.id === 'bombo' || p.plato ? p.ry : p.ry * 0.62} fill="none" stroke="#fff" strokeWidth="5"
                  style={{ animation: 'onda .45s ease-out forwards', transformOrigin: `${p.x}px ${p.y}px`, pointerEvents: 'none' }} />
              )}
              <text x={p.x} y={p.id === 'bombo' ? p.y + 46 : p.y + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#161412" style={{ pointerEvents: 'none' }}>{p.nombre}</text>
            </g>
          );
        })}
      </svg>

      <p className="hidden sm:block text-sm font-bold mt-2 mb-4" style={{ color: '#fff' }}>
        Con teclado: {PIEZAS.map(p => `${p.tecla} ${p.nombre.toLowerCase()}`).join(' · ')}
      </p>
      <button type="button" onClick={() => { preparar(); setRitmo(r => !r); }} aria-pressed={ritmo}
        className="mt-3 sm:mt-0 px-7 py-3 rounded-full text-base font-black transition-transform hover:scale-105"
        style={{ background: '#FFD84D', color: '#161412' }}>
        {ritmo ? '■ Parar el ritmo' : '▶ Ponme un ritmo y toco encima'}
      </button>
      {golpes >= 12 && (
        <p className="mt-4 text-lg font-black" style={{ color: '#fff' }}>
          Suenas bien. Pero un grupo de verdad en tu fiesta suena mejor. <a href="#escucha" className="underline">Escúchalos ↓</a>
        </p>
      )}
    </section>
  );
}
