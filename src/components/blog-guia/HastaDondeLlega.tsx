import { useEffect, useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

/** Nivel junto al altavoz (a 1 m) y lo que quita tener la casa cerrada. Al aire libre baja 6 dB cada vez que doblas la distancia. */
const ALTAVOZ = 95, CERRADA = 25;
const DISTANCIAS = [20, 40, 80, 150, 300, 600];

function oye(db: number): string {
  if (db >= 60) return 'Canta contigo sin querer. Tardará poco en llamar a alguien.';
  if (db >= 50) return 'Entiende la letra desde la cama. Con la ventana abierta, y en agosto está abierta.';
  if (db >= 40) return 'Le llega el bajo y los gritos del estribillo. Depende de lo cansado que esté.';
  if (db >= 30) return 'Se oye si se calla todo lo demás. Y en el campo, de noche, todo lo demás se calla.';
  return 'Grillos. Puedes seguir.';
}

/** Tu fiesta en la villa, oída desde la casa de al lado según lo lejos que esté y si la música está fuera o dentro. */
export default function HastaDondeLlega({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'hasta_donde_llega');
  const [d, setD] = useState(2);
  const [dentro, setDentro] = useState(false);
  const db = Math.round(ALTAVOZ - 20 * Math.log10(DISTANCIAS[d]) - (dentro ? CERRADA : 0));
  const fuerza = Math.max(0.004, Math.min(1, 10 ** ((db - 68) / 26)));
  useEffect(() => { volumen('musica', fuerza); volumen('gente', fuerza * 0.6); }, [fuerza, volumen]);
  const empieza = () => void poner([
    { id: 'musica', src: '/sounds/guias/disco-movil.mp3', volumen: fuerza, filtro: { tipo: 'lowpass', hz: 700 } },
    { id: 'gente', src: '/sounds/guias/fiesta-fuera.mp3', volumen: fuerza * 0.6, filtro: { tipo: 'lowpass', hz: 1800 } },
    { id: 'grillos', src: '/sounds/guias/villa-grillos.mp3', volumen: 0.28 },
  ]);
  return (
    <MarcoPieza zona={zona} color="#155E75" foto="villa-3" alt="Dos casas blancas separadas entre pinos en el norte de Ibiza" titulo="Hasta dónde llega tu música" derecha
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 text-xl sm:text-3xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>A {DISTANCIAS[d]} metros, unos {db} dB</p>}
      creditos={<>Cuenta de libro para campo abierto: seis decibelios menos cada vez que doblas la distancia. El viento, el agua y los muros la cambian, así que no vale para discutir con la policía. Grillos de 2887679652 y gente de una fiesta, en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:Rural_North_Ibiza_-_panoramio.jpg" target="_blank" rel="noopener noreferrer">Jim Bowen</a>, CC BY 3.0.</>}>
      <label className="block mt-4 text-lg font-black">La casa de al lado está a {DISTANCIAS[d]} metros
        <input type="range" min={0} max={DISTANCIAS.length - 1} value={d} aria-valuetext={`${DISTANCIAS[d]} metros`} onChange={e => setD(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
      <div className="flex mt-3" role="group" aria-label="Dónde está la música">{[['En la piscina', false], ['Dentro, todo cerrado', true]].map(([t, v]) => (
        <button key={String(v)} type="button" aria-pressed={dentro === v} onClick={() => setDentro(v as boolean)} className="flex-1 px-3 py-3 text-base sm:text-lg font-black" style={dentro === v ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.6)' }}>{t}</button>))}</div>
      <p className="text-xl sm:text-3xl font-black leading-tight mt-5 min-h-[7rem] sm:min-h-[8rem]" style={{ color: '#FFD84D' }} aria-live="polite">{oye(db)}</p>
      <div className="mt-2"><button type="button" onClick={() => (suena ? callar() : empieza())} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{suena ? 'Silencio' : 'Escuchar desde su terraza'}</button></div>
    </MarcoPieza>
  );
}
