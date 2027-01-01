import { useEffect, useState } from 'react';
import { Download, Play, Square, Wifi } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const FONDO = 10;
const barras = (m: number) => (m <= 1 ? 4 : m <= 3 ? 3 : m <= 4 ? 2 : m <= 6 ? 1 : 0);

/** Bajar a una bodega excavada: la música por internet se corta; la que va guardada, no. */
export default function BajaALaBodega({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'baja_bodega');
  const [m, setM] = useState(0);
  const [guardada, setGuardada] = useState(false);
  const [corte, setCorte] = useState(false);
  const red = barras(m);

  useEffect(() => {
    if (!suena || guardada || red > 2 || red === 0) { setCorte(!guardada && red === 0); return; }
    const id = setInterval(() => setCorte(Math.random() < (red === 2 ? .35 : .65)), 320);
    return () => clearInterval(id);
  }, [suena, guardada, red]);
  useEffect(() => { if (suena) volumen('tema', corte ? 0 : .9); }, [corte, suena, volumen]);

  const mudo = !guardada && red === 0;
  const titular = !suena ? 'La boda es abajo' : guardada ? (m < FONDO ? 'No se entera' : 'Suena igual que arriba') : mudo ? 'Silencio' : red < 3 ? 'Se corta' : 'De momento suena';
  const detalle = !suena ? 'Dale a la música y baja poco a poco.'
    : guardada ? 'La música va en el ordenador. Le da igual la cobertura y le da igual la piedra.'
      : mudo ? 'Sesenta personas mirando al DJ. Arriba tenía cuatro rayas y no lo probó abajo.'
        : red < 3 ? 'Cada corte es la gente parándose. Con dos seguidos, se van a la barra.' : 'Cerca de la puerta todavía llega. Sigue bajando.';
  return (
    <MarcoPieza zona={zona} color="#5B1B2E" foto="djvll-bodega" alt="Galería de una bodega con barricas apiladas a los dos lados y una bombilla en el techo" pos="50% 55%" titulo="Baja a la bodega"
      sobre={<>
        <div className="absolute inset-0 transition-opacity duration-300" style={{ background: '#fff', opacity: Math.max(0, .55 - m * .11) }} />
        <p className="absolute left-4 bottom-4 px-3 py-1 font-black tabular-nums text-2xl sm:text-4xl" style={{ background: '#FFD84D', color: '#161412' }}>{m ? `${m} m bajo tierra` : 'En la puerta'}</p>
        <div className="absolute right-4 bottom-4 flex items-end gap-1 p-2" role="img" aria-label={`Cobertura: ${red} de 4 rayas`} style={{ background: 'rgba(255,255,255,.92)' }}>
          {[1, 2, 3, 4].map(n => <span key={n} style={{ width: 9, height: 8 + n * 7, background: n <= red ? '#166534' : '#D1D5DB' }} />)}
        </div>
      </>}
      creditos={<>Las rayas de cobertura son un ejemplo: en cada bodega se pierden a una altura distinta. Música hecha con bucles de {enlace('https://freesound.org/people/josefpres/sounds/483627/', 'josefpres')} y {enlace('https://freesound.org/people/CVLTIV8R/sounds/687974/', 'CVLTIV8R')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/historic-wine-cellar-with-aging-barrels-37389867/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Piedra, barricas y ni una ventana. Mira qué le pasa a la música según bajas.</p>
      <div className="grid grid-cols-2 gap-2 mt-5">
        {[{ v: false, t: 'Música por internet', I: Wifi }, { v: true, t: 'Música guardada', I: Download }].map(({ v, t, I }) => (
          <button key={t} type="button" aria-pressed={guardada === v} onClick={() => setGuardada(v)} className="flex items-center justify-center gap-2 px-2 py-3 text-base sm:text-lg font-black leading-tight" style={guardada === v ? { background: '#fff', color: '#5B1B2E' } : { border: '2px solid #fff' }}><I aria-hidden className="shrink-0" /> {t}</button>))}
      </div>
      <label className="block mt-5"><span className="text-base font-black">Escaleras abajo: {m} m, {red ? `${red} ${red === 1 ? 'raya' : 'rayas'}` : 'sin cobertura'}</span>
        <input type="range" min={0} max={FONDO} value={m} onChange={e => setM(Number(e.target.value))} className="block w-full h-10 mt-1" style={{ accentColor: '#FFD84D' }} aria-valuetext={`${m} metros`} /></label>
      <button type="button" onClick={() => (suena ? callar() : void poner([{ id: 'tema', src: '/sounds/guias/funk-110.mp3', volumen: mudo ? 0 : .9 }]))} className="self-start flex items-center gap-2 mt-2 px-6 py-4 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? <><Square aria-hidden /> Parar</> : <><Play aria-hidden /> Poner música</>}</button>
      <div aria-live="polite" className="min-h-[7rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{titular}</p>
        <p className="text-lg leading-snug font-bold mt-1">{detalle}</p>
      </div>
    </MarcoPieza>
  );
}
