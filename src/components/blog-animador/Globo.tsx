import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Wind } from 'lucide-react';
import { logEvent } from '@/lib/track';

/**
 * Globo del artículo de animadores (29 dic 2026): cada toque es un soplido y el
 * globo crece; hay que atarlo antes de que explote. Foto y sonidos reales.
 * - Globo: Engin Akyurt, Pexels.
 * - Soplidos y explosión: Hope Sounds, Freesound, CC0 (la misma grabación).
 * - Risas: FunWithSound, Freesound, CC0.
 */
const SOPLOS = ['soplo1', 'soplo2', 'soplo3'];
const SONIDOS = [...SOPLOS, 'explota', 'risas'];
const MIN_ATAR = 3;
const escala = (soplos: number) => Math.min(1, 0.2 + soplos * 0.085);
// Aguanta entre 6 y 10 soplidos; nunca se sabe cuántos.
const nuevoLimite = () => 6 + Math.floor(Math.random() * 5);

export default function Globo({ articulo }: { articulo: string }) {
  const [soplos, setSoplos] = useState(0);
  const [fase, setFase] = useState<'inflando' | 'atado' | 'roto'>('inflando');
  const limite = useRef(nuevoLimite());
  const sonidos = useRef<Record<string, HTMLAudioElement>>({});
  const medido = useRef(false);

  useEffect(() => {
    const s = sonidos.current;
    SONIDOS.forEach(n => { const a = new Audio(`/sounds/animador/${n}.mp3`); a.preload = 'auto'; s[n] = a; });
    return () => Object.values(s).forEach(a => a.pause());
  }, []);

  const sonar = useCallback((nombre: string) => {
    // En iPhone, sin esto el interruptor de silencio apaga el sonido.
    const sesion = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (sesion) sesion.type = 'playback';
    Object.values(sonidos.current).forEach(a => a.pause());
    const a = sonidos.current[nombre];
    if (!a) return;
    a.currentTime = 0;
    void a.play().catch(() => { /* sin sonido se juega igual */ });
  }, []);

  const soplar = () => {
    if (fase !== 'inflando') return;
    if (!medido.current) { medido.current = true; void logEvent('cta_click', articulo, 'blog_animador globo'); }
    const n = soplos + 1;
    setSoplos(n);
    if (n > limite.current) { setFase('roto'); sonar('explota'); } else sonar(SOPLOS[n % SOPLOS.length]);
  };
  const atar = () => { setFase('atado'); sonar('risas'); };
  const otra = () => { limite.current = nuevoLimite(); setSoplos(0); setFase('inflando'); };

  const quedaban = limite.current - soplos;
  const mensaje = fase === 'roto' ? '¡Pum! Alguno llora y veinte se ríen. Ten otro globo ya en la mano.'
    : fase === 'atado' ? (quedaban === 0 ? '¡Clavado! Un soplido más y explota.' : `Bien atado. Aguantaba ${quedaban} ${quedaban === 1 ? 'soplido' : 'soplidos'} más.`)
    : soplos === 0 ? 'Toca el globo para soplar.'
    : soplos < MIN_ATAR ? 'Muy pequeño todavía. Sopla más.'
    : soplos < 6 ? 'Ya se puede atar. ¿Te plantas?'
    : 'Te están mirando todos. ¿Uno más?';

  return (
    <section id="globo" className="grid lg:grid-cols-2 scroll-mt-4 overflow-hidden" style={{ background: '#1D4ED8', color: '#fff' }}>
      <div className="px-5 sm:px-10 lg:px-14 pt-10 pb-6 lg:pb-0 lg:col-start-2 lg:self-end">
        <h2 className="text-3xl sm:text-4xl font-black mb-3">Ínflalo, pero que no explote</h2>
        <p className="text-lg">Veinte niños delante y todos quieren el globo más grande. Sopla y átalo a tiempo.</p>
      </div>
      <button type="button" onClick={soplar} disabled={fase !== 'inflando'} aria-label="Soplar el globo"
        className="relative block w-full h-[18rem] sm:h-[28rem] lg:h-[36rem] lg:col-start-1 lg:row-start-1 lg:row-span-2 select-none" style={{ touchAction: 'manipulation', background: '#2563EB' }}>
        {fase === 'roto'
          ? <span className="absolute inset-0 flex items-center justify-center text-7xl sm:text-9xl font-black" style={{ color: '#FFD84D', transform: 'rotate(-8deg)' }}>¡PUM!</span>
          : <img src="/images/blog/animador/globo.webp" alt="Globo rojo" draggable={false}
              className="absolute inset-x-0 mx-auto bottom-6 h-[90%] w-auto max-w-none transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transformOrigin: '50% 100%', transform: `scale(${escala(soplos)})` }} />}
      </button>
      <div className="px-5 sm:px-10 lg:px-14 pt-6 pb-10 lg:col-start-2 lg:self-start">
        <p className="text-2xl sm:text-3xl font-black mb-4 min-h-[6rem] sm:min-h-[5rem]" style={{ color: '#FFD84D' }} aria-live="polite">{mensaje}</p>
        <div className="flex flex-wrap gap-3">
          {fase === 'inflando' ? <>
            <button type="button" onClick={soplar} className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-black" style={{ background: '#FFD84D', color: '#161412' }}><Wind size={18} /> Soplar</button>
            <button type="button" onClick={atar} disabled={soplos < MIN_ATAR} className="px-6 py-3 rounded-full font-black disabled:opacity-50" style={{ background: '#fff', color: '#1D4ED8' }}>Atarlo</button>
          </> : <button type="button" onClick={otra} className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-black" style={{ background: '#FFD84D', color: '#161412' }}><RotateCcw size={18} /> Otro globo</button>}
        </div>
        <p className="text-[11px] mt-6" style={{ color: '#DBEAFE' }}>
          Con sonido. Foto: <a className="underline" target="_blank" rel="noopener" href="https://www.pexels.com/photo/red-balloon-with-white-background-4046701/">Engin Akyurt</a> (Pexels). Globo grabado: <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/501062/">Hope Sounds</a> (CC0). Risas: <a className="underline" target="_blank" rel="noopener" href="https://freesound.org/s/416703/">FunWithSound</a> (CC0).
        </p>
      </div>
    </section>
  );
}
