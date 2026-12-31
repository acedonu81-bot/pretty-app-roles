import { useEffect, useRef, useState } from 'react';
import { useSonidos } from './useSonidos';

const HUECOS = 6, PLATOS = 18, CADA = 1100, VIAJE = 3000, FRIO = 5200;
type Plato = { n: number; desde: number } | null;
interface Turno { t0: number; salidos: number; sala: number; frios: number; pase: Plato[]; vuelve: number[] }
const nuevo = (manos: number): Turno => ({ t0: performance.now(), salidos: 0, sala: 0, frios: 0, pase: Array(HUECOS).fill(null), vuelve: Array(manos).fill(0) });

/** El pase de una cocina: suena la campana, salen platos y solo tienes dos pares de manos. */
export default function ElPase({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'el_pase');
  const [manos, setManos] = useState(2);
  const [fase, setFase] = useState<'antes' | 'servicio' | 'fin'>('antes');
  const [primera, setPrimera] = useState<number | null>(null);
  const [ahora, setAhora] = useState(0);
  const turno = useRef<Turno>(nuevo(2));
  const campana = useRef<HTMLAudioElement>();

  useEffect(() => {
    if (fase !== 'servicio') return;
    const id = window.setInterval(() => {
      const t = turno.current, h = performance.now();
      t.pase = t.pase.map(p => { if (p && h - p.desde > FRIO) { t.frios++; return null; } return p; });
      const toca = Math.min(PLATOS, Math.floor((h - t.t0) / CADA) + 1);
      while (t.salidos < toca) {
        const libre = t.pase.indexOf(null);
        t.salidos++;
        if (libre < 0) { t.frios++; continue; }
        t.pase[libre] = { n: t.salidos, desde: h };
        if (campana.current) { campana.current.currentTime = 0; void campana.current.play().catch(() => { /* sin sonido se ve igual */ }); }
      }
      if (t.salidos === PLATOS && t.pase.every(p => !p)) { setFase('fin'); callar(); setPrimera(v => v ?? t.sala); }
      setAhora(h);
    }, 100);
    return () => window.clearInterval(id);
  }, [fase, callar]);

  const empezar = (m: number) => {
    campana.current ??= new Audio('/sounds/guias/pase-campana.mp3');
    turno.current = nuevo(m);
    setManos(m); setAhora(performance.now()); setFase('servicio');
    sonar('/sounds/guias/pase-cocina.mp3', { bucle: true, volumen: 0.35 });
  };
  const llevar = (i: number) => {
    const t = turno.current, h = performance.now(), quien = t.vuelve.findIndex(v => v <= h);
    if (quien < 0 || !t.pase[i]) return;
    t.pase[i] = null; t.sala++; t.vuelve[quien] = h + VIAJE; setAhora(h);
  };
  const t = turno.current;
  const libres = t.vuelve.filter(v => v <= ahora).length;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#C2410C', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-14 grid lg:grid-cols-[1fr_1.35fr] gap-4 lg:gap-14 items-center">
        <div>
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Suena la campana</h2>
          {fase === 'antes' && <>
            <p className="text-lg sm:text-2xl leading-snug mt-3">Sábado, 21:40. Salen {PLATOS} platos y en sala sois dos. Toca cada plato para llevarlo a la mesa antes de que se enfríe.</p>
            <button type="button" onClick={() => empezar(2)} className="mt-5 px-8 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Abrir la cocina</button>
          </>}
          {fase === 'servicio' && <>
            <div className="flex gap-2 mt-3" aria-hidden>{t.vuelve.map((v, i) => <span key={i} className="flex-1 max-w-[10rem] px-3 py-2 text-base sm:text-lg font-black leading-tight" style={{ background: v <= ahora ? '#FFD84D' : 'rgba(0,0,0,.28)', color: v <= ahora ? '#161412' : '#fff' }}>{i === 2 ? 'El extra' : i ? 'Marta' : 'Tú'}<span className="block text-sm font-bold">{v <= ahora ? 'Libre' : 'En la mesa'}</span></span>)}</div>
            <p className="text-lg sm:text-2xl font-bold mt-3 tabular-nums">{t.sala} a tiempo, {t.frios} fríos{libres ? '' : '. No hay nadie.'}</p>
          </>}
          {fase === 'fin' && <div aria-live="polite">
            <p className="text-2xl sm:text-4xl font-black leading-tight mt-3" style={{ color: '#FFD84D' }}>{t.frios ? `${t.frios} de ${PLATOS} se han quedado fríos.` : `Los ${PLATOS}, a tiempo.`}</p>
            <p className="text-lg sm:text-2xl leading-snug mt-3">{manos === 2 ? (t.frios ? 'Y no has ido lento: con dos personas no daba tiempo. Repite la misma hora con una más.' : 'Con dos y sin fallar. Ahora imagina cinco horas así. Repite con una más y compara.') : `Misma cocina, mismos platos, una persona más. Antes llegaron ${primera ?? 0} y ahora ${t.sala}.`}</p>
            <button type="button" onClick={() => empezar(manos === 2 ? 3 : 2)} className="mt-5 px-8 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{manos === 2 ? 'Llamar a un extra' : 'Volver a ser dos'}</button>
          </div>}
          <p className="hidden lg:block text-xs leading-relaxed mt-8"><Creditos /></p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6 p-3 sm:p-8" style={{ background: '#D6D3D1' }}>
          {(fase === 'servicio' ? t.pase : Array.from({ length: HUECOS }, (_, i): Plato => (fase === 'antes' ? (i < 4 ? { n: i + 1, desde: ahora } : null) : i < t.frios ? { n: i + 1, desde: ahora - FRIO } : null))).map((p, i) => {
            const f = p ? Math.min(1, Math.max(0, (ahora - p.desde) / FRIO)) : 0;
            return (
              <button key={i} type="button" disabled={!p || fase !== 'servicio'} onClick={() => llevar(i)} aria-label={p ? `Llevar el plato ${p.n}` : 'Hueco vacío'} className="relative aspect-[1.55] rounded-[50%] overflow-hidden touch-manipulation" style={{ background: 'rgba(0,0,0,.08)' }}>
                {p && <img src="/images/blog/guias/pase-plato.jpg" alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" style={{ filter: `grayscale(${f}) brightness(${1 - f * 0.35})` }} />}
                {p && fase === 'servicio' && <span aria-hidden className="absolute left-1/4 right-1/4 bottom-[9%] h-1.5" style={{ background: 'rgba(0,0,0,.25)' }}><span className="block h-full" style={{ width: `${(1 - f) * 100}%`, background: f > 0.6 ? '#1D4ED8' : '#DC2626' }} /></span>}
              </button>);
          })}
        </div>
        <p className="lg:hidden text-xs leading-relaxed"><Creditos /></p>
      </div>
    </section>
  );
}
const Creditos = () => <>Foto: <a className="underline" href="https://burst.shopify.com/photos/plates-being-prepared-for-service-in-a-restaurant-kitchen" target="_blank" rel="noopener noreferrer">Burst</a>. Campana grabada por <a className="underline" href="https://freesound.org/s/879808/" target="_blank" rel="noopener noreferrer">Qvantor</a> y cocina de restaurante por <a className="underline" href="https://freesound.org/s/870512/" target="_blank" rel="noopener noreferrer">CHallSmith</a>, en Freesound (CC0).</>;
