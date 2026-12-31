import { useState } from 'react';
import { PersonStanding } from 'lucide-react';
import { useMezcla, type Pista } from './useMezcla';

const son = (n: string) => `/sounds/guias/${n}.mp3`;
const POP = son('boda-pop'), GENTE = son('boda-charla');
const BIEN: Pista[] = [{ id: 'pop', src: POP, volumen: 0.9 }, { id: 'gente', src: GENTE, volumen: 0.25 }];
/** Los que siguen bailando son un dibujo, no un dato. */
const FALLOS: { que: string; bailan: number; pasa: string; pregunta: string; pistas: Pista[] }[] = [
  { que: 'Trae los altavoces de su casa', bailan: 9, pasa: 'Se oye la voz y poco más. Sin graves no baila nadie.', pregunta: '¿Qué altavoces traes y para cuánta gente dan?',
    pistas: [{ id: 'pop', src: POP, volumen: 0.5, filtro: { tipo: 'highpass', hz: 1400 } }, { id: 'gente', src: GENTE, volumen: 0.7 }] },
  { que: 'Se le rompe el portátil', bailan: 2, pasa: 'Silencio a la una y media. Tu cuñado ya está buscando un cable.', pregunta: 'Si se te rompe algo a mitad de la fiesta, ¿con qué sigues?',
    pistas: [{ id: 'fiasco', src: son('boda-fiasco'), volumen: 1 }] },
  { que: 'La finca tiene límite de ruido', bailan: 6, pasa: 'A las doce le piden que baje. Se oyen más los zapatos que la canción.', pregunta: 'A la finca: ¿hasta qué hora y con cuánto volumen?',
    pistas: [{ id: 'pop', src: POP, volumen: 0.14, filtro: { tipo: 'lowpass', hz: 700 } }, { id: 'gente', src: GENTE, volumen: 0.9 }] },
  { que: 'Pone lo que le gusta a él', bailan: 4, pasa: 'Tecno a 140 golpes por minuto. Quedan dos primos y el fotógrafo.', pregunta: '¿Me mandas una hora grabada en otra boda?',
    pistas: [{ id: 'tecno', src: son('techno-140'), volumen: 0.8 }] },
  { que: 'Se pone malo y no hay papel', bailan: 0, pasa: 'Un mensaje el sábado por la mañana. Y nadie obligado a mandar a otro.', pregunta: 'Si no puedes venir, ¿quién viene? Y que lo ponga el contrato.',
    pistas: [{ id: 'mesa', src: son('comedor-lleno'), volumen: 0.7 }] },
];
const GENTE_TOTAL = 36;

/** La pista llena, y cinco maneras de vaciarla. Cada una con la pregunta que la habría evitado. */
export default function EstropeaLaBoda({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena } = useMezcla(articulo, 'estropea_boda');
  const [fallo, setFallo] = useState<number | null>(null);
  const [vistos, setVistos] = useState<number[]>([]);
  const f = fallo === null ? null : FALLOS[fallo];
  const bailan = !suena && !f ? 0 : f ? f.bailan : GENTE_TOTAL;
  const romper = (i: number) => { setFallo(i); setVistos(v => (v.includes(i) ? v : [...v, i])); void poner(FALLOS[i].pistas); };
  const arreglar = () => { setFallo(null); void poner(BIEN); };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#9F1239', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-40 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#4C0519' }}>
          <img src="/images/blog/guias/errores-baile.jpg" alt="Una pareja de novios baila cogida de la mano" className="absolute inset-0 w-full h-full object-cover motion-safe:transition-[filter] duration-700" style={{ filter: bailan === GENTE_TOTAL ? 'none' : 'grayscale(1) brightness(.5)' }} />
          <div className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-10" style={{ background: 'linear-gradient(transparent, rgba(76,5,25,.92))' }}>
            <p className="text-lg sm:text-2xl font-black mb-1">{bailan === GENTE_TOTAL ? 'Pista llena' : bailan === 0 ? 'No baila nadie' : `Quedan ${bailan} bailando`}</p>
            <div className="grid grid-cols-[repeat(18,minmax(0,1fr))]" aria-hidden="true">{Array.from({ length: GENTE_TOTAL }, (_, i) => (
              <PersonStanding key={i} strokeWidth={2.4} className="w-full h-auto max-h-9 motion-safe:transition-all duration-500" style={{ color: (i * 7) % GENTE_TOTAL < bailan ? '#FFD84D' : 'rgba(255,255,255,.18)', transform: (i * 7) % GENTE_TOTAL < bailan ? 'none' : 'translateY(5px)' }} />))}</div>
          </div>
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-10 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Estropea la boda</h2>
          {!suena && !f
            ? <><p className="text-lg sm:text-xl leading-snug mt-2">Pon la fiesta, rómpela y escucha cómo se vacía.</p>
              <div><button type="button" onClick={arreglar} className="mt-5 px-7 py-3.5 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Que empiece el baile</button></div></>
            : <>
              {/* Lo que pasa va encima de los botones: en el móvil se tiene que ver junto a la pista. */}
              <div className="min-h-[9.5rem] mt-2" aria-live="polite">{f
                ? <><p className="text-base sm:text-xl font-bold leading-snug">{f.pasa}</p><p className="text-sm sm:text-base mt-2">Se evitaba preguntando:</p><p className="text-lg sm:text-2xl font-black leading-snug" style={{ color: '#FFD84D' }}>{f.pregunta}</p></>
                : <p className="text-lg sm:text-2xl font-black leading-snug" style={{ color: '#FFD84D' }}>{vistos.length === FALLOS.length ? 'Cinco preguntas. Mándalas hoy y ya tienes media boda arreglada.' : 'Así suena cuando todo va bien. Ahora elige un fallo.'}</p>}</div>
              <div className="grid gap-1.5 my-3">{FALLOS.map((x, i) => (
                <button key={x.que} type="button" aria-pressed={fallo === i} onClick={() => romper(i)} className="px-4 py-2.5 text-left text-base sm:text-lg font-black" style={{ background: fallo === i ? '#fff' : 'rgba(255,255,255,.14)', color: fallo === i ? '#161412' : '#fff' }}>{x.que}</button>))}</div>
              <div className="flex flex-wrap gap-3">
                {f && <button type="button" onClick={arreglar} className="px-6 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>Arreglarlo</button>}
                <button type="button" onClick={() => { callar(); setFallo(null); }} className="px-6 py-3 text-lg font-black" style={{ border: '3px solid #fff' }}>Silencio</button>
              </div>
            </>}
          <p className="text-xs leading-relaxed mt-5">La gente de la pista es un dibujo, no un estudio. Sonidos de Freesound (CC0): <a className="underline" href="https://freesound.org/s/686777/" target="_blank" rel="noopener noreferrer">pop</a>, <a className="underline" href="https://freesound.org/s/570862/" target="_blank" rel="noopener noreferrer">tecno</a>, <a className="underline" href="https://freesound.org/s/619007/" target="_blank" rel="noopener noreferrer">decepción</a> y ambientes de sala. Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:11_(Unsplash).jpg" target="_blank" rel="noopener noreferrer">Alvin Mahmudov</a>, CC0.</p>
        </div>
      </div>
    </section>
  );
}
