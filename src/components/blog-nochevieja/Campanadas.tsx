import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Music, Square } from 'lucide-react';
import { medirNochevieja } from '@/components/blog-nochevieja/Piezas';

/**
 * Las doce uvas con campanadas grabadas; al acabar entra el DJ (29 dic 2026).
 * - Reloj: Javier Casado Tirado, Wikimedia Commons, CC BY-SA 3.0.
 * - Uvas: jacinta lluch valero, Wikimedia Commons, CC BY-SA 2.0.
 * - Campanas: catedral de Estocolmo, Holger Ellgaard, Wikimedia Commons, CC BY-SA 3.0.
 * - Música: «Werq», Kevin MacLeod, CC BY 4.0.
 */
const SONIDOS = { cuarto: '/sounds/campanadas/cuarto.mp3', campanada: '/sounds/campanadas/campanada.mp3', tema: '/sounds/dj/tema-a.mp3' };
type Sonido = keyof typeof SONIDOS;
type Fase = 'antes' | 'cuartos' | 'uvas' | 'fiesta' | 'fin';

const ENTRE_CUARTOS = 1.4;
const PRIMERA = 4 * ENTRE_CUARTOS + 1.2;
const ENTRE_CAMPANADAS = 3;
const FIESTA = PRIMERA + 12 * ENTRE_CAMPANADAS;
const DURA_FIESTA = 15;

export default function Campanadas({ alPedir }: { alPedir: () => void }) {
  const [fase, setFase] = useState<Fase>('antes');
  const [toque, setToque] = useState(0);
  const [comidas, setComidas] = useState<number[]>([]);
  const [prisa, setPrisa] = useState(false);
  const [fallo, setFallo] = useState(false);
  const audio = useRef<{ ctx: AudioContext; buffers: Promise<Record<Sonido, AudioBuffer>> } | null>(null);
  const fuentes = useRef<AudioBufferSourceNode[]>([]);
  const reloj = useRef(0);
  const turno = useRef(0);

  const callar = useCallback(() => {
    turno.current++;
    window.clearInterval(reloj.current);
    fuentes.current.forEach(f => { try { f.stop(); } catch { /* ya había terminado */ } });
    fuentes.current = [];
  }, []);

  useEffect(() => () => { callar(); void audio.current?.ctx.close(); audio.current = null; }, [callar]);

  // El audio solo arranca al primer toque, que es lo que exigen los navegadores.
  const preparar = () => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    if (!audio.current) {
      const ctx = new AudioContext();
      const cargar = async (url: string) => {
        const r = await fetch(url);
        if (!r.ok) throw new Error(url);
        const bytes = await r.arrayBuffer();
        return new Promise<AudioBuffer>((ok, mal) => { void ctx.decodeAudioData(bytes, ok, mal); });
      };
      const buffers = Promise.all([cargar(SONIDOS.cuarto), cargar(SONIDOS.campanada), cargar(SONIDOS.tema)])
        .then(([cuarto, campanada, tema]) => ({ cuarto, campanada, tema }));
      audio.current = { ctx, buffers };
    }
    if (audio.current.ctx.state === 'suspended') void audio.current.ctx.resume();
    return audio.current;
  };

  /** desde: segundo de la secuencia en el que se empieza (0, o la fiesta directamente). */
  const empezar = async (desde: number) => {
    callar();
    const mio = turno.current;
    setFallo(false); setPrisa(false); setToque(0);
    if (desde === 0) setComidas([]);
    setFase(desde === 0 ? 'cuartos' : 'fiesta');
    medirNochevieja(desde === 0 ? 'campanadas' : 'campanadas saltar');
    try {
      const { ctx, buffers } = preparar();
      const b = await buffers;
      if (mio !== turno.current) return;
      const cero = ctx.currentTime + 0.15 - desde;
      const poner = (que: Sonido, t: number, volumen: number, dura?: number) => {
        if (t < desde) return;
        const f = ctx.createBufferSource();
        const g = ctx.createGain();
        f.buffer = b[que];
        g.gain.value = volumen;
        if (dura) {
          g.gain.setValueAtTime(volumen, cero + t + dura - 3);
          g.gain.linearRampToValueAtTime(0, cero + t + dura);
        }
        f.connect(g).connect(ctx.destination);
        f.start(cero + t);
        if (dura) f.stop(cero + t + dura);
        fuentes.current.push(f);
      };
      for (let i = 0; i < 4; i++) poner('cuarto', i * ENTRE_CUARTOS, 0.6);
      for (let i = 0; i < 12; i++) poner('campanada', PRIMERA + i * ENTRE_CAMPANADAS, 0.9);
      poner('tema', FIESTA, 0.75, DURA_FIESTA);
      reloj.current = window.setInterval(() => {
        const t = ctx.currentTime - cero;
        if (t >= FIESTA + DURA_FIESTA) { callar(); setFase('fin'); return; }
        if (t >= FIESTA) { setFase('fiesta'); return; }
        if (t >= PRIMERA) { setFase('uvas'); setToque(Math.min(12, Math.floor((t - PRIMERA) / ENTRE_CAMPANADAS) + 1)); }
      }, 50);
    } catch {
      if (audio.current) { void audio.current.ctx.close(); audio.current = null; }
      setFase('antes'); setFallo(true);
    }
  };

  const comer = (i: number) => {
    if (fase !== 'uvas' || comidas.includes(i)) return;
    if (comidas.length >= toque) { setPrisa(true); return; }
    setPrisa(false);
    setComidas(c => [...c, i]);
  };

  const sonando = fase === 'cuartos' || fase === 'uvas' || fase === 'fiesta';
  const acabado = fase === 'fiesta' || fase === 'fin';
  const n = comidas.length;
  const mensaje = fallo ? 'No se ha podido cargar el sonido. Vuelve a intentarlo.'
    : fase === 'antes' ? 'Una uva con cada campanada. Sube el volumen.'
    : fase === 'cuartos' ? 'Quieto, que son los cuartos.'
    : fase === 'uvas' ? (prisa ? 'Espera a la siguiente campanada.' : toque - n > 1 ? `¡Llevas ${toque - n} de retraso!` : 'Toca una uva.')
    : n === 12 ? '¡Las doce! Y ahora entra el DJ.' : n > 0 ? `${n} de 12. Y ahora entra el DJ.` : 'Y ahora entra el DJ.';

  return (
    <section id="campanadas" className="scroll-mt-4 select-none" style={{ background: '#9F1239', color: '#fff' }}>
      <style>{`
        #campanadas .onda { transform-box: fill-box; transform-origin: center; animation: onda 1.6s ease-out both }
        @keyframes onda { from { transform: scale(.3); opacity: 1 } to { transform: scale(3.4); opacity: 0 } }
        @media (prefers-reduced-motion: reduce) { #campanadas .onda { animation: none; opacity: 0 } }
      `}</style>
      <div className="grid lg:grid-cols-2">
        <div className="relative">
          <img src="/images/blog/nochevieja/reloj.jpg" alt="Torre del reloj de la Puerta del Sol de Madrid, con sus campanas, al atardecer" loading="lazy"
            className="block w-full h-72 sm:h-96 lg:h-full lg:min-h-[34rem] object-cover" />
          {fase === 'uvas' && (
            <svg key={toque} viewBox="0 0 100 100" className="absolute left-1/2 top-[38%] w-40 h-40 -translate-x-1/2 -translate-y-1/2 pointer-events-none" aria-hidden>
              <circle className="onda" cx="50" cy="50" r="14" fill="none" stroke="#FFD84D" strokeWidth="2" />
            </svg>
          )}
          {fase === 'uvas' && (
            <span className="absolute left-4 bottom-2 text-8xl sm:text-9xl font-black leading-none" style={{ color: '#FFD84D', textShadow: '0 2px 18px rgba(0,0,0,.6)' }} aria-hidden>{toque}</span>
          )}
        </div>
        <div className="flex flex-col justify-center px-5 sm:px-10 lg:px-14 py-10">
          <h2 className="text-3xl sm:text-4xl font-black mb-2">¿Llegas a las doce uvas?</h2>
          <p className="text-lg font-bold mb-6 min-h-[3.5rem] sm:min-h-[1.75rem]" aria-live="polite" style={{ color: '#FFD84D' }}>{mensaje}</p>
          <div className="grid grid-cols-6 gap-2 sm:gap-3 max-w-md mb-7">
            {Array.from({ length: 12 }, (_, i) => {
              const fuera = comidas.includes(i);
              return (
                <button key={i} type="button" onClick={() => comer(i)} disabled={fase !== 'uvas' || fuera} aria-label={fuera ? `Uva ${i + 1}, comida` : `Comer la uva ${i + 1}`}
                  className="aspect-[1.1] rounded-[50%] overflow-hidden transition-all duration-200 motion-reduce:transition-none enabled:hover:scale-110"
                  style={{ transform: fuera ? 'scale(0)' : undefined, boxShadow: '0 6px 14px rgba(50,0,15,.45)', touchAction: 'manipulation' }}>
                  <img src="/images/blog/nochevieja/uva.jpg" alt="" draggable={false} className="w-full h-full object-cover" style={{ transform: `rotate(${(i % 5) * 8 - 16}deg) scale(1.15)` }} />
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {sonando ? (
              <button type="button" onClick={() => { callar(); setFase(acabado ? 'fin' : 'antes'); setToque(0); if (!acabado) setComidas([]); }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-black" style={{ background: '#fff', color: '#9F1239' }}><Square size={16} fill="currentColor" /> Parar</button>
            ) : (
              <button type="button" onClick={() => void empezar(0)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-black" style={{ background: '#FFD84D', color: '#161412' }}><Bell size={18} /> {fase === 'fin' ? 'Otra vez' : 'Que suenen las campanadas'}</button>
            )}
            {!acabado && (
              <button type="button" onClick={() => void empezar(FIESTA)} className="inline-flex items-center gap-2 px-3 py-3 font-bold underline underline-offset-4"><Music size={16} /> Saltar a la fiesta</button>
            )}
            {acabado && (
              <button type="button" onClick={alPedir} className="px-3 py-3 font-bold underline underline-offset-4">Pedir DJ para esa noche</button>
            )}
          </div>
          <p className="text-[11px] mt-7 leading-relaxed" style={{ color: '#FFE4E6' }}>
            Fotos: <a className="underline" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:El_reloj_-_panoramio_(1).jpg">Javier Casado Tirado</a> (CC BY-SA 3.0) y{' '}
            <a className="underline" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Uvas_de_la_suerte_2012.jpg">jacinta lluch valero</a> (CC BY-SA 2.0), recortadas. Campanas de la catedral de Estocolmo:{' '}
            <a className="underline" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:Storkyrkan_12_slag_2012.ogg">Holger Ellgaard</a> (CC BY-SA 3.0), editadas. Música: «Werq»,{' '}
            <a className="underline" target="_blank" rel="noopener" href="https://incompetech.com">Kevin MacLeod</a> (CC BY 4.0).
          </p>
        </div>
      </div>
    </section>
  );
}
