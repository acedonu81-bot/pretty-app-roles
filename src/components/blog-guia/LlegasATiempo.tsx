import { useState } from 'react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

/** Meses de antelación orientativos para una boda en sábado de mayo a octubre. */
const LLAMAS: { quien: string; justo: number; tranquilo: number; libre: string; ultima: string; tarde: string }[] = [
  { quien: 'La finca', justo: 9, tranquilo: 14, libre: 'Tengo ese sábado y el siguiente. ¿Os lo enseño?', ultima: 'Ese no. Me queda un viernes, y porque se ha caído una.', tarde: 'De este año no me queda ninguno. ¿Miramos el que viene?' },
  { quien: 'Fotógrafo', justo: 6, tranquilo: 11, libre: 'Libre. Os mando dos bodas enteras para que las veáis.', ultima: 'Me ha preguntado otra pareja esta mañana. Decidme algo pronto.', tarde: 'Lo tengo desde hace un año. Os paso a una compañera.' },
  { quien: 'DJ', justo: 3, tranquilo: 8, libre: 'Ese día lo tengo. Contadme qué os gusta y qué no.', ultima: 'Lo tengo libre, pero solo ese. Si os cuadra, lo cerramos.', tarde: 'Estoy en otra boda, a cuarenta kilómetros. Prueba con más gente a la vez.' },
  { quien: 'Catering', justo: 5, tranquilo: 10, libre: 'Perfecto. Hacemos una prueba de menú cuando queráis.', ultima: 'Puedo, pero la prueba del menú tiene que ser este mes.', tarde: 'Ese día hago dos. Una tercera no me atrevo.' },
  { quien: 'Maquillaje', justo: 2, tranquilo: 5, libre: 'Apuntada. La prueba, un mes antes.', ultima: 'Puedo si es a primera hora. A las ocho en tu casa.', tarde: 'Ese sábado tengo a tres novias. No llego a la cuarta.' },
  { quien: 'Camareros', justo: 1, tranquilo: 2, libre: 'De sobra. Llámame cuando sepáis cuántos sois.', ultima: 'Me das los números esta semana y te junto el equipo.', tarde: 'Con días de margen te busco gente, pero no elijo mucho.' },
];

/** Pones los meses que faltan y llamas a cada uno: contestan según lo tarde que vayas. */
export default function LlegasATiempo({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'llegas_a_tiempo');
  const [meses, setMeses] = useState(7);
  const [quien, setQuien] = useState<number | null>(null);
  const estado = (l: typeof LLAMAS[number]) => (meses >= l.tranquilo ? 0 : meses >= l.justo ? 1 : 2);
  const l = quien === null ? null : LLAMAS[quien];
  const tardes = LLAMAS.filter(x => estado(x) === 2).length;
  return (
    <MarcoPieza zona={zona} color="#5B21B6" foto="antelacion-3" alt="Una pareja de novios se abraza un momento, apartada de los invitados" titulo="Llama, a ver qué dicen"
      sobre={l && <p key={`${quien}-${meses}`} className="absolute left-3 right-8 bottom-3 sm:left-6 sm:bottom-6 sm:right-20 rounded-2xl rounded-bl-none px-4 py-3 text-base sm:text-xl font-bold" style={{ background: '#fff', color: '#161412' }}>{[l.libre, l.ultima, l.tarde][estado(l)]}</p>}
      creditos={<>Las respuestas son inventadas y los plazos, orientativos, para un sábado de mayo a octubre. En enero te cogen el teléfono a la primera. Cámara grabada por Robo9418 y móvil vibrando, en Freesound (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/bride-and-groom-taking-a-moment" target="_blank" rel="noopener noreferrer">Burst</a>.</>}>
      <label className="block mt-4 text-lg font-black">Faltan {meses} {meses === 1 ? 'mes' : 'meses'} para la boda
        <input type="range" min={1} max={18} value={meses} onChange={e => setMeses(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
      <div className="grid grid-cols-2 gap-2 mt-3">{LLAMAS.map((x, i) => { const e = estado(x); return (
        <button key={x.quien} type="button" aria-pressed={quien === i} onClick={() => { setQuien(i); sonar(x.quien === 'Fotógrafo' ? '/sounds/guias/camara.mp3' : '/sounds/guias/movil-vibra.mp3'); }} className="text-left px-4 py-2.5 text-base sm:text-lg font-black" style={quien === i ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.6)' }}>{x.quien}
          <span className="block text-sm font-bold" style={{ color: quien === i ? undefined : ['#BBF7D0', '#FFD84D', '#FECACA'][e] }}>{['Vas de sobra', 'Llama hoy', 'Vas tarde'][e]}</span></button>); })}</div>
      <p className="text-lg sm:text-xl leading-snug mt-4 min-h-[5rem]" aria-live="polite">{l ? <><b>{l.quien}:</b> «{[l.libre, l.ultima, l.tarde][estado(l)]}»</> : tardes === 0 ? 'No vas tarde con nadie. Toca un nombre y te contesta.' : `Vas tarde con ${tardes === 1 ? 'uno' : tardes}. Toca un nombre y te contesta.`}</p>
    </MarcoPieza>
  );
}
