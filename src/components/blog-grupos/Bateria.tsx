import { useCallback, useEffect, useRef, useState } from 'react';
import { logEvent } from '@/lib/track';

/**
 * Batería que se toca en el artículo de grupos (idea de Daniel, 10 dic 2026).
 * Foto real de una batería (vista desde el taburete) y sonidos grabados:
 * - Foto: Pravito, Wikimedia Commons, CC BY-SA 4.0.
 * - Sonidos: Virtuosity Drums (sfzinstruments/virtuosity_drums), CC0.
 */
type Pieza = 'crash' | 'crash2' | 'ride' | 'charles' | 'tom' | 'tom2' | 'caja' | 'base' | 'bombo';

// Zonas sobre la foto, en un lienzo de 1920 × 1238. El orden importa: lo último queda encima.
type Zona = { x: number; y: number; rx: number; ry: number; giro?: number };
const PIEZAS: { id: Pieza; nombre: string; tecla: string; sonido: string; tono?: number; plato?: boolean; zonas: Zona[] }[] = [
  { id: 'bombo', nombre: 'Bombo', tecla: 'Espacio', sonido: 'bombo', zonas: [{ x: 935, y: 790, rx: 135, ry: 135 }, { x: 900, y: 1075, rx: 75, ry: 130 }] },
  { id: 'tom', nombre: 'Tom', tecla: 'E', sonido: 'tom', zonas: [{ x: 743, y: 445, rx: 142, ry: 165 }] },
  { id: 'tom2', nombre: 'Tom 2', tecla: 'R', sonido: 'tom', tono: 0.82, zonas: [{ x: 1047, y: 455, rx: 160, ry: 180 }] },
  { id: 'caja', nombre: 'Caja', tecla: 'S', sonido: 'caja', zonas: [{ x: 645, y: 865, rx: 208, ry: 185 }] },
  { id: 'base', nombre: 'Tom base', tecla: 'L', sonido: 'base', zonas: [{ x: 1293, y: 855, rx: 218, ry: 200, giro: 15 }] },
  { id: 'crash', nombre: 'Crash', tecla: 'Q', sonido: 'crash', plato: true, zonas: [{ x: 434, y: 278, rx: 273, ry: 134, giro: 5 }] },
  { id: 'crash2', nombre: 'Crash 2', tecla: 'O', sonido: 'crash2', plato: true, zonas: [{ x: 1376, y: 267, rx: 268, ry: 190, giro: 28 }] },
  { id: 'ride', nombre: 'Ride', tecla: 'P', sonido: 'ride', plato: true, zonas: [{ x: 1700, y: 730, rx: 255, ry: 200, giro: 24 }] },
  { id: 'charles', nombre: 'Charles', tecla: 'A', sonido: 'charles', plato: true, zonas: [{ x: 250, y: 788, rx: 258, ry: 188, giro: -10 }] },
];
const SONIDOS = [...new Set(PIEZAS.map(p => p.sonido))];
const FOTO = '/images/blog/grupos/bateria.jpg';

// Un compás de rock, en corcheas.
const RITMO: Pieza[][] = [
  ['bombo', 'charles'], ['charles'], ['caja', 'charles'], ['charles'],
  ['bombo', 'charles'], ['bombo', 'charles'], ['caja', 'charles'], ['charles'],
];

export default function Bateria({ articlePath }: { articlePath: string }) {
  const descargas = useRef<Record<string, Promise<ArrayBuffer>>>({});
  const audio = useRef<{ ctx: AudioContext; salida: AudioNode; buffers: Record<string, Promise<AudioBuffer>> } | null>(null);
  const [sonando, setSonando] = useState<Partial<Record<Pieza, number>>>({});
  const [golpes, setGolpes] = useState(0);
  const [ritmo, setRitmo] = useState(false);
  const medido = useRef(false);

  const descargar = useCallback((nombre: string) => {
    descargas.current[nombre] ??= fetch(`/sounds/bateria/${nombre}.mp3`).then(r => r.arrayBuffer());
    return descargas.current[nombre];
  }, []);

  // Se descargan al cargar (200 KB) para que el primer golpe no llegue tarde.
  useEffect(() => { SONIDOS.forEach(s => void descargar(s).catch(() => delete descargas.current[s])); }, [descargar]);

  // El audio solo arranca al primer toque, que es lo que exigen los navegadores.
  const preparar = useCallback(() => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (!audio.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const comp = ctx.createDynamicsCompressor();
      comp.connect(ctx.destination);
      const buffers = Object.fromEntries(SONIDOS.map(s => [s, descargar(s).then(b => new Promise<AudioBuffer>((ok, mal) => { void ctx.decodeAudioData(b.slice(0), ok, mal); }))]));
      audio.current = { ctx, salida: comp, buffers };
    }
    if (audio.current.ctx.state === 'suspended') void audio.current.ctx.resume();
    return audio.current;
  }, [descargar]);

  const sonar = useCallback((id: Pieza) => {
    const p = PIEZAS.find(x => x.id === id)!;
    const { ctx, salida, buffers } = preparar();
    void buffers[p.sonido].then(buffer => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = p.tono ?? 1;
      src.connect(salida);
      src.start();
    }).catch(() => {});
    setSonando(s => ({ ...s, [id]: (s[id] ?? 0) + 1 }));
  }, [preparar]);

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

  useEffect(() => () => { void audio.current?.ctx.close(); audio.current = null; }, []);

  const elipse = (z: Zona) => ({ cx: z.x, cy: z.y, rx: z.rx, ry: z.ry, transform: z.giro ? `rotate(${z.giro} ${z.x} ${z.y})` : undefined });

  return (
    <section id="bateria" className="sm:px-4 py-10 text-center select-none" style={{ background: 'radial-gradient(ellipse at 50% 20%,#FF7A45,#E8430F 70%)' }}>
      <style>{`
        @keyframes pegar { 0% { transform: scale(.955) } 55% { transform: scale(1.025) } 100% { transform: scale(1) } }
        @keyframes vibrar { 0% { transform: rotate(-5deg) } 30% { transform: rotate(3.5deg) } 60% { transform: rotate(-1.8deg) } 85% { transform: rotate(.8deg) } 100% { transform: none } }
        @keyframes destello { from { opacity: .45 } to { opacity: 0 } }
        @keyframes onda { from { opacity: .95; transform: scale(.55) } to { opacity: 0; transform: scale(1.15) } }
        @keyframes latido { 0%, 100% { opacity: .95; transform: scale(1) } 50% { opacity: .45; transform: scale(1.5) } }
        #bateria g.pieza { cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent }
        #bateria g.pieza:focus-visible .zona { stroke: #FFD84D; stroke-width: 10 }
        #bateria g.pieza:hover .zona { fill: rgba(255,216,77,.12) }
        #bateria .centrado { transform-box: fill-box; transform-origin: center }
      `}</style>
      <h2 className="text-3xl sm:text-4xl font-black mb-2 px-3" style={{ color: '#fff' }}>Toca la batería</h2>
      <p className="text-base sm:text-lg font-bold mb-5 px-3" style={{ color: '#161412' }}>Es de verdad. Sube el volumen y dale.</p>

      <figure className="max-w-5xl mx-auto">
        <svg viewBox="0 0 1920 1238" className="block w-full h-auto sm:rounded-2xl overflow-hidden" style={{ touchAction: 'manipulation', boxShadow: '0 24px 60px rgba(60,15,0,.45)' }} aria-label="Batería para tocar">
          <defs>
            {PIEZAS.map(p => (
              <clipPath key={p.id} id={`recorte-${p.id}`}>{p.zonas.map((z, i) => <ellipse key={i} {...elipse(z)} />)}</clipPath>
            ))}
          </defs>
          <image href={FOTO} width="1920" height="1238" />
          {PIEZAS.map(p => {
            const n = sonando[p.id] ?? 0;
            const z = p.zonas[0];
            return (
              <g key={p.id} className="pieza" role="button" tabIndex={0} aria-label={`${p.nombre} (tecla ${p.tecla})`}
                onPointerDown={() => tocar(p.id)}
                onPointerUp={() => { preparar(); }}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(p.id); } }}>
                {n > 0 && (
                  // El trozo de foto de esa pieza se mueve al golpearla.
                  <g key={n} style={{ animation: `${p.plato ? 'vibrar .6s' : 'pegar .16s'} ease-out`, transformOrigin: `${z.x}px ${z.y}px`, pointerEvents: 'none' }}>
                    <image href={FOTO} width="1920" height="1238" clipPath={`url(#recorte-${p.id})`} />
                  </g>
                )}
                {p.zonas.map((zona, i) => <ellipse key={i} className="zona" {...elipse(zona)} fill="transparent" />)}
                {n > 0 && (
                  <g key={`luz${n}`} style={{ pointerEvents: 'none' }}>
                    <ellipse {...elipse(z)} fill="#fff" style={{ animation: 'destello .25s ease-out forwards', opacity: 0 }} />
                    <g className="centrado" style={{ animation: 'onda .4s ease-out forwards' }}>
                      <ellipse {...elipse(z)} fill="none" stroke="#FFD84D" strokeWidth="9" />
                    </g>
                  </g>
                )}
                {golpes === 0 && !ritmo && (
                  <circle className="centrado" cx={z.x} cy={z.y} r="22" fill="#FFD84D" stroke="#fff" strokeWidth="7" style={{ animation: 'latido 1.4s ease-in-out infinite', pointerEvents: 'none' }} />
                )}
              </g>
            );
          })}
        </svg>
        <figcaption className="text-[11px] mt-2 px-3" style={{ color: '#fff' }}>
          Foto: <a href="https://commons.wikimedia.org/wiki/File:5-piece_drum_kit_with_two_crash_cymbals.jpg" target="_blank" rel="noopener" className="underline">Pravito</a> (CC BY-SA 4.0) · Sonidos: <a href="https://github.com/sfzinstruments/virtuosity_drums" target="_blank" rel="noopener" className="underline">Virtuosity Drums</a> (CC0)
        </figcaption>
      </figure>

      <p className="hidden sm:block text-sm font-bold mt-3 mb-4 px-3" style={{ color: '#fff' }}>
        Con teclado: {PIEZAS.map(p => `${p.tecla} ${p.nombre.toLowerCase()}`).join(' · ')}
      </p>
      <button type="button" onClick={() => { preparar(); setRitmo(r => !r); }} aria-pressed={ritmo}
        className="mt-3 sm:mt-0 px-7 py-3 rounded-full text-base font-black transition-transform hover:scale-105"
        style={{ background: '#FFD84D', color: '#161412' }}>
        {ritmo ? '■ Parar el ritmo' : '▶ Ponme un ritmo y toco encima'}
      </button>
      {golpes >= 12 && (
        <p className="mt-4 text-lg font-black px-3" style={{ color: '#fff' }}>
          Suenas bien. Pero un grupo de verdad en tu fiesta suena mejor. <a href="#escucha" className="underline">Escúchalos ↓</a>
        </p>
      )}
    </section>
  );
}
