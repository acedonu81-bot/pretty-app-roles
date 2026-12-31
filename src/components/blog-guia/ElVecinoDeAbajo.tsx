import { useEffect, useState } from 'react';
import { useMezcla } from './useMezcla';
import { useSonidos } from './useSonidos';

const HORAS = ['20:00', '21:00', '22:00', '23:00', '00:00', '01:00', '02:00', '03:00'];
/** Volumen que aguanta el vecino a cada hora. Es un juego: baja de golpe a las 23:00, cuando empieza la noche. */
const AGUANTE = [85, 80, 70, 40, 28, 20, 15, 12];

function humor(vol: number, hora: number) {
  const pasa = vol - AGUANTE[hora];
  if (vol === 0) return 'Ni se ha enterado de que hay fiesta.';
  if (pasa <= 0) return hora < 3 ? 'Se oye que tienes gente. Le da igual, está cenando.' : 'Le llega un poco de bajo. Se da la vuelta y sigue durmiendo.';
  if (pasa <= 22) return hora < 3 ? 'Ha subido la tele para no oírte.' : 'Ha mirado el reloj dos veces.';
  return 'Está subiendo la escalera.';
}

/** La misma canción, en tu salón y al otro lado del techo del vecino. Subes el volumen, pasan las horas y llaman a la puerta. */
export default function ElVecinoDeAbajo({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'vecino_abajo');
  const { sonar } = useSonidos(articulo, 'vecino_abajo_llaman');
  const [hora, setHora] = useState(2);
  const [vol, setVol] = useState(60);
  const [abajo, setAbajo] = useState(false);
  const [llaman, setLlaman] = useState(false);
  const sube = vol - AGUANTE[hora] > 22;
  const casa = abajo ? 0 : vol / 100, vecino = abajo ? Math.min(1, vol / 70) : 0;

  useEffect(() => { volumen('casa', casa); volumen('vecino', vecino); }, [casa, vecino, volumen]);
  useEffect(() => {
    if (!suena || !sube) return;
    const id = setTimeout(() => { setLlaman(true); sonar('/sounds/guias/vecino-golpes.mp3', { solo: false }); }, 1500);
    return () => { clearTimeout(id); setLlaman(false); };
  }, [suena, sube, hora, sonar]);

  const musica = () => (suena ? callar() : void poner([
    { id: 'casa', src: '/sounds/guias/vecino-regueton.mp3', volumen: casa },
    { id: 'vecino', src: '/sounds/guias/vecino-regueton.mp3', volumen: vecino, filtro: { tipo: 'lowpass', hz: 170 } },
  ]));
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#1D3A8A', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-52 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#101F4D' }}>
          <img src="/images/blog/guias/vecino-casa.jpg" alt="Una fiesta en el salón de un piso, con gente sentada y de pie" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300" style={{ opacity: abajo ? 0 : 1 }} />
          <img src="/images/blog/guias/vecino-duerme.jpg" alt="Una persona intenta dormir en una habitación a oscuras" className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300" style={{ opacity: abajo ? 1 : 0, objectPosition: '70% 60%', filter: 'brightness(1.5)' }} />
          <p className="absolute left-0 top-0 px-4 py-2 text-lg sm:text-2xl font-black tabular-nums" style={{ background: '#161412' }}>{HORAS[hora]}</p>
          {llaman && <p className="absolute left-0 bottom-0 px-4 py-2 text-lg sm:text-2xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>Llaman a la puerta</p>}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">El vecino de abajo</h2>
          <p className="text-lg sm:text-xl leading-snug mt-2">Pon la música y baja a escucharla a su casa.</p>
          <div className="flex mt-4" role="group" aria-label="Dónde escuchas">{[false, true].map(x => (
            <button key={String(x)} type="button" aria-pressed={abajo === x} onClick={() => setAbajo(x)} className="flex-1 py-3 text-base sm:text-lg font-black" style={{ background: abajo === x ? '#FFD84D' : 'rgba(255,255,255,.16)', color: abajo === x ? '#161412' : '#fff' }}>{x ? 'En su casa' : 'En tu salón'}</button>))}</div>
          <p className="text-xl sm:text-3xl font-black leading-snug mt-4 min-h-[3.5rem]" style={{ color: '#FFD84D' }} aria-live="polite">{humor(vol, hora)}</p>
          <label className="block mt-2 text-base font-bold">Volumen
            <input type="range" min={0} max={100} step={5} value={vol} onChange={e => setVol(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <label className="block text-base font-bold">Hora: {HORAS[hora]}
            <input type="range" min={0} max={7} value={hora} aria-valuetext={HORAS[hora]} onChange={e => setHora(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <div className="mt-3"><button type="button" onClick={musica} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{suena ? 'Silencio' : 'Poner la música'}</button></div>
          <p className="text-xs leading-relaxed mt-5">Es un juego, no una medición: a su casa solo dejamos llegar los graves, que son los que pasan la pared. Sonidos de nemaavla y AUDACITIER en Freesound (CC0). Fotos: <a className="underline" href="https://commons.wikimedia.org/wiki/File:House_party_in_Denver_Colorado.JPG" target="_blank" rel="noopener noreferrer">David Shankbone</a> (CC BY 3.0) y <a className="underline" href="https://commons.wikimedia.org/wiki/File:Jordan_Bauer_2017-05-23_(Unsplash_XDq93oKp4bo).jpg" target="_blank" rel="noopener noreferrer">Jordan Bauer</a> (CC0).</p>
        </div>
      </div>
    </section>
  );
}
