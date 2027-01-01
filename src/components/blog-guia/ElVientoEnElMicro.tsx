import { useState } from 'react';
import { Play, Square } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const FUNDAS = [{ id: 'nada', t: 'Sin nada', db: 0 }, { id: 'espuma', t: 'Con espuma', db: 15 }, { id: 'pelo', t: 'Con funda de pelo', db: 25 }];
const VERSOS = ['Por una mirada, un mundo;', 'por una sonrisa, un cielo;', 'por un beso… ¡yo no sé', 'qué te diera por un beso!'];
/** Ruido del viento frente a la voz, en decibelios: con el doble de viento sube unos 12. */
const ruido = (v: number) => (v ? 40 * Math.log10(v / 60) + 4 : -60);

/** Alguien lee a Bécquer junto al mar. Tú pones el viento y la funda del micro. */
export default function ElVientoEnElMicro({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'viento_micro');
  const [viento, setViento] = useState(35);
  const [funda, setFunda] = useState(FUNDAS[0]);
  const db = (v: number, f = funda) => ruido(v) - f.db;
  const gana = (d: number) => Math.min(1.6, 10 ** (d / 20));
  const mueve = (v: number, f = funda) => { setViento(v); setFunda(f); volumen('viento', gana(db(v, f))); };
  const suelta = () => (suena ? callar() : void poner([{ id: 'voz', src: '/sounds/guias/becquer-voz.mp3', volumen: 0.9 }, { id: 'viento', src: '/sounds/guias/viento-micro.mp3', volumen: gana(db(viento)) }]));
  const d = db(viento), nivel = d > -6 ? 2 : d > -16 ? 1 : 0;
  return (
    <MarcoPieza zona={zona} color="#155E75" foto="djcor-1" alt="Una ceremonia al aire libre frente al mar, con sillas de madera y un altavoz al fondo" pos="48% 60%" titulo="Lee, que no se te oye"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{viento} km/h</p>}
      creditos={<>Lee {enlace('https://archive.org/details/rimas_1908_librivox', 'Epachuko para LibriVox')}, dominio público. Viento en un micro de verdad, de {enlace('https://freesound.org/people/loganzsound/sounds/874704/', 'loganzsound')}, en Freesound (CC0). La mezcla es una recreación: la espuma quita unos 15 decibelios ({enlace('https://physics.byu.edu/docs/publication/1581', 'Universidad Brigham Young')}) y la de pelo, unos 25 ({enlace('https://thebroadcastbridge.com/content/entry/11777/essential-things-to-know-about-microphone-windscreens', 'The Broadcast Bridge')}). Foto: {enlace('https://www.pexels.com/photo/a-wedding-ceremony-by-the-sea-12031176/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Ceremonia frente al mar. Una amiga lee una rima de Bécquer y empieza a soplar.</p>
      <p className="text-xl sm:text-2xl font-bold italic leading-snug mt-4 transition-[filter,opacity] duration-300" style={{ filter: `blur(${nivel === 2 ? 5 : nivel === 1 ? 1.6 : 0}px)`, opacity: nivel === 2 ? 0.55 : 1 }}>{VERSOS.map(v => <span key={v} className="block">{v}</span>)}</p>
      <div className="mt-5"><button type="button" onClick={suelta} className="flex items-center gap-2 px-6 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? <><Square aria-hidden /> Parar</> : <><Play aria-hidden /> Que lea</>}</button></div>
      <label className="flex justify-between text-base font-bold mt-5" htmlFor="vm-v"><span>Viento</span><span>{viento < 12 ? 'Brisa' : viento < 30 ? 'Mueve las servilletas' : viento < 45 ? 'Vuelan las servilletas' : 'Se caen las sillas'}</span></label>
      <input id="vm-v" type="range" min={0} max={60} step={5} value={viento} aria-valuetext={`${viento} kilómetros por hora`} onChange={e => mueve(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Qué lleva el micro">
        {FUNDAS.map(f => <button key={f.id} type="button" aria-pressed={f.id === funda.id} onClick={() => mueve(viento, f)} className="px-4 py-2.5 text-base font-black" style={f.id === funda.id ? { background: '#FFD84D', color: '#161412' } : { border: '2px solid #fff' }}>{f.t}</button>)}
      </div>
      <div aria-live="polite" className="min-h-[7.5rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{nivel === 2 ? 'No se entiende nada' : nivel === 1 ? 'Se entiende a medias' : 'Se entiende todo'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{nivel === 2 ? 'Subir el volumen no arregla nada: sube también el viento.' : nivel === 1 ? 'La primera fila sigue el poema. La última ve mover los labios.' : funda.id === 'nada' ? 'Con esta calma vale cualquier micro. Lo malo es que a media tarde cambia.' : 'La funda cuesta poco y pesa menos. Pregunta si la traen.'}</p>
      </div>
    </MarcoPieza>
  );
}
