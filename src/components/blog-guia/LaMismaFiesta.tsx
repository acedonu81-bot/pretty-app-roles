import { useState } from 'react';
import { BARRA_LIBRE, FIN_DE_SEMANA, SALA_PRIVADA, salaPara } from '@/data/preciosLocales';
import { euros } from '@/data/tarifasDj';
import { useMezcla } from './useMezcla';

const enlace = (url: string, texto: string) => <a className="underline" href={url} target="_blank" rel="noopener noreferrer">{texto}</a>;
const barata = BARRA_LIBRE[0].precio, cara = BARRA_LIBRE[BARRA_LIBRE.length - 1].precio;
const PLANES = [
  { id: 'sala', nombre: 'Una sala entera', foto: 'locales-sala', audio: 'club-fuera', desde: (n: number) => salaPara(n), hasta: undefined,
    frase: 'Solo entráis vosotros. Ponéis la música que queréis y nadie os pide que bajéis la voz. La bebida, pregúntala.' },
  { id: 'bar', nombre: 'Un rincón en un bar', foto: 'locales-bar', audio: 'terraza-bar', desde: (n: number) => n * barata, hasta: (n: number) => n * cara,
    frase: 'Dos horas de cerveza, vino y refrescos. Compartís el bar con más gente y la música la elige la casa.' },
  { id: 'finca', nombre: 'Un fin de semana fuera', foto: 'locales-finca', audio: 'grillos', desde: (n: number) => n * FIN_DE_SEMANA.precio, hasta: undefined,
    frase: 'Aquí no hay hora de cierre ni taxi de vuelta. A cambio, hay que ponerse de acuerdo dos días seguidos.' },
];

/** Mueves cuántos sois y ves lo que cuesta la misma fiesta en tres sitios, con lo que publican los locales. Cada uno suena distinto. */
export default function LaMismaFiesta({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena } = useMezcla(articulo, 'misma_fiesta');
  const [n, setN] = useState(25);
  const [i, setI] = useState(0);
  const p = PLANES[i];
  const total = p.desde(n), tope = p.hasta?.(n);
  const elige = (k: number) => { setI(k); void poner([{ id: 'sitio', src: `/sounds/guias/${PLANES[k].audio}.mp3`, volumen: 0.8 }]); };
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#0F4C5C', color: '#fff' }}>
      <div className="grid lg:grid-cols-2 lg:min-h-[40rem]">
        <div className="relative h-48 sm:h-96 lg:h-auto overflow-hidden">
          {PLANES.map((x, k) => <img key={x.id} src={`/images/blog/guias/${x.foto}.jpg`} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover motion-safe:transition-opacity duration-500" style={{ opacity: k === i ? 1 : 0 }} />)}
        </div>
        <div className="px-4 sm:px-8 lg:px-14 py-6 lg:py-12 flex flex-col justify-center lg:max-w-[42rem]">
          <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">La misma fiesta, en tres sitios</h2>
          <label className="block mt-4 text-lg sm:text-xl font-bold">Sois {n}
            <input type="range" min={10} max={60} value={n} onChange={e => setN(Number(e.target.value))} aria-valuetext={`${n} personas`} className="block w-full h-10 accent-[#FFD84D]" /></label>
          <div className="grid grid-cols-3" role="group" aria-label="Dónde">{PLANES.map((x, k) => (
            <button key={x.id} type="button" aria-pressed={k === i} onClick={() => elige(k)} className="px-2 py-3 text-sm sm:text-lg font-black leading-tight" style={{ background: k === i ? '#FFD84D' : 'rgba(255,255,255,.14)', color: k === i ? '#161412' : '#fff' }}>{x.nombre}</button>))}</div>
          <p className="text-4xl sm:text-7xl font-black tabular-nums mt-5" style={{ color: '#FFD84D' }}>{tope ? `${euros(total)}-${euros(tope)} €` : `${euros(total)} €`}</p>
          <p className="text-lg sm:text-xl font-bold">{tope ? `de ${barata} a ${cara} € por cabeza` : `${i === 0 ? 'desde, ' : ''}${euros(Math.round(total / n))} € por cabeza`}</p>
          <p className="text-lg leading-snug mt-2 min-h-[5.5rem]" aria-live="polite">{p.frase}</p>
          {suena && <div><button type="button" onClick={callar} className="px-5 py-3 text-base font-black" style={{ border: '3px solid #fff' }}>Silencio</button></div>}
          <p className="text-xs leading-relaxed mt-5">
            Lo que publican en su web, leído el 31 de diciembre de 2026: salas de {enlace(SALA_PRIVADA.url, 'Privados Madrid')}, en Leganés; barra libre de {BARRA_LIBRE.map((b, k) => <span key={b.bar}>{k ? (k === 2 ? ' y ' : ', ') : ''}{enlace(b.url, b.bar)}</span>)}; y plan de fin de semana del {enlace(FIN_DE_SEMANA.url, 'Poblado Medieval')}, en Salamanca. Las fotos ({enlace('https://burst.shopify.com/photos/new-years-party-in-full-swing', 'Burst')}) no son de esos locales. Sonidos de {enlace('https://freesound.org/s/178016/', 'LampEight')}, {enlace('https://freesound.org/s/629833/', 'kyles')} y {enlace('https://freesound.org/s/522299/', 'Defelozedd94')} (CC0).
          </p>
        </div>
      </div>
    </section>
  );
}
