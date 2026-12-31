import { useEffect, useRef, useState } from 'react';
import { conIva, CUCHUFLETA, eur, MINUTOS_CARA } from '@/data/preciosAnimadores';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const CARAS = 8;
const reloj = (min: number) => `${17 + Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Eliges niños, animadores y horas, y ves avanzar la cola del pintacaras: cuántos se quedan sin pintar y qué cuesta. */
export default function ColaDelPintacaras({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'cola_pintacaras');
  const [ninos, setNinos] = useState(18);
  const [gente, setGente] = useState(1);
  const [horas, setHoras] = useState(1);
  const [pintados, setPintados] = useState(0);
  const [anda, setAnda] = useState(false);
  const caben = Math.min(ninos, Math.floor((horas * 60) / MINUTOS_CARA.n));
  const fin = pintados > 0 && pintados >= caben;
  const reloj0 = useRef<number>();
  useEffect(() => {
    if (!anda) return;
    if (pintados >= caben) { setAnda(false); if (caben === ninos) sonar('/sounds/animador/risas.mp3'); return; }
    reloj0.current = window.setTimeout(() => setPintados(p => p + 1), 170);
    return () => clearTimeout(reloj0.current);
  }, [anda, pintados, caben, ninos, sonar]);
  const cambia = (f: () => void) => { setAnda(false); setPintados(0); f(); };
  const empieza = () => { sonar('/sounds/guias/brocha.mp3'); setPintados(0); setAnda(true); };
  const faltan = ninos - caben;
  const tope = CUCHUFLETA.tope[gente - 1];
  const precio = CUCHUFLETA.horas[horas][gente - 1];
  const dice = !fin ? '' : faltan > 0
    ? `Se acaba la fiesta y ${faltan === 1 ? 'queda uno' : `quedan ${faltan}`} sin pintar. ${gente === 1 ? 'Y mientras tanto nadie ha jugado con los demás.' : 'Pedid dibujos pequeños, en la mano: van mucho más deprisa.'}`
    : gente === 1 ? `Pintados todos a las ${reloj(ninos * MINUTOS_CARA.n)}. Pero si pinta, no juega: el resto ha ido por libre todo ese rato.`
      : `Pintados todos a las ${reloj(ninos * MINUTOS_CARA.n)}, y mientras tanto los demás estaban jugando. Esto es lo que pagas con el segundo.`;
  const opcion = (si: boolean) => ({ className: 'px-4 py-2 text-base font-black', style: si ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.55)' } });
  return (
    <MarcoPieza zona={zona} color="#C2410C" foto="animadores-2" alt="Una animadora pinta de rosa la cara de una niña mientras otros esperan" pos="60% 35%" titulo="La cola del pintacaras"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 text-2xl sm:text-4xl font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{reloj(pintados * MINUTOS_CARA.n)}</p>}
      creditos={<>Cinco minutos por cara, que es lo mínimo que calcula {enlace(MINUTOS_CARA.url, 'Superanimaciones')} para un maquillaje completo. Uno pinta y el resto juega. Precio y tope de niños: {enlace(CUCHUFLETA.url, 'tarifa de Cuchufleta')}, en Madrid. Risas de FunWithSound en Freesound (CC0). Fotos: {enlace('https://www.pexels.com/photo/face-painting-at-outdoor-family-festival-28558735/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Todos quieren ser tigres. Son las cinco. ¿A qué hora le toca al último?</p>
      <label className="flex justify-between text-base font-bold mt-3" htmlFor="cola-ninos"><span>Niños</span><span className="tabular-nums">{ninos}</span></label>
      <input id="cola-ninos" type="range" min={6} max={36} value={ninos} onChange={e => cambia(() => setNinos(Number(e.target.value)))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="flex flex-wrap gap-x-6 gap-y-2 mt-1">
        <div role="group" aria-label="Animadores" className="flex gap-1.5">{[1, 2, 3].map(n => <button key={n} type="button" aria-pressed={gente === n} aria-label={`${n} ${n === 1 ? 'animador' : 'animadores'}`} onClick={() => cambia(() => setGente(n))} {...opcion(gente === n)}>{n === gente ? `${n} ${n === 1 ? 'animador' : 'animadores'}` : n}</button>)}</div>
        <div role="group" aria-label="Horas" className="flex gap-1.5">{[1, 2, 3].map(n => <button key={n} type="button" aria-pressed={horas === n} aria-label={`${n} ${n === 1 ? 'hora' : 'horas'}`} onClick={() => cambia(() => setHoras(n))} {...opcion(horas === n)}>{n} h</button>)}</div>
      </div>
      <ul className="grid grid-cols-9 sm:grid-cols-12 gap-1 mt-4" aria-label={`${pintados} de ${ninos} pintados`}>{Array.from({ length: ninos }, (_, i) => (
        <li key={i} className="aspect-square rounded-full transition-[filter,opacity] duration-300" style={{ backgroundImage: 'url(/images/blog/guias/animadores-caras.jpg)', backgroundSize: `${CARAS * 100}% 100%`, backgroundPosition: `${((i * 3) % CARAS) * (100 / (CARAS - 1))}% 0`, filter: i < pintados ? 'none' : 'grayscale(1) brightness(.75)', opacity: i < pintados ? 1 : 0.55 }} />))}</ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" onClick={empieza} disabled={anda} className="px-7 py-3 text-lg font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{anda ? `Son las ${reloj(pintados * MINUTOS_CARA.n)}` : fin ? 'Otra vez' : 'Que empiece la cola'}</button>
        <p className="text-base font-bold">{eur(precio)} + IVA <span className="font-normal">({eur(conIva(precio))})</span></p>
      </div>
      <div className="min-h-[8.5rem] mt-3" aria-live="polite">
        {dice && <p className="text-lg leading-snug font-bold">{dice}</p>}
        {ninos > tope && <p className="text-base leading-snug mt-2">Esta empresa pone {gente === 1 ? 'un animador' : `${gente} animadores`} para {tope} niños como mucho. Para {ninos} pide {ninos > CUCHUFLETA.tope[1] ? 'tres' : 'dos'}.</p>}
      </div>
    </MarcoPieza>
  );
}
