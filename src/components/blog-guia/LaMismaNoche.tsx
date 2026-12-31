import { useState } from 'react';
import { useMezcla, type Pista } from './useMezcla';

type Lado = 'boda' | 'sala';
const p = (n: string, volumen: number): Pista => ({ id: n, src: `/sounds/guias/${n}.mp3`, volumen });
const HORAS: { h: string; boda: string; sala: string; oye: Record<Lado, Pista[]> }[] = [
  { h: '18:00', boda: 'Prueba el micro de los votos y esconde los cables.', sala: 'Duerme la siesta.', oye: { boda: [p('grillos', 0.4)], sala: [] } },
  { h: '19:00', boda: 'Pone la entrada. La novia tarda y tiene que alargar la canción.', sala: 'Elige los temas de esta noche en su casa.', oye: { boda: [p('boda-piano', 0.9)], sala: [] } },
  { h: '20:00', boda: 'Cóctel en el jardín, con otro altavoz y otra música.', sala: 'Cena.', oye: { boda: [p('boda-piano', 0.45), p('boda-charla', 0.6)], sala: [] } },
  { h: '21:00', boda: 'Presenta a los novios por el micro y baja a volumen de conversación.', sala: 'Mete dos memorias en la mochila. Ese es todo su equipo.', oye: { boda: [p('comedor-lleno', 0.7), p('boda-piano', 0.15)], sala: [] } },
  { h: '22:00', boda: 'Vídeo de los amigos. El portátil no tiene la salida que toca.', sala: 'Llega. La cabina, los altavoces y las luces ya están puestos.', oye: { boda: [p('comedor-lleno', 0.9)], sala: [p('club-suave', 0.25)] } },
  { h: '23:00', boda: 'Habla el padre. Sube el micro, baja la música y vigila los pitidos.', sala: 'Abren puertas. Empieza flojo para que la gente pida algo.', oye: { boda: [p('copa', 0.9), p('comedor-lleno', 0.3)], sala: [p('club-suave', 0.5)] } },
  { h: '00:00', boda: 'Primer baile y, sin respirar, un pasodoble para los abuelos.', sala: 'Va subiendo. Nadie ha notado que han cambiado cinco canciones.', oye: { boda: [p('boda-baile', 0.7), p('boda-charla', 0.4)], sala: [p('club-suave', 0.9)] } },
  { h: '01:00', boda: 'Camela, ABBA y reguetón en un cuarto de hora. Y funciona.', sala: 'Un tema dura seis minutos y se mete dentro del siguiente.', oye: { boda: [p('boda-baile', 1), p('boda-charla', 0.4)], sala: [p('club-lleno', 0.8)] } },
  { h: '02:00', boda: 'Le piden una canción cada dos minutos. Sonríe a todos.', sala: 'Nadie le pide nada. Han venido a oír lo suyo.', oye: { boda: [p('boda-baile', 1), p('boda-charla', 0.7)], sala: [p('club-lleno', 1)] } },
  { h: '03:00', boda: 'La última. Y otra última. Y la de verdad.', sala: 'Sala llena. Este es su momento.', oye: { boda: [p('boda-baile', 1), p('boda-charla', 0.9)], sala: [p('club-lleno', 1)] } },
  { h: '04:00', boda: 'Desmonta altavoces, luces, mesa y micros.', sala: 'Sigue.', oye: { boda: [p('grillos', 0.6)], sala: [p('club-lleno', 1)] } },
  { h: '05:00', boda: 'Conduce la furgoneta a casa.', sala: 'Encienden las luces. Coge la mochila y se va.', oye: { boda: [p('grillos', 0.6)], sala: [p('sala-gente', 0.5)] } },
];
const LADOS: { id: Lado; nombre: string; foto: string; alt: string }[] = [
  { id: 'boda', nombre: 'DJ de boda', foto: 'bodaclub-boda', alt: 'Unos novios abrazados' },
  { id: 'sala', nombre: 'DJ de discoteca', foto: 'bodaclub-sala', alt: 'Una mesa de DJ frente a la pista de una discoteca' },
];

/** El mismo sábado en dos sitios. Mueves la hora y saltas de una noche a la otra. */
export default function LaMismaNoche({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena } = useMezcla(articulo, 'misma_noche');
  const [hora, setHora] = useState(1);
  const [lado, setLado] = useState<Lado>('boda');
  const ahora = HORAS[hora];
  const cambia = (h: number, l: Lado, oir = suena) => { setHora(h); setLado(l); if (oir) void poner(HORAS[h].oye[l]); };
  return (
    <section ref={zona} aria-labelledby="pieza" className="py-8 lg:py-12" style={{ background: '#1E3A8A', color: '#fff' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="pieza" className="text-3xl sm:text-6xl font-black leading-tight">El mismo sábado</h2>
        <p className="text-lg sm:text-xl leading-snug mt-2">Mueve la hora. Toca una foto para oír esa noche.</p>
        <label className="block mt-4"><span className="block text-5xl sm:text-7xl font-black tabular-nums leading-none" style={{ color: '#FFD84D' }}>{ahora.h}</span>
          <span className="sr-only">Hora de la noche</span>
          <input type="range" min={0} max={HORAS.length - 1} value={hora} aria-valuetext={ahora.h} onChange={e => cambia(Number(e.target.value), lado)} className="block w-full h-10 accent-[#FFD84D]" /></label>
        <div className="grid grid-cols-2 gap-2 sm:gap-4 mt-2">{LADOS.map(l => (
          <button key={l.id} type="button" aria-pressed={suena && lado === l.id} aria-label={`Oír al ${l.nombre}`} onClick={() => (suena && lado === l.id ? callar() : cambia(hora, l.id, true))} className="relative block overflow-hidden text-left align-top h-[19rem] sm:h-[26rem]" style={{ outline: suena && lado === l.id ? '5px solid #FFD84D' : 'none', outlineOffset: '-5px' }}>
            <img src={`/images/blog/guias/${l.foto}.jpg`} alt={l.alt} className="absolute inset-0 w-full h-full object-cover motion-safe:transition-[filter] duration-500" style={{ filter: suena && lado !== l.id ? 'brightness(.35)' : 'brightness(.55)' }} />
            <span className="absolute top-0 left-0 px-3 py-1.5 text-sm sm:text-xl font-black" style={{ background: '#FFD84D', color: '#161412' }}>{l.nombre}</span>
            <span className="absolute inset-x-3 sm:inset-x-6 bottom-3 sm:bottom-6 text-lg sm:text-3xl font-black leading-tight">{ahora[l.id]}</span>
          </button>))}</div>
        <p className="text-lg font-bold mt-3 min-h-[1.75rem]" aria-live="polite">{suena ? (ahora.oye[lado].length ? '' : 'Aquí todavía no suena nada. Prueba más tarde.') : ''}</p>
        {suena && <button type="button" onClick={callar} className="px-6 py-3 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>Silencio</button>}
        <p className="text-xs leading-relaxed mt-4">Una noche inventada con cosas que pasan. Fotos: Burst. Sonidos de Freesound (CC0): <a className="underline" href="https://freesound.org/s/577844/" target="_blank" rel="noopener noreferrer">piano</a>, <a className="underline" href="https://freesound.org/s/671050/" target="_blank" rel="noopener noreferrer">baile de la boda</a>, <a className="underline" href="https://freesound.org/s/586848/" target="_blank" rel="noopener noreferrer">sala a primera hora</a>, <a className="underline" href="https://freesound.org/s/394803/" target="_blank" rel="noopener noreferrer">sala llena</a> y ambientes.</p>
      </div>
    </section>
  );
}
