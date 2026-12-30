import { useState } from 'react';
import { logEvent } from '@/lib/track';

/** Alto real en milímetros. A 40 cm de los ojos, una cosa que está a D metros ocupa alto × 0,4 / D en la pantalla. */
const COSAS = [
  { id: 'carta', nombre: 'Una carta normal', mm: 89 },
  { id: 'gigante', nombre: 'Una carta gigante', mm: 300 },
  { id: 'pantalla', nombre: 'Cámara y pantalla de 2 metros', mm: 2000 },
];
const PX_MM = 96 / 25.4;
const MESAS = [{ m: 1, n: 'A tu lado' }, { m: 4, n: 'Primera mesa' }, { m: 10, n: 'Mitad del salón' }, { m: 20, n: 'La mesa del fondo' }];

export default function TeVenDesdeAtras({ articulo }: { articulo: string }) {
  const [m, setM] = useState(1);
  const [c, setC] = useState(0);
  const cosa = COSAS[c];
  const mm = (cosa.mm * 0.4) / m;
  const alto = Math.min(mm * PX_MM, 330);
  const cerca = [...MESAS].reverse().find(x => m >= x.m)!;
  const dice = mm >= 22 ? 'Se ve qué carta es sin pensar. Aquí la magia funciona.' : mm >= 9 ? 'Se distingue si se fijan. La mitad preguntará a quien tiene al lado.' : mm >= 4 ? 'Saben que es una carta. Cuál, ni idea.' : 'Ven a alguien con algo blanco en la mano. Aplauden porque aplaude el resto.';
  const mover = (v: number) => { if (m === 1 && c === 0) void logEvent('cta_click', articulo, 'blog_te_ven_desde_atras usa'); setM(v); };
  return (
    <section aria-labelledby="pieza" style={{ background: '#0F5C4D', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Siéntate en la última mesa</h2>
        <p className="text-lg mt-3 mb-6">Aleja la silla y mira la carta. Se ve del tamaño que tendría de verdad desde ahí.</p>
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-7 lg:gap-16 items-center">
        <div className="order-2 lg:order-1">
          <label className="block text-lg font-black">{cerca.n} <span className="float-right text-3xl tabular-nums">{m} m</span>
            <input type="range" min={1} max={25} step={1} value={m} onChange={e => mover(Number(e.target.value))} aria-label="Distancia hasta el mago, en metros" className="block w-full h-12 cursor-grab" style={{ accentColor: '#FFD84D' }} /></label>
          <p className="text-xl sm:text-2xl font-black leading-snug min-h-[5.5rem] mt-2" aria-live="polite" style={{ color: '#FFD84D' }}>{dice}</p>
          <div className="mt-2" role="group" aria-label="Qué enseña el mago">{COSAS.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={c === i} onClick={() => setC(i)} className="block w-full py-3.5 px-4 text-left text-lg sm:text-xl font-black" style={{ borderTop: '1px solid rgba(255,255,255,.4)', background: c === i ? '#fff' : 'transparent', color: c === i ? '#0F5C4D' : '#fff' }}>{x.nombre}</button>))}</div>
        </div>
        <div className="order-1 lg:order-2">
          <div className="grid place-items-center h-[21rem] sm:h-[26rem] overflow-hidden" style={{ background: 'radial-gradient(circle at 50% 45%, #1E8A73, #0A4438 70%)' }}>
            <img src="/images/blog/guias/carta-7.webp" alt={`${cosa.nombre}, el siete de corazones, vista a ${m} metros`} style={{ height: alto, width: 'auto', transition: 'height .2s' }} />
          </div>
          <p className="text-sm mt-3">{alto >= 330 ? 'Desde ahí no cabría en la pantalla: la dejamos en lo máximo que entra. ' : ''}Cálculo para una pantalla a 40 centímetros de los ojos. Carta de <a className="underline" href="https://commons.wikimedia.org/wiki/File:English_pattern_7_of_hearts.svg" target="_blank" rel="noopener noreferrer">Dmitry Fomin</a> (CC0).</p>
        </div>
        </div>
      </div>
    </section>
  );
}
