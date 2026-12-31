import { useEffect, useState } from 'react';
import { useMezcla } from './useMezcla';

/** Segundo en que empieza a cantar en cada versión (medido en la grabación). */
const VERSIONES = { entera: { src: '/sounds/guias/ave-entera.mp3', voz: 14.6, nombre: 'Entera' }, corta: { src: '/sounds/guias/ave-corta.mp3', voz: 4, nombre: 'Recortada' } };
type Version = keyof typeof VERSIONES;
/** Andar despacio, a paso de novia. */
const PASO = 0.6;
const veredicto = (parte: number) => {
  if (parte >= 1) return 'Cuando empieza a cantar ya has llegado. Has entrado con el piano solo.';
  if (parte > 0.55) return 'Empieza a cantar cuando casi estás. Media canción para nadie.';
  if (parte > 0.3) return 'Empieza a mitad de camino. No está mal, pero se puede afinar.';
  return 'Dos pasos y entra la voz. Aquí es donde lloran.';
};

/** Una contralto real cantando el Ave María. Pones los metros del pasillo, andas y ves dónde te pilla la voz. */
export default function EntraLaVoz({ articulo }: { articulo: string }) {
  const { zona, poner, callar, segundos, suena } = useMezcla(articulo, 'entra_la_voz');
  const [metros, setMetros] = useState(15);
  const [version, setVersion] = useState<Version>('entera');
  const [t, setT] = useState(0);
  const v = VERSIONES[version];
  const tarda = metros / PASO;
  const parteVoz = Math.min(1, v.voz / tarda);
  const andado = Math.min(1, t / tarda);
  const canta = t >= v.voz;

  useEffect(() => {
    if (!suena) return;
    const id = setInterval(() => {
      const s = segundos();
      setT(s);
      if (s > Math.max(tarda, v.voz) + 6) callar();
    }, 100);
    return () => clearInterval(id);
  }, [suena, segundos, tarda, v.voz, callar]);
  const andar = () => { setT(0); void poner([{ id: 'voz', src: v.src, volumen: 1 }]); };
  const reinicia = () => { callar(); setT(0); };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#831843', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[42rem]">
        <div className="relative h-56 sm:h-96 lg:h-auto overflow-hidden" style={{ background: '#4A0D26' }}>
          <img src="/images/blog/guias/cantante-pasillo.jpg" alt="Una novia avanza con el ramo en las manos" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '50% 58%', transform: `scale(${(1 + andado * 0.5).toFixed(3)})`, filter: canta || !suena ? 'none' : 'brightness(.6)' }} />
          {t > 0 && <p className="absolute left-0 bottom-0 px-4 py-2 text-lg sm:text-2xl font-black" style={{ background: canta ? '#FFD84D' : '#161412', color: canta ? '#161412' : '#fff' }}>{canta ? 'Está cantando' : 'Solo el piano'}</p>}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">Que la voz entre contigo</h2>
          <p className="text-lg sm:text-xl leading-snug mt-2">Pon los metros de tu pasillo y echa a andar.</p>
          <label className="block mt-4 text-lg font-black">{metros} metros, {Math.round(tarda)} segundos andando despacio
            <input type="range" min={6} max={40} value={metros} onChange={e => { reinicia(); setMetros(Number(e.target.value)); }} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <p className="text-base font-bold mt-1 mb-2">La introducción del piano</p>
          <div className="flex" role="group" aria-label="Introducción del piano">{(Object.keys(VERSIONES) as Version[]).map(x => (
            <button key={x} type="button" aria-pressed={version === x} onClick={() => { reinicia(); setVersion(x); }} className="flex-1 py-3 text-base sm:text-lg font-black" style={{ background: version === x ? '#FFD84D' : 'rgba(255,255,255,.14)', color: version === x ? '#161412' : '#fff' }}>{VERSIONES[x].nombre}, {Math.round(VERSIONES[x].voz)} s</button>))}</div>
          <div className="relative h-14 mt-5" role="img" aria-label={`La voz empieza cuando llevas el ${Math.round(parteVoz * 100)} % del pasillo`}>
            <div className="absolute inset-x-0 top-5 h-3" style={{ background: 'rgba(255,255,255,.22)' }} />
            <div className="absolute left-0 top-5 h-3" style={{ width: `${andado * 100}%`, background: '#fff' }} />
            <div className="absolute top-2 h-9 w-1.5" style={{ left: `calc(${parteVoz * 100}% - ${parteVoz * 6}px)`, background: '#FFD84D' }} />
            <div className="absolute top-3 h-7 w-7 rounded-full" style={{ left: `calc(${andado * 100}% - ${andado * 28}px)`, background: '#fff', border: '5px solid #831843' }} />
          </div>
          <p className="flex justify-between text-sm font-bold"><span>Puerta</span><span>La raya es la voz</span><span>Altar</span></p>
          <p className="text-lg sm:text-2xl font-black leading-snug mt-3 min-h-[5rem]" style={{ color: '#FFD84D' }} aria-live="polite">{canta || (!suena && t > 0) ? veredicto(parteVoz) : suena ? 'Un pie y luego el otro.' : ''}</p>
          <div><button type="button" onClick={() => (suena ? reinicia() : andar())} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>{suena ? 'Parar' : 'Echar a andar'}</button></div>
          <p className="text-xs leading-relaxed mt-5">Suena el «Ave María» de Bach y Gounod en una <a className="underline" href="https://commons.wikimedia.org/wiki/File:Bach-Gounod_-_Ave_Maria_(Beal,_Campbell).flac" target="_blank" rel="noopener noreferrer">grabación antigua de Beal y Campbell</a> (dominio público). Contamos 60 centímetros por segundo. Foto: Burst.</p>
        </div>
      </div>
    </section>
  );
}
