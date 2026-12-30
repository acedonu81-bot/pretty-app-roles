import { useState } from 'react';
import { BODA_TOTAL, EN_VIVO } from '@/data/preciosDjFuentes';
import { TARIFAS, euros, rangoHoras } from '@/data/tarifasDj';
import { useSonidos } from './useSonidos';

const GRUPOS = [
  { id: 'gym', nombre: 'Los del gimnasio', n: 4 },
  { id: 'primos', nombre: 'Primos que ni conoces', n: 9 },
  { id: 'trabajo', nombre: 'La oficina, con pareja', n: 14 },
  { id: 'padres', nombre: 'Amigos de tus padres', n: 12 },
  { id: 'ex', nombre: 'Tu ex, que «ya sois amigos»', n: 1 },
  { id: 'novios', nombre: 'Los novios de tus primas', n: 5 },
  { id: 'vecino', nombre: 'Los vecinos del quinto', n: 2 },
];
const FIJOS = BODA_TOTAL.invitados - GRUPOS.reduce((s, g) => s + g.n, 0);
/** Catering medio entre invitados medios: las dos cifras salen de la misma encuesta de Raisin. */
const POR_CABEZA = Math.round(BODA_TOTAL.cateringNum / BODA_TOTAL.invitados);

const loQuePagas = (ahorro: number) => {
  if (!ahorro) return 'Toca un nombre para tacharlo.';
  if (ahorro >= 2000) return `Te da para empezar a hablar con una banda: ${EN_VIVO.banda}.`;
  if (ahorro >= 1000) return `Has pagado un dúo para la ceremonia: ${EN_VIVO.duo}.`;
  if (ahorro >= TARIFAS.p75 * 6) return `Has pagado al DJ de la fiesta: ${rangoHoras(6)}, seis horas.`;
  return 'Aún no te da para la música. Sigue.';
};

/** La lista de invitados en papel: tachas a gente con un lápiz de verdad y baja la cuenta. */
export default function AQuienNoInvitas({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'lista_invitados');
  const [fuera, setFuera] = useState<string[]>([]);
  const quitados = GRUPOS.filter(g => fuera.includes(g.id)).reduce((s, g) => s + g.n, 0);
  const ahorro = quitados * POR_CABEZA;
  const tachar = (id: string) => {
    sonar('/sounds/guias/lapiz.mp3');
    setFuera(f => (f.includes(id) ? f.filter(x => x !== id) : [...f, id]));
  };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#F9A8D4', color: '#161412' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-14 grid lg:grid-cols-[1fr_32rem] gap-4 lg:gap-20 items-start">
        <div className="lg:sticky lg:top-8">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">¿A quién no invitas?</h2>
          <p className="hidden sm:block text-xl mt-3 max-w-lg">Hay {BODA_TOTAL.invitados} personas en la lista y nadie te ve. Tacha.</p>
          <div className="flex lg:block items-end justify-between gap-4 mt-3 lg:mt-10" aria-live="polite">
            <p className="text-5xl sm:text-7xl font-black tabular-nums whitespace-nowrap leading-none">{euros(BODA_TOTAL.mediaNum - ahorro)} €</p>
            <p className="text-base lg:text-2xl font-black lg:mt-3 text-right lg:text-left leading-tight">{BODA_TOTAL.invitados - quitados} invitados{ahorro > 0 && <span className="block">{euros(ahorro)} € menos</span>}</p>
          </div>
          <p className="text-base sm:text-xl leading-snug mt-3 lg:mt-6 max-w-lg min-h-[2.75rem] font-bold text-balance" aria-live="polite">{loQuePagas(ahorro)}</p>
        </div>
        <div>
          <ul className="px-5 sm:px-9 py-3 sm:py-7 text-xl sm:text-[1.7rem]" style={{ background: 'repeating-linear-gradient(#FFFEFA 0 3.1rem, #BFDBFE 3.1rem calc(3.1rem + 1px))', fontFamily: '"Bradley Hand","Segoe Print","Noteworthy",cursive', boxShadow: '0 18px 40px rgba(80,10,45,.28)', rotate: '-0.6deg' }}>
            {GRUPOS.map(g => {
              const si = fuera.includes(g.id);
              return (
                <li key={g.id}>
                  <button type="button" aria-pressed={si} aria-label={`${si ? 'Volver a invitar' : 'Tachar'}: ${g.nombre}, ${g.n}`} onClick={() => tachar(g.id)} className="relative w-full h-[calc(3.1rem+1px)] flex items-center justify-between gap-3 text-left leading-none">
                    <span className="motion-safe:transition-opacity duration-500" style={{ opacity: si ? 0.55 : 1 }}>{g.nombre}</span><span className="tabular-nums shrink-0">{g.n}</span>
                    <svg viewBox="0 0 400 20" preserveAspectRatio="none" className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-5 pointer-events-none" aria-hidden>
                      <path d="M2 12 C 70 4, 130 16, 205 9 S 340 5, 398 11" pathLength={1} fill="none" stroke="#BE123C" strokeWidth={4} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="motion-safe:transition-[stroke-dashoffset] duration-500" style={{ strokeDasharray: 1, strokeDashoffset: si ? 0 : 1, opacity: si ? 1 : 0 }} />
                    </svg>
                  </button>
                </li>);
            })}
            <li className="h-[calc(3.1rem+1px)] flex items-center justify-between gap-3 leading-none"><span>Los que quieres de verdad</span><span className="tabular-nums">{FIJOS}</span></li>
          </ul>
          <p className="text-xs leading-relaxed mt-6">Salimos de la boda media de la <a className="underline" href={BODA_TOTAL.url} target="_blank" rel="noopener noreferrer">encuesta de Raisin</a> y solo restamos el catering, {POR_CABEZA} € por persona. Los nombres de la lista son inventados. Lápiz grabado por <a className="underline" href="https://freesound.org/s/802603/" target="_blank" rel="noopener noreferrer">JelloApocalypse</a> (CC0).</p>
        </div>
      </div>
    </section>
  );
}
