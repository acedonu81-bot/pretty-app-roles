import { useState } from 'react';
import { RotateCcw, Ship } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const TOTAL = 80;
const hora = (antes: number) => (antes === 0 ? '1:00' : `0:${String(60 - antes).padStart(2, '0')}`);
/** Del último acorde al muelle: entre 15 minutos el primero y 45 el último. */
const llegan = (antes: number) => Math.round(TOTAL * Math.max(0, Math.min(1, (antes - 15) / 30)));

/** El barco de vuelta sale a la una: eliges cuándo acaba la música y ves cuántos llegan. */
export default function ElUltimoBarco({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'ultimo_barco');
  const [antes, setAntes] = useState(10);
  const [fuera, setFuera] = useState(false);
  const n = llegan(antes), tierra = TOTAL - n;
  const dice = !fuera ? [`Última canción a las ${hora(antes)}`, antes ? `El barco sale a la 1:00, ${antes} minutos después.` : 'A la misma hora que sale el barco.']
    : tierra === 0 ? ['Todos a bordo', antes > 50 ? 'De sobra. Podías haber puesto dos canciones más.' : 'Y cantando. Tres cuartos de hora parecen mucho hasta que alguien busca un zapato.']
      : n === 0 ? ['Se ha ido vacío', 'Ochenta personas en el muelle, de noche y con tacones. Alguien tiene que llamar taxis.'] : [`${tierra} se quedan en tierra`, n > tierra ? 'Estaban despidiéndose. Siempre están despidiéndose.' : 'Entre el guardarropa, el baño y los abrazos, se les ha ido la media hora.'];
  return (
    <MarcoLibre zona={zona} color="#0B4F6C" titulo="El último barco" pegada
      figura={
        <div data-fuera={fuera} className="relative w-full overflow-hidden" style={{ aspectRatio: '1200 / 937', overflow: 'hidden' }}>
          <img src="/images/blog/guias/djsnt-muelle.jpg" alt="El embarcadero del Palacete, en la bahía de Santander" className="absolute inset-0 w-full h-full" />
          <img src="/images/blog/guias/djsnt-lancha.webp" alt={fuera ? '' : 'Una lancha de pasajeros roja y blanca delante del embarcadero'} className="absolute barco" style={{ left: '19.2%', top: '51.2%', width: '72.5%', transform: fuera ? 'translateX(-135%)' : 'none', transition: fuera ? 'transform 7s cubic-bezier(.5,0,.8,.7)' : 'none' }} />
          {fuera && tierra > 0 && <p className="absolute right-3 bottom-3 sm:right-6 sm:bottom-6 px-4 py-2 text-xl sm:text-4xl font-black" style={{ background: '#fff', color: '#B91C1C' }}>En tierra: {tierra}</p>}
          <style>{'@media (prefers-reduced-motion:reduce){.barco{transition:opacity .6s !important}}'}</style>
        </div>}
      creditos={<>Ejemplo nuestro: 80 invitados y un barco contratado que no espera. Suponemos que el primero tarda 15 minutos en llegar al muelle y el último, 45. Foto de {enlace('https://commons.wikimedia.org/wiki/File:Regina_-_Santander.jpg', 'Pedro López')} (CC BY 2.0), con el barco recortado para que se mueva. Bocina de {enlace('https://freesound.org/s/352374/', 'Kinoton')}, en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">La boda es al otro lado de la bahía y la vuelta está contratada a la una. Decide cuándo pone el DJ la última.</p>
      <div aria-live="polite" className="min-h-[8rem] mt-4">
        <p className="text-3xl sm:text-5xl font-black leading-tight" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg sm:text-xl leading-snug font-bold mt-2">{dice[1]}</p>
      </div>
      {!fuera && <input type="range" min={0} max={60} step={5} value={60 - antes} onChange={e => setAntes(60 - Number(e.target.value))} aria-label="Hora de la última canción" aria-valuetext={hora(antes)} className="w-full h-10 mt-2 accent-[#FFD84D]" />}
      <button type="button" onClick={() => { if (fuera) { setFuera(false); return; } setFuera(true); sonar('/sounds/guias/barco-bocina.mp3', { volumen: .8 }); }} className="self-start flex items-center gap-2 px-6 py-4 mt-2 text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{fuera ? <><RotateCcw aria-hidden /> Otra hora</> : <><Ship aria-hidden /> Que zarpe</>}</button>
    </MarcoLibre>
  );
}
