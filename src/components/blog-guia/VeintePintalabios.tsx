import { useState } from 'react';
import { MAQUILLAJE, NOVIA_MADRID } from '@/data/preciosOficios';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

/** Lo que suma la prueba en el salón que la cobra más barata. */
const PRUEBA = Number(MAQUILLAJE.prueba.split('-')[0]);
const TONOS = ['#FDA4AF', '#FB7185', '#F43F5E', '#E11D48', '#BE123C'];
const MAX = Math.max(...NOVIA_MADRID);
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Veinte salones de Madrid, un pintalabios por precio: mueves tu presupuesto y se encienden los que entran. */
export default function VeintePintalabios({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'veinte_pintalabios');
  const [tope, setTope] = useState(80);
  const [prueba, setPrueba] = useState(false);
  const extra = prueba ? PRUEBA : 0;
  const entran = NOVIA_MADRID.filter(p => p + extra <= tope).length;
  const clic = () => sonar('/sounds/guias/pintalabios.mp3', { desde: 2.7 });
  const dice = entran === 0 ? `Ninguno. El más barato es de ${NOVIA_MADRID[0] + extra} €. Mira escuelas de maquillaje, que a veces buscan novias para practicar.`
    : entran < 6 ? 'Hay sitio, pero elige pronto: son pocos y un sábado de junio lo quiere todo el mundo.'
      : entran < 13 ? 'Estás en el centro del mercado. Con esto ya puedes comparar trabajos y no solo precios.'
        : entran < 19 ? 'Entras en casi todos. Ahora fíjate en qué incluyen: pestañas, retoque y si van a tu casa.'
          : 'Puedes ir donde quieras. A partir de aquí pagas el nombre de quien te maquilla.';
  return (
    <MarcoPieza zona={zona} color="#9D174D" foto="maqmad-1" alt="Pintalabios, lápices y pinceles sobre una mesa de mármol" titulo="Veinte salones, veinte precios"
      creditos={<>Precio del maquillaje de novia en el salón, uno por cada uno de los {NOVIA_MADRID.length} salones que lo publican en {enlace(MAQUILLAJE.urls.Madrid, 'Fresha Madrid')}, leído el 27 de diciembre de 2026. La prueba suma {PRUEBA} €, la más barata que vimos. Pintalabios de {enlace('https://freesound.org/people/sdavega/sounds/883275/', 'sdavega')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/cosmetics-on-white-marble-surface-4938271/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Cada pintalabios es un salón de Madrid. Cuanto más alto, más cobra por maquillar a una novia.</p>
      <div className="flex items-end gap-[3px] sm:gap-1.5 h-44 mt-5" aria-hidden>{NOVIA_MADRID.map((p, i) => {
        const on = p + extra <= tope;
        return (
          <span key={i} className="flex-1 flex flex-col items-center transition-opacity duration-300" style={{ opacity: on ? 1 : 0.28 }}>
            <span className="w-[72%] transition-all duration-300" style={{ height: `${14 + (p / MAX) * 118}px`, background: on ? TONOS[i % 5] : '#fff', clipPath: 'polygon(0 22%,100% 0,100% 100%,0 100%)' }} />
            <span className="w-[84%] h-1.5" style={{ background: '#FFD84D' }} />
            <span className="w-full h-7" style={{ background: '#161412' }} />
          </span>);
      })}</div>
      <label className="flex justify-between items-baseline text-base font-bold mt-5" htmlFor="mad-tope"><span>Me quiero gastar</span><span className="text-3xl font-black tabular-nums" style={{ color: '#FFD84D' }}>{tope} €</span></label>
      <input id="mad-tope" type="range" min={30} max={340} step={5} value={tope} aria-valuetext={`${tope} euros`} onChange={e => setTope(Number(e.target.value))} onPointerUp={clic} onKeyUp={clic} className="w-full h-9" style={{ accentColor: '#FFD84D' }} />
      <button type="button" aria-pressed={prueba} onClick={() => { setPrueba(v => !v); clic(); }} className="mt-2 px-5 py-3 text-lg font-black self-start" style={prueba ? { background: '#FFD84D', color: '#161412' } : { background: 'transparent', color: '#fff', boxShadow: 'inset 0 0 0 3px #FFD84D' }}>{prueba ? 'Con prueba' : 'Añadir la prueba'}</button>
      <div aria-live="polite" className="mt-4 min-h-[8.5rem]">
        <p className="text-3xl font-black">Entras en {entran} de {NOVIA_MADRID.length}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice}</p>
      </div>
    </MarcoPieza>
  );
}
