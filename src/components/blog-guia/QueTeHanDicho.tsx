import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const cc = 'https://creativecommons.org/licenses/';
const IDIOMAS = [
  { id: 'it', nombre: 'Italiano', dicho: 'Buongiorno', espera: 'Un attimo, per favore', autor: 'Marta Carbone', url: 'It-buongiorno.ogg', lic: 'CC BY 3.0 us', licUrl: `${cc}by/3.0/us/` },
  { id: 'nl', nombre: 'Neerlandés', dicho: 'Goedemorgen', espera: 'Een ogenblik, alstublieft', autor: 'GerardM', url: 'Nl-goedemorgen.ogg', lic: 'CC BY-SA 3.0', licUrl: `${cc}by-sa/3.0/` },
  { id: 'pt', nombre: 'Portugués', dicho: 'Bom dia', espera: 'Um momento, por favor', autor: 'Lucyin', url: 'Pt-bom_dia.ogg', lic: 'CC BY-SA 4.0', licUrl: `${cc}by-sa/4.0/` },
  { id: 'pl', nombre: 'Polaco', dicho: 'Dzień dobry', espera: 'Chwileczkę, proszę', autor: 'Borys Kozielski', url: 'Pl-dzie%C5%84_dobry-3.oga', lic: 'CC BY 4.0', licUrl: `${cc}by/4.0/` },
  { id: 'ja', nombre: 'Japonés', dicho: 'Konnichiwa', espera: 'Shōshō omachi kudasai', autor: 'Spesco', url: 'Ja-konnichiwa.ogg', lic: 'CC BY-SA 4.0', licUrl: `${cc}by-sa/4.0/` },
  { id: 'de', nombre: 'Alemán', dicho: 'Guten Morgen', espera: 'Einen Moment, bitte', autor: 'Jeuwre', url: 'De-guten_Morgen.ogg', lic: 'CC BY-SA 4.0', licUrl: `${cc}by-sa/4.0/` },
  { id: 'fr', nombre: 'Francés', dicho: 'Bonjour', espera: "Un instant, s'il vous plaît", autor: 'Vion Nicolas', url: 'Fr-bonjour.ogg', lic: 'CC BY 2.0 fr', licUrl: `${cc}by/2.0/fr/` },
  { id: 'en', nombre: 'Inglés', dicho: 'Good morning', espera: 'One moment, please', autor: 'Judith Franck', url: 'En-uk-good_morning.ogg', lic: 'CC BY 3.0 us', licUrl: `${cc}by/3.0/us/` },
] as const;
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Alguien te saluda en el stand y tienes que saber en qué idioma te habla. */
export default function QueTeHanDicho({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'que_te_han_dicho');
  const [ronda, setRonda] = useState(0);
  const [oido, setOido] = useState(false);
  const [elegido, setElegido] = useState<string | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const fin = ronda >= IDIOMAS.length;
  const i = IDIOMAS[Math.min(ronda, IDIOMAS.length - 1)];
  const oir = () => { sonar(`/sounds/guias/hola-${i.id}.mp3`); setOido(true); };
  const elige = (id: string) => {
    if (elegido) return;
    setElegido(id);
    if (id === i.id) setAciertos(a => a + 1);
  };
  const siguiente = () => {
    const n = ronda + 1;
    setRonda(n); setElegido(null);
    if (n < IDIOMAS.length) sonar(`/sounds/guias/hola-${IDIOMAS[n].id}.mp3`);
  };
  return (
    <MarcoPieza zona={zona} color="#0369A1" foto="azmad-2" alt="Un puñado de acreditaciones colgando de sus cintas" pos="50% 70%" titulo="¿En qué te ha hablado?"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black tabular-nums text-2xl sm:text-4xl" style={{ background: '#FFD84D', color: '#161412' }}>Visita {Math.min(ronda + 1, 8)} de 8</p>}
      creditos={<>Voces de Wikimedia Commons, con el volumen igualado: {IDIOMAS.map((x, n) => <span key={x.id}>{n ? ', ' : ''}{enlace(`https://commons.wikimedia.org/wiki/File:${x.url}`, x.autor)} ({enlace(x.licUrl, x.lic)})</span>)}. Foto: {enlace('https://www.pexels.com/photo/close-up-shot-of-identification-badges-for-the-participants-8761297/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Estás en tu stand de IFEMA y se para alguien. Tienes un segundo para saber a quién llamas.</p>
      {fin ? (
        <div aria-live="polite" className="mt-6 min-h-[20rem]">
          <p className="text-6xl font-black" style={{ color: '#FFD84D' }}>{aciertos} de 8</p>
          <p className="text-lg leading-snug font-bold mt-3">{aciertos >= 7 ? 'Deberías estar tú en la puerta del stand.' : aciertos >= 4 ? 'Te defiendes. El neerlandés y el polaco no los oyes todos los días.' : 'Es lo normal. Por eso se contrata a alguien que hable idiomas.'}</p>
          <p className="text-lg leading-snug mt-3">En una feria no necesitas ocho idiomas. Necesitas el inglés y el del país al que quieres vender. Dilo cuando pidas a la azafata, con el nivel: «inglés para enseñar el producto» no es lo mismo que «inglés para dar los buenos días».</p>
          <button type="button" onClick={() => { setRonda(0); setAciertos(0); setOido(false); setElegido(null); }} className="px-6 py-3 text-lg font-black mt-6" style={{ background: '#FFD84D', color: '#161412' }}>Otra mañana de feria</button>
        </div>
      ) : (
        <>
          <button type="button" onClick={oir} className="self-start flex items-center gap-2 px-6 py-3 text-lg font-black mt-5" style={{ background: '#FFD84D', color: '#161412' }}><Volume2 aria-hidden /> {oido ? 'Oírlo otra vez' : 'Que entre la primera visita'}</button>
          <div className="grid grid-cols-2 gap-x-6 mt-5" role="group" aria-label="Idiomas">{[...IDIOMAS].sort((a, b) => a.nombre.localeCompare(b.nombre)).map(x => {
            const bien = elegido && x.id === i.id, mal = elegido === x.id && !bien;
            return (
              <button key={x.id} type="button" disabled={!oido || !!elegido} onClick={() => elige(x.id)} className="py-2.5 px-2 text-left text-lg font-black"
                style={{ borderTop: '1px solid rgba(255,255,255,.4)', background: bien ? '#FFD84D' : mal ? '#FECDD3' : undefined, color: bien || mal ? '#161412' : '#fff', opacity: oido ? 1 : 0.6 }}>{x.nombre}</button>);
          })}</div>
          <div aria-live="polite" className="mt-5 min-h-[9rem]">
            {elegido ? <>
              <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{elegido === i.id ? 'Eso es' : `Era ${i.nombre.toLowerCase()}`}: «{i.dicho}»</p>
              <p className="text-lg leading-snug font-bold mt-1">Para ganar un minuto mientras llega quien lo habla: «{i.espera}».</p>
              <button type="button" onClick={siguiente} className="px-5 py-2.5 text-lg font-black mt-4" style={{ border: '2px solid #fff' }}>{ronda === 7 ? 'Cerrar el stand' : 'Siguiente visita'}</button>
            </> : <p className="text-lg leading-snug">{oido ? 'Elige el idioma.' : 'Son ocho saludos grabados por gente de cada sitio.'}</p>}
          </div>
        </>
      )}
    </MarcoPieza>
  );
}
