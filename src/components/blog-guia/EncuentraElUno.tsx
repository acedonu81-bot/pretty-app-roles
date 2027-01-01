import { useState } from 'react';
import { Bell, BellOff, Footprints, Play, Square } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** A 120 golpes por minuto: ocho tiempos son cuatro segundos. */
const TIEMPO = 0.5;

/** Suena una salsa y tocas cuando crees que es el uno; te dice en qué tiempo has caído. */
export default function EncuentraElUno({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, segundos, suena } = useMezcla(articulo, 'el_uno');
  const [campana, setCampana] = useState(false);
  const [toques, setToques] = useState<number[]>([]);
  const ultimo = toques[toques.length - 1];
  let seguidos = 0;
  for (let i = toques.length - 1; i >= 0 && toques[i] === 1; i--) seguidos++;
  const listo = seguidos >= 3;
  const arranca = () => {
    if (suena) { callar(); return; }
    setToques([]);
    void poner([{ id: 'base', src: '/sounds/guias/salsa-base.mp3', volumen: 0.95 }, { id: 'campana', src: '/sounds/guias/salsa-campana.mp3', volumen: campana ? 0.7 : 0 }]);
  };
  const ayuda = () => { volumen('campana', campana ? 0 : 0.7); setCampana(!campana); };
  const toca = () => setToques(t => [...t.slice(-7), (Math.round(segundos() / TIEMPO) % 8) + 1]);
  return (
    <MarcoPieza zona={zona} color="#C2410C" foto="salsab-2" alt="Una pareja baila salsa agarrada en una sala con columnas, vista desde arriba" pos="50% 62%" titulo="Encuentra el uno"
      creditos={<>Ritmo montado con bongós de {enlace('https://freesound.org/people/KJose/sounds/610356/', 'KJose')} y claves y campana de {enlace('https://freesound.org/people/sgossner/sounds/373405/', 'sgossner')}, en Freesound (CC0). El bajo y el piano están programados. Foto: {enlace('https://www.pexels.com/photo/couple-dancing-in-medellin-indoor-venue-40437933/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">La salsa se cuenta de ocho en ocho y se sale a bailar en el uno. Escucha y toca cada vez que creas que es el uno.</p>
      <div className="flex flex-wrap gap-2 mt-5">
        <button type="button" onClick={arranca} className="flex items-center gap-2 px-5 py-3 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{suena ? <Square aria-hidden /> : <Play aria-hidden />} {suena ? 'Parar' : 'Que suene la salsa'}</button>
        <button type="button" onClick={ayuda} aria-pressed={campana} className="flex items-center gap-2 px-4 py-3 text-base font-black" style={{ border: '2px solid #fff', background: campana ? '#fff' : 'transparent', color: campana ? '#161412' : '#fff' }}>{campana ? <BellOff aria-hidden /> : <Bell aria-hidden />} {campana ? 'Quitar la campana' : 'Ayuda: la campana'}</button>
      </div>
      <button type="button" disabled={!suena} onPointerDown={e => { e.preventDefault(); if (suena) toca(); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toca(); } }} className="flex items-center justify-center gap-3 w-full mt-4 py-8 text-4xl font-black select-none disabled:opacity-50 active:scale-[.98] transition-transform" style={{ background: '#FFD84D', color: '#161412', touchAction: 'manipulation' }}><Footprints aria-hidden size={36} /> ¡Uno!</button>
      <ol className="grid grid-cols-8 gap-1 mt-4" aria-label="En qué tiempo has caído">{Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="py-2 text-center text-lg font-black tabular-nums" style={{ background: ultimo === i + 1 ? (i ? '#1C1917' : '#FFD84D') : 'rgba(255,255,255,.18)', color: ultimo === 1 && i === 0 ? '#161412' : '#fff' }}>{i + 1}</li>))}</ol>
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{listo ? 'Tres seguidos. A la pista' : ultimo === 1 ? 'Ese es el uno' : ultimo === 5 ? 'Has caído en el cinco' : ultimo ? `Has caído en el ${ultimo}` : 'Escucha dos vueltas antes de tocar'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{listo ? 'Pasos en el uno, dos y tres. En el cuatro se espera. Y otra vez en el cinco, seis y siete.' : ultimo === 1 ? `Ocho tiempos y vuelve. Llevas ${seguidos}, a por ${3 - seguidos} más.` : ultimo === 5 ? 'Casi: es la otra mitad de la cuenta. Quien baila contigo saldría con el pie cambiado.' : ultimo ? 'No te fíes del bajo: en la salsa se adelanta. Busca dónde vuelve a empezar todo.' : 'La campana, si la pones, suena más fuerte en el uno y en el cinco.'}</p>
      </div>
    </MarcoPieza>
  );
}
