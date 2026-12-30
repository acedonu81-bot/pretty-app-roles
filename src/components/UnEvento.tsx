// «Con un solo evento pagas todo el año» (30 dic 2026). Los 52 sábados del año: uno paga XPEAK y
// los otros 51 no. La barra deja poner lo que cobra cada uno. Ver src/lib/unEvento.ts.
import { useEffect, useRef, useState } from 'react';
import { NOCHE, teSobran } from '@/lib/unEvento';
import { PRECIOS_ANUALES } from '@/lib/subscriptions';

export const EVENTO_MINIMO = 160;
const EVENTO_MAXIMO = 1000;
const TINTA = '#17120A';
const EL_QUE_PAGA = 21; // cualquiera; en medio se ve mejor
const euros = (n: number) => n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';

// Barra gorda y mando grande: la del navegador casi no se veía sobre el amarillo.
const BARRA = `
.un-evento-barra{-webkit-appearance:none;appearance:none;background:transparent}
.un-evento-barra::-webkit-slider-runnable-track{height:12px;border-radius:99px;background:#FFFDF7;border:2px solid ${TINTA}}
.un-evento-barra::-moz-range-track{height:8px;border-radius:99px;background:#FFFDF7;border:2px solid ${TINTA}}
.un-evento-barra::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:32px;margin-top:-12px;border-radius:50%;background:#E0391B;border:3px solid ${TINTA}}
.un-evento-barra::-moz-range-thumb{width:26px;height:26px;border-radius:50%;background:#E0391B;border:3px solid ${TINTA}}
.un-evento-barra:focus-visible{outline:3px solid ${TINTA};outline-offset:2px;border-radius:12px}`;

const UnEvento = ({ className = '' }: { className?: string }) => {
  const [cobras, setCobras] = useState(NOCHE.total);
  const [visto, setVisto] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') { setVisto(true); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); o.disconnect(); } }, { threshold: 0.3 });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);

  return (
    <section ref={ref} aria-label="Con un solo evento pagas todo el año" className={`text-left rounded-3xl p-5 sm:p-8 ${className}`}
      style={{ background: '#FFD84D', color: TINTA, border: `3px solid ${TINTA}`, boxShadow: `8px 8px 0 ${TINTA}` }}>
      <style>{BARRA}</style>
      <h3 className="text-[1.75rem] sm:text-4xl font-black leading-[1.05]" style={{ color: TINTA, textWrap: 'balance' }}>Con un solo evento pagas todo el año. <span className="block">Y te sobra.</span></h3>
      <div className="mt-5 grid md:grid-cols-2 gap-6 md:gap-10">
        <div>
          <div aria-hidden className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
            {Array.from({ length: 52 }, (_, i) => (
              <span key={i} className="aspect-square rounded-full motion-safe:transition-transform motion-safe:duration-300"
                style={i === EL_QUE_PAGA
                  ? { background: '#E0391B', boxShadow: `0 0 0 2px ${TINTA}`, transform: visto ? 'scale(1.25)' : 'scale(0)', transitionDelay: '700ms' }
                  : { background: '#FFFDF7', transform: visto ? 'none' : 'scale(0)', transitionDelay: `${i * 12}ms` }} />
            ))}
          </div>
          <p className="mt-4 text-base sm:text-lg font-bold leading-snug">
            Si eres DJ o disco móvil, estos son tus 52 sábados del año. El rojo paga XPEAK. Lo que ganes los otros 51 es para ti.
          </p>
        </div>
        <div>
          <label htmlFor="cobras" className="flex items-baseline justify-between gap-3">
            <span className="text-base font-bold">¿Cuánto cobras tú por un evento?</span>
            <output htmlFor="cobras" className="text-2xl font-black tabular-nums whitespace-nowrap">{euros(cobras)}</output>
          </label>
          <input id="cobras" type="range" min={EVENTO_MINIMO} max={EVENTO_MAXIMO} step={10} value={cobras} onChange={e => setCobras(Number(e.target.value))}
            aria-valuetext={euros(cobras)} className="un-evento-barra mt-1 block w-full h-11 cursor-pointer" />
          <p aria-live="polite" className="mt-2">
            <span className="block text-base font-bold">Pagas un año de Profesional y te sobran</span>
            <span className="block text-5xl sm:text-6xl font-black leading-none tabular-nums whitespace-nowrap tracking-tight mt-1" style={{ fontFamily: "'Inter', sans-serif" }}>{euros(teSobran(cobras, 'starter'))}</span>
            <span className="block mt-3 text-sm font-semibold">Con Premium, el plan completo, te sobran {euros(teSobran(cobras, 'business'))}.</span>
          </p>
        </div>
      </div>
      <p className="mt-5 text-xs leading-relaxed" style={{ color: '#3d3210' }}>
        De partida, {NOCHE.horas} horas a {NOCHE.hora} € la hora: más de la mitad de los DJs que ponen su tarifa en XPEAK piden eso o más. Cuentas con el pago anual, IVA incluido: Profesional {euros(PRECIOS_ANUALES.starter)} y Premium {euros(PRECIOS_ANUALES.business)}.
      </p>
    </section>
  );
};

export default UnEvento;
