import { useEffect, useRef, useState } from 'react';
import { useMezcla } from './useMezcla';

const FRASES = [
  { que: '«Y ahora, unas palabras de Carlos.»', pasa: 'Correcto y ya está. Carlos se levanta, nadie sabe quién es y tarda medio minuto en encontrar el micro.' },
  { que: '«Hay una persona aquí que sabía que esto iba a pasar antes que ellos. Carlos, ven.»', pasa: 'Todo el mundo busca a Carlos con la mirada. Le has dado el silencio y las ganas. Eso es lo que se paga.' },
];

/** Un salón real hablando y una copa real. Tocas, el ruido baja, y tienes que elegir cuándo hablar. */
export default function PideSilencio({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar } = useMezcla(articulo, 'pide_silencio');
  const [fase, setFase] = useState<'antes' | 'ruido' | 'pronto' | 'silencio'>('antes');
  const [ruido, setRuido] = useState(100);
  const [toques, setToques] = useState(0);
  const [frase, setFrase] = useState<number | null>(null);
  const copas = useRef<HTMLAudioElement[]>([]);
  const ultimo = useRef(0);
  const sube = useRef<number>();

  // La gente vuelve a hablar si dejas de tocar y no dices nada.
  useEffect(() => {
    if (fase !== 'ruido') return;
    sube.current = window.setInterval(() => { if (Date.now() - ultimo.current > 2600) setRuido(r => Math.min(100, r + 5)); }, 500);
    return () => window.clearInterval(sube.current);
  }, [fase]);
  useEffect(() => { if (fase === 'ruido' || fase === 'pronto') volumen('sala', (ruido / 100) ** 1.4 * 1.6 + 0.02); }, [ruido, fase, volumen]);

  const empezar = () => { setFase('ruido'); setRuido(100); setToques(0); setFrase(null); ultimo.current = Date.now(); void poner([{ id: 'sala', src: '/sounds/guias/boda-charla.mp3', volumen: 1.6 }]); };
  const tocar = () => {
    if (fase === 'antes' || fase === 'silencio') { empezar(); return; }
    const a = (copas.current[toques % 3] ??= new Audio('/sounds/guias/copa.mp3'));
    a.currentTime = 0; void a.play().catch(() => { /* sin sonido se ve igual */ });
    const deprisa = Date.now() - ultimo.current < 260;
    ultimo.current = Date.now();
    setToques(t => t + 1); setFase('ruido'); setRuido(r => Math.max(6, r - (deprisa ? 6 : 19)));
  };
  const hablar = () => {
    if (ruido > 32) { setFase('pronto'); return; }
    setFase('silencio'); callar();
  };
  const estado = fase === 'pronto' ? 'Te han oído dos mesas. Toca un poco más.' : ruido > 70 ? 'Nadie te mira todavía.' : ruido > 32 ? 'Se van girando. Aún no.' : toques > 9 ? 'Ya te oyen. Y ya se están riendo de la copa.' : 'Ahora. No esperes.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#7F1D1D', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <button type="button" onClick={tocar} aria-label={fase === 'antes' ? 'Coger la copa' : 'Tocar la copa'} className="relative block w-full h-60 sm:h-96 lg:h-auto overflow-hidden touch-manipulation">
          <img src="/images/blog/guias/ceremonias-copa.jpg" alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '44% 55%' }} />
          {toques > 0 && fase !== 'silencio' && [0, 1].map(k => <span key={`${toques}${k}`} aria-hidden className="absolute left-1/2 top-1/2 w-40 h-40 -ml-20 -mt-20 rounded-full motion-safe:animate-ping motion-reduce:hidden" style={{ border: '4px solid #FFD84D', animationIterationCount: 1, animationFillMode: 'forwards', animationDelay: `${k * 130}ms` }} />)}
          <span className="absolute left-0 bottom-0 px-4 py-2 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{fase === 'antes' || fase === 'silencio' ? 'Coge la copa' : 'Toca la copa'}</span>
        </button>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Haz que se callen</h2>
          {fase === 'antes' && <p className="text-lg sm:text-2xl leading-snug mt-3">Ciento veinte personas cenando y el padrino quiere hablar. Solo tienes una copa. Con sonido es mejor.</p>}
          {(fase === 'ruido' || fase === 'pronto') && <>
            <p className="text-xl sm:text-3xl font-black leading-snug mt-3 min-h-[3.5rem]" style={{ color: '#FFD84D' }} aria-live="polite">{estado}</p>
            <div className="mt-3 h-5" style={{ background: 'rgba(255,255,255,.22)' }} role="meter" aria-label="Ruido en la sala" aria-valuenow={Math.round(ruido)} aria-valuemin={0} aria-valuemax={100}><div className="h-full motion-safe:transition-[width] duration-300" style={{ width: `${ruido}%`, background: ruido > 32 ? '#fff' : '#FFD84D' }} /></div>
            <p className="text-base mt-1">Ruido en el salón</p>
            <div><button type="button" onClick={hablar} className="mt-4 px-8 py-4 text-xl font-black" style={{ background: '#fff', color: '#161412' }}>Hablar</button></div>
          </>}
          {fase === 'silencio' && <div aria-live="polite">
            <p className="text-xl sm:text-3xl font-black leading-snug mt-3" style={{ color: '#FFD84D' }}>Silencio, con {toques} {toques === 1 ? 'toque' : 'toques'}. ¿Y ahora qué dices?</p>
            {frase === null ? <div className="mt-4 space-y-3">{FRASES.map((f, i) => <button key={f.que} type="button" onClick={() => setFrase(i)} className="block w-full text-left px-5 py-3.5 text-lg sm:text-xl font-bold leading-snug" style={{ background: '#fff', color: '#161412' }}>{f.que}</button>)}</div>
              : <><p className="text-lg sm:text-xl font-bold mt-4">{FRASES[frase].que}</p><p className="text-lg sm:text-xl leading-snug mt-2">{FRASES[frase].pasa}</p>
                <button type="button" onClick={() => setFrase(frase ? 0 : 1)} className="mt-4 px-6 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Probar la otra</button></>}
          </div>}
          <p className="text-xs leading-relaxed mt-6">Foto: <a className="underline" href="https://burst.shopify.com/photos/close-up-glass-of-rose-wine" target="_blank" rel="noopener noreferrer">Burst</a>. Copa grabada por <a className="underline" href="https://freesound.org/s/549900/" target="_blank" rel="noopener noreferrer">Tairblenn</a> y gente hablando en una fiesta real, las dos de Freesound (CC0).</p>
        </div>
      </div>
    </section>
  );
}
