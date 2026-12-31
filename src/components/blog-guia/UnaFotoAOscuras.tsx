import { useState } from 'react';
import { Camera, Zap } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const TIEMPOS = [8, 15, 30, 60, 125, 250, 500];
const ISOS = [400, 800, 1600, 3200, 6400, 12800];
// Un cuadrado de ruido que se repite: pintarlo a toda la foto en cada disparo atascaba la pantalla.
const GRANO = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="180" height="180" filter="url(#g)"/></svg>')}")`;
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Una cantante en un escenario casi negro: velocidad, sensibilidad y flash cambian la foto a la vista. */
export default function UnaFotoAOscuras({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'foto_oscuras');
  const [t, setT] = useState(6);
  const [iso, setIso] = useState(0);
  const [flash, setFlash] = useState(false);
  const [destello, setDestello] = useState(0);
  // Pasos de luz respecto a la foto buena: 1/125 con ISO 3200.
  const luz = Math.log2((ISOS[iso] / 3200) * (125 / TIEMPOS[t]));
  const brillo = flash ? 1.75 : Math.min(4.2, Math.max(0.08, 2 ** (luz * 0.75) * 1.3));
  const movida = flash ? 0 : Math.max(0, 125 / TIEMPOS[t] - 1.3) * 1.5;
  const grano = [0, 0, 0.05, 0.12, 0.3, 0.55][iso];
  const [cabeza, dice] = flash ? ['Se ve todo y ya no es de noche', 'La cara sale perfecta y el escenario se ha quedado sin color. El flash sirve para la foto de grupo. En un concierto, muchas salas ni te lo dejan usar.']
    : luz < -1.4 ? ['Negra', 'No ha entrado luz. Baja la velocidad o sube el ISO.']
      : movida > 1.4 ? ['Se ve, pero está movida', 'El obturador ha estado abierto demasiado rato y ella no para quieta. Sube la velocidad y compensa con ISO.']
        : luz > 1.2 ? ['Quemada', 'Sobra luz. Sube la velocidad, que además congela mejor el gesto.']
          : grano > 0.2 ? ['Vale, con grano', 'Tiene grano, y da igual: un poco de grano se perdona y una foto movida no.']
            : luz < -0.4 ? ['Oscura, pero nítida', 'Se puede aclarar luego en el ordenador. Medio paso más y la tienes.'] : ['Esta es la foto', 'Nítida, con su luz y con su color. Con el objetivo abierto del todo, por aquí se mueve casi todo el mundo de noche.'];
  const dispara = () => { sonar(flash ? '/sounds/guias/flash-carga.mp3' : '/sounds/guias/obturador-35mm.mp3'); setDestello(d => d + 1); };
  return (
    <MarcoPieza zona={zona} color="#6D28D9" foto="fnoche-2" alt="" titulo="Haz tú la foto"
      sobre={<>
        <svg className="absolute w-0 h-0" aria-hidden><filter id="fn-mov" x="-10%" width="120%"><feGaussianBlur stdDeviation={`${movida.toFixed(1)} ${(movida / 5).toFixed(1)}`} /></filter></svg>
        <img src="/images/blog/guias/fnoche-2.jpg" alt="Una cantante con el micro en un escenario casi a oscuras" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '45% 40%', filter: `${movida ? 'url(#fn-mov) ' : ''}brightness(${brillo.toFixed(2)})${flash ? ' saturate(.35) contrast(.9)' : ''}` }} />
        {grano > 0 && !flash && <span className="absolute inset-0" aria-hidden style={{ opacity: grano, mixBlendMode: 'overlay', background: GRANO }} />}
        {destello > 0 && <span key={destello} aria-hidden className="absolute inset-0" style={{ background: flash ? '#fff' : '#000', animation: `fn-tiro ${flash ? 0.7 : 0.25}s ease-out forwards` }} />}
        <style>{'@keyframes fn-tiro{from{opacity:1}to{opacity:0}}'}</style>
      </>}
      creditos={<>La foto cambia con filtros para que se vea la idea: una cámara de verdad depende del objetivo y de la luz de la sala. Obturador de {enlace('https://freesound.org/people/artem_uanety/sounds/745483/', 'artem_uanety')} y flash de {enlace('https://freesound.org/people/crazyllV/sounds/718594/', 'crazyllV')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/people-performing-on-a-dark-stage-18421535/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Así sale con los ajustes de una comida al sol. Mueve los dos mandos hasta que se vea la cara y no esté borrosa.</p>
      <label className="flex justify-between text-base font-bold mt-5" htmlFor="fn-t"><span>Velocidad</span><span className="tabular-nums">1/{TIEMPOS[t]}</span></label>
      <input id="fn-t" type="range" min={0} max={6} value={t} aria-valuetext={`Una partida por ${TIEMPOS[t]} de segundo`} onChange={e => { medir(); setT(Number(e.target.value)); }} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <label className="flex justify-between text-base font-bold mt-3" htmlFor="fn-iso"><span>ISO, lo que amplía la luz</span><span className="tabular-nums">{ISOS[iso]}</span></label>
      <input id="fn-iso" type="range" min={0} max={5} value={iso} aria-valuetext={`ISO ${ISOS[iso]}`} onChange={e => { medir(); setIso(Number(e.target.value)); }} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="flex flex-wrap gap-3 mt-4">
        <button type="button" onClick={dispara} className="flex items-center gap-2 px-6 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}><Camera aria-hidden /> Disparar</button>
        <button type="button" aria-pressed={flash} onClick={() => { medir(); setFlash(f => !f); }} className="flex items-center gap-2 px-5 py-3 text-lg font-black" style={{ background: flash ? '#fff' : 'transparent', color: flash ? '#161412' : '#fff', border: '2px solid #fff' }}><Zap aria-hidden /> {flash ? 'Quitar el flash' : 'Poner flash'}</button>
      </div>
      <div aria-live="polite" className="min-h-[9rem] mt-6">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{cabeza}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice}</p>
      </div>
    </MarcoPieza>
  );
}
