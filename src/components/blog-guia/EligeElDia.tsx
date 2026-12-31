import { useState } from 'react';
import { useSonidos } from './useSonidos';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CUOTA = 80;

/** Eliges el mes de tu primer trabajo y el del alta. Cada mes entre los dos es una cuota pagada sin haber cobrado. */
export default function EligeElDia({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'elige_el_dia');
  const [bolo, setBolo] = useState(5);
  const [alta, setAlta] = useState<number | null>(null);
  const sellar = (m: number) => { setAlta(m); void sonar('/sounds/guias/sello.mp3'); };
  const vacios = alta === null ? 0 : Math.max(0, bolo - alta);
  const tarde = alta !== null && alta > bolo;
  const frase = alta === null ? `Te han llamado para pinchar en ${LARGOS[bolo]}. ¿Cuándo te das de alta?`
    : tarde ? `Has pinchado en ${LARGOS[bolo]} y el alta es de ${LARGOS[alta]}. Esa factura no la podías hacer. Y pedirla hacia atrás te deja sin tarifa plana.`
    : vacios === 0 ? 'Justo a tiempo. Los doce meses baratos empiezan cuando empiezas a cobrar.'
    : `${vacios * CUOTA} € pagados antes de cobrar nada. Y ${vacios === 1 ? 'un mes barato gastado' : `${vacios} meses baratos gastados`} de los doce que tienes.`;
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#FFF7E0', color: '#161412' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
        <div className="lg:grid grid-cols-2 gap-12 items-end">
          <div>
            <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Pon el sello en su mes</h2>
            <p className="text-lg sm:text-xl leading-snug mt-3">La tarifa plana son 12 meses a {CUOTA} €. Empiezan a contar el día que te das de alta, trabajes o no.</p>
          </div>
          <label className="block mt-4 lg:mt-0 text-base font-bold">Tu primer trabajo es en {LARGOS[bolo]}
            <input type="range" min={0} max={11} value={bolo} onChange={e => setBolo(Number(e.target.value))} aria-valuetext={LARGOS[bolo]} className="block w-full h-10 accent-[#B91C1C]" /></label>
        </div>
        <ol className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 mt-6" style={{ borderTop: '3px solid #161412', borderLeft: '3px solid #161412' }}>{MESES.map((m, n) => {
          const pagaSinCobrar = alta !== null && n >= alta && n < bolo, cobra = alta !== null && !tarde && n >= bolo;
          return (
            <li key={m} style={{ borderRight: '3px solid #161412', borderBottom: '3px solid #161412' }}>
              <button type="button" onClick={() => sellar(n)} aria-label={`Darme de alta en ${LARGOS[n]}`} aria-pressed={alta === n} className="relative block w-full h-[5.5rem] sm:h-36 text-left p-2 overflow-hidden motion-safe:transition-colors" style={{ background: pagaSinCobrar ? '#FCA5A5' : cobra ? '#BBF7D0' : '#fff' }}>
                <span className="block text-base sm:text-lg font-black">{m}</span>
                {n === bolo && <span className="absolute left-0 bottom-0 right-0 px-1 py-1 text-xs sm:text-sm font-black text-center" style={{ background: '#1E3A8A', color: '#fff' }}>1.er bolo</span>}
                {pagaSinCobrar && <span className="block text-lg sm:text-2xl font-black" style={{ color: '#991B1B' }}>−{CUOTA} €</span>}
                {alta === n && <span aria-hidden className="sello-alta absolute right-0.5 bottom-0.5 w-9 h-9 sm:w-[4.5rem] sm:h-[4.5rem] rounded-full flex items-center justify-center text-[10px] sm:text-lg font-black" style={{ border: '3px double #B91C1C', color: '#B91C1C', background: 'rgba(255,255,255,.75)', transform: 'rotate(-16deg)' }}>ALTA</span>}
              </button>
            </li>);
        })}</ol>
        <style>{'@keyframes sello-cae{from{transform:rotate(-16deg) scale(2.4);opacity:0}to{transform:rotate(-16deg) scale(1);opacity:1}}@media (prefers-reduced-motion:no-preference){.sello-alta{animation:sello-cae .18s ease-in}}'}</style>
        <p className="text-xl sm:text-3xl font-black leading-snug mt-5 min-h-[7rem] sm:min-h-[5.5rem] max-w-4xl" style={{ color: vacios || tarde ? '#991B1B' : '#161412' }} aria-live="polite">{frase}</p>
        <p className="text-xs leading-relaxed">Contamos solo los 80 € al mes de la tarifa plana, sin el pequeño recargo del MEI. Sello grabado por <a className="underline" href="https://freesound.org/s/362624/" target="_blank" rel="noopener noreferrer">kermite607</a> (CC0).</p>
      </div>
    </section>
  );
}
