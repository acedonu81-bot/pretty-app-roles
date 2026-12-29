import { useState } from 'react';
import { logEvent } from '@/lib/track';
import { TARIFAS_MADRID as M } from '@/data/tarifasDj';

export const RUTA = '/blog/dj-nochevieja-fiesta-privada-madrid';
export const medirNochevieja = (que: string) => void logEvent('cta_click', RUTA, `blog_nochevieja ${que}`);

// Entradas de discoteca en Nochevieja en Madrid: The Objective, 27 dic 2024
// («desde 40 €», «alrededor de los 50 euros con dos consumiciones»).
export const ENTRADA = { min: 40, max: 50 };
export const FUENTE_ENTRADAS = 'https://theobjective.com/espana/madrid/2024-12-27/mejores-discotecas-celebrar-nochevieja-madrid/';
const HORAS = 4;

/** Cuánto toca por cabeza: repartir un DJ entre todos o pagar entrada cada uno. */
export function PorCabeza() {
  const [gente, setGente] = useState(20);
  const dj = [Math.round((HORAS * M.p25) / gente), Math.round((HORAS * M.p75) / gente)];
  const ancho = (n: number) => `${Math.min(100, (n / ENTRADA.max) * 100)}%`;
  const filas = [
    { que: `DJ ${HORAS} horas, a repartir`, min: dj[0], max: dj[1], color: '#FFD84D' },
    { que: 'Entrada de discoteca', min: ENTRADA.min, max: ENTRADA.max, color: '#fff' },
  ];
  return (
    <section id="por-cabeza" className="px-4 sm:px-6 lg:px-8 py-12 scroll-mt-4" style={{ background: '#3F6212', color: '#fff' }}>
      <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
        <div>
          <h2 className="text-3xl sm:text-4xl font-black mb-3">¿Cuántos vais a ser?</h2>
          <p className="text-lg mb-6">Mueve la barra y mira a cuánto toca cada uno.</p>
          <label htmlFor="gente" className="block text-6xl font-black mb-3" style={{ color: '#FFD84D' }}>{gente} <span className="text-2xl">personas</span></label>
          <input id="gente" type="range" min={8} max={60} value={gente} onChange={e => setGente(Number(e.target.value))}
            onPointerUp={() => medirNochevieja(`por cabeza ${gente}`)} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
        </div>
        <div aria-live="polite">
          {filas.map(f => (
            <div key={f.que} className="mb-6">
              <p className="flex items-baseline justify-between gap-3 mb-2">
                <span className="font-bold">{f.que}</span>
                <span className="text-2xl sm:text-3xl font-black whitespace-nowrap">{f.min}-{f.max} €</span>
              </p>
              <span className="block h-5 transition-[width] duration-300 motion-reduce:transition-none" style={{ width: ancho(f.max), background: f.color }} />
            </div>
          ))}
          <p className="text-xs leading-relaxed">
            Por persona. El DJ, a la tarifa normal de Madrid en XPEAK: en Nochevieja puede subir, y faltan el sitio y la bebida. Entradas con una o dos copas, según{' '}
            <a href={FUENTE_ENTRADAS} target="_blank" rel="noopener" className="underline">The Objective</a> (diciembre de 2024).
          </p>
        </div>
      </div>
    </section>
  );
}
