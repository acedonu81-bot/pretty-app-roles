import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, RotateCcw } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * Plancha del artículo de food trucks: se toca cada hamburguesa y se da la vuelta.
 * - Fotos (la plancha y las hamburguesas hechas): Acabashi, Wikimedia Commons, CC BY-SA 4.0.
 * - Sonido: «Meat cook», divebomber10, Freesound, CC0.
 */
const DIR = '/images/blog/foodtruck';
const FOTO = `${DIR}/plancha.jpg`;
const HECHAS = [1, 2, 3, 4, 5].map(n => `${DIR}/hecha-${n}.webp`);

// Centro, radios y giro de cada hamburguesa sobre la foto de 1900 × 760. De atrás hacia delante.
const CARNES = [
  [334, 106, 120, 70], [580, 122, 122, 72], [832, 136, 132, 68], [1089, 110, 120, 70], [1312, 80, 115, 68], [1543, 76, 117, 64],
  [294, 250, 126, 77], [542, 271, 132, 81], [827, 276, 134, 80], [1081, 246, 130, 75], [1336, 228, 131, 75], [1567, 205, 121, 69],
  [1620, 354, 132, 86, 10], [1362, 380, 143, 80], [1087, 400, 133, 87], [210, 431, 135, 98, -15], [817, 445, 144, 94], [548, 488, 141, 100],
  [1383, 562, 149, 106], [1694, 547, 147, 109, 20],
].map(([x, y, rx, ry, giro = 0], id) => ({ id, x, y, rx, ry, giro }));

// En el móvil se acerca a la mitad derecha: las hamburguesas quedan del tamaño del dedo.
const MOVIL = { x: 672, y: 0, w: 1180, h: 700 };
const ENTERA = { x: 0, y: 0, w: 1900, h: 760 };

export default function Plancha({ articlePath }: { articlePath: string }) {
  const [movil, setMovil] = useState(false);
  const [toques, setToques] = useState<Record<number, number>>({});
  const audio = useRef<{ ctx: AudioContext; salida: AudioNode; buffer: Promise<AudioBuffer> } | null>(null);
  const bytes = useRef<Promise<ArrayBuffer> | null>(null);
  const tanda = useRef<number>();
  const medido = useRef(false);

  const vista = movil ? MOVIL : ENTERA;
  const carnes = CARNES.filter(c => c.x - c.rx >= vista.x);
  const hechas = carnes.filter(c => toques[c.id]).length;
  const terminado = hechas === carnes.length;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const mirar = () => setMovil(mq.matches);
    mirar();
    mq.addEventListener('change', mirar);
    return () => mq.removeEventListener('change', mirar);
  }, []);

  const descargar = () => (bytes.current ??= fetch('/sounds/plancha/chisporroteo.mp3').then(r => r.arrayBuffer()));
  useEffect(() => { descargar().catch(() => { bytes.current = null; }); }, []);

  const chisporrotear = useCallback((volumen: number) => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (!audio.current) {
      const ctx = new AudioContext();
      const salida = ctx.createDynamicsCompressor();
      salida.connect(ctx.destination);
      const buffer = descargar().then(b => new Promise<AudioBuffer>((ok, mal) => { void ctx.decodeAudioData(b.slice(0), ok, mal); }));
      audio.current = { ctx, salida, buffer };
      HECHAS.forEach(src => { new Image().src = src; });
    }
    const { ctx, salida, buffer } = audio.current;
    if (ctx.state === 'suspended') void ctx.resume();
    void buffer.then(b => {
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      s.buffer = b;
      s.playbackRate.value = 0.9 + Math.random() * 0.25;
      g.gain.value = volumen;
      s.connect(g).connect(salida);
      s.start();
    }).catch(() => {});
  }, []);

  const voltear = useCallback((id: number, volumen = 0.8) => {
    chisporrotear(volumen);
    setToques(t => ({ ...t, [id]: (t[id] ?? 0) + 1 }));
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articlePath, 'blog_foodtruck plancha'); }
  }, [chisporrotear, articlePath]);

  const parar = () => window.clearInterval(tanda.current);
  useEffect(() => () => { parar(); void audio.current?.ctx.close(); audio.current = null; }, []);

  const todas = () => {
    parar();
    const cola = carnes.filter(c => !toques[c.id]).map(c => c.id);
    const siguiente = () => {
      const id = cola.shift();
      if (id === undefined) parar(); else voltear(id, 0.35);
    };
    siguiente();
    tanda.current = window.setInterval(siguiente, 120);
  };
  const otraTanda = () => { parar(); setToques({}); };

  return (
    <section id="plancha" className="sm:px-4 py-10 text-center select-none scroll-mt-4" style={{ background: 'radial-gradient(ellipse at 50% 15%,#EA580C,#B91C1C 78%)' }}>
      <style>{`
        @keyframes levantar { from { opacity: 1; transform: none } 99% { opacity: 1 } to { opacity: 0; transform: translateY(-70px) scaleY(.04) } }
        @keyframes caer { 0%, 38% { opacity: 0; transform: translateY(-70px) scaleY(.04) } 39% { opacity: 1 } 78% { transform: translateY(0) scale(1.05,.95) } 100% { transform: none } }
        @keyframes apretar { 40% { transform: scale(1.06,.9) } }
        @keyframes humo { 0% { opacity: 0; transform: translateY(0) scale(.5) } 25% { opacity: .75 } 100% { opacity: 0; transform: translateY(-170px) scale(1.7) } }
        @keyframes aviso { 0%, 100% { opacity: .95; transform: scale(1) } 50% { opacity: .35; transform: scale(1.12) } }
        #plancha .carne { cursor: pointer; outline: none; -webkit-tap-highlight-color: transparent }
        #plancha .carne:hover .zona, #plancha .carne:focus-visible .zona { stroke: #FFD84D; stroke-width: 7 }
        #plancha .c { transform-box: fill-box; transform-origin: center }
        @media (prefers-reduced-motion: reduce) { #plancha .c { animation: none !important } }
      `}</style>
      <h2 className="text-3xl sm:text-5xl font-black mb-2 px-3" style={{ color: '#fff' }}>Dales la vuelta</h2>
      <p className="text-base sm:text-lg font-bold mb-5 px-3" style={{ color: '#FFE27A' }}>Sube el volumen y toca una hamburguesa.</p>

      <figure className="max-w-6xl mx-auto">
        <svg viewBox={`${vista.x} ${vista.y} ${vista.w} ${vista.h}`} className="block w-full h-auto sm:rounded-2xl overflow-hidden"
          style={{ touchAction: 'manipulation', boxShadow: '0 24px 60px rgba(70,10,0,.45)' }} aria-label="Plancha con hamburguesas para darles la vuelta">
          <defs>
            <radialGradient id="ft-hierro"><stop offset="78%" stopColor="#0d1117" /><stop offset="100%" stopColor="#0d1117" stopOpacity="0" /></radialGradient>
            <radialGradient id="ft-humo"><stop offset="0%" stopColor="#fff" stopOpacity=".6" /><stop offset="100%" stopColor="#fff" stopOpacity="0" /></radialGradient>
            {CARNES.map(c => <clipPath key={c.id} id={`ft-carne-${c.id}`}><ellipse cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} transform={`rotate(${c.giro} ${c.x} ${c.y})`} /></clipPath>)}
          </defs>
          <image href={FOTO} width="1900" height="760" />
          {carnes.map(c => {
            const n = toques[c.id] ?? 0;
            const giro = `rotate(${c.giro} ${c.x} ${c.y})`;
            const w = c.rx * 2.14, h = c.ry * 2.16;
            return (
              <g key={c.id} className="carne" role="button" tabIndex={0} aria-label={`Hamburguesa ${c.id + 1}${n ? ', hecha' : ''}`} aria-pressed={n > 0}
                onClick={() => voltear(c.id)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); voltear(c.id); } }}>
                {n > 0 && (
                  <g style={{ pointerEvents: 'none' }}>
                    <ellipse cx={c.x} cy={c.y} rx={c.rx * 1.12} ry={c.ry * 1.12} transform={giro} fill="url(#ft-hierro)" />
                    {n === 1 && (
                      <g className="c" style={{ opacity: 0, transformOrigin: `${c.x}px ${c.y}px`, transformBox: 'view-box', animation: 'levantar .2s ease-in' }}>
                        <image href={FOTO} width="1900" height="760" clipPath={`url(#ft-carne-${c.id})`} />
                      </g>
                    )}
                    <g transform={giro}>
                      <image key={n} className="c" href={HECHAS[c.id % HECHAS.length]} x={c.x - w / 2} y={c.y - h / 2} width={w} height={h} preserveAspectRatio="none"
                        style={{ animation: n === 1 ? 'caer .5s ease-out' : 'apretar .25s ease-out' }} />
                    </g>
                    {[-0.45, 0.05, 0.5].map((dx, i) => (
                      <circle key={`${n}-${i}`} className="c" cx={c.x + dx * c.rx} cy={c.y - 10} r={c.rx * 0.6} fill="url(#ft-humo)"
                        style={{ opacity: 0, animation: `humo ${1.3 + i * 0.25}s ease-out ${0.2 + i * 0.12}s` }} />
                    ))}
                  </g>
                )}
                <ellipse className="zona" cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} transform={giro} fill="transparent" />
                {hechas === 0 && c.id === 14 && (
                  <ellipse className="c" cx={c.x} cy={c.y} rx={c.rx} ry={c.ry} fill="none" stroke="#FFD84D" strokeWidth="9" style={{ pointerEvents: 'none', animation: 'aviso 1.3s ease-in-out infinite' }} />
                )}
              </g>
            );
          })}
        </svg>
        <figcaption className="text-[11px] mt-2 px-3" style={{ color: '#fff' }}>
          Fotos: <a href="https://commons.wikimedia.org/wiki/File:Griddled_hamburger_Copped_Hall_house_and_gardens_open_day_event,_Essex,_England.jpg" target="_blank" rel="noopener" className="underline">Acabashi</a>, recortadas (CC BY-SA 4.0) · Sonido: <a href="https://freesound.org/s/459818/" target="_blank" rel="noopener" className="underline">divebomber10</a> (CC0)
        </figcaption>
      </figure>

      <p className="text-xl sm:text-3xl font-black mt-5 px-4 min-h-[3.5rem] sm:min-h-[2.5rem]" aria-live="polite" style={{ color: '#fff' }}>
        {terminado
          ? `${carnes.length} raciones listas. Para 100 invitados te quedan ${100 - carnes.length}.`
          : hechas > 0 ? `${hechas} de ${carnes.length} en su punto` : ''}
      </p>
      <button type="button" onClick={terminado ? otraTanda : todas}
        className="mt-2 inline-flex items-center gap-2 px-7 py-3 rounded-full text-base font-black transition-transform hover:scale-105"
        style={{ background: '#FFD84D', color: '#161412' }}>
        {terminado ? <><RotateCcw size={18} /> Otra tanda</> : <><Flame size={18} /> Dales la vuelta a todas</>}
      </button>
    </section>
  );
}
