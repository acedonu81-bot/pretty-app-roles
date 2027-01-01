import { useEffect, useRef, useState } from 'react';
import { Music, RefreshCw, Square } from 'lucide-react';
import { ORDEN_CANTO, VERSOS, silabas } from '@/data/coplaJota';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const RONDALLA = '/sounds/guias/rondalla-cilindro.mp3', TROZO = 4.6;
const ORDINAL = ['primer', 'segundo', 'tercer', 'cuarto'];

/** Copla de jota para unos novios: cuatro versos de ocho sílabas y rima en el segundo y el cuarto. */
export default function EscribeLaCopla({ articulo }: { articulo: string }) {
  const { zona, sonar, callar, medir } = useSonidos(articulo, 'escribe_copla');
  const [elige, setElige] = useState([0, 0, 0, 0]);
  const [canta, setCanta] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (canta === null) return;
    const id = setInterval(() => {
      const a = audio.current;
      if (!a || a.paused || a.ended) { setCanta(null); return; }
      setCanta(Math.min(ORDEN_CANTO.length - 1, Math.floor(a.currentTime / TROZO)));
    }, 200);
    return () => clearInterval(id);
  }, [canta]);

  const versos = elige.map((n, i) => VERSOS[i][n]);
  const malo = versos.findIndex(v => silabas(v) !== 8);
  const rima = versos[1].rima === versos[3].rima;
  const lista = malo < 0 && rima;
  const cambia = (i: number) => { medir(); callar(); setCanta(null); setElige(elige.map((n, j) => (j === i ? (n + 1) % 3 : n))); };
  const toca = () => { audio.current = sonar(RONDALLA); setCanta(0); };
  const dif = malo < 0 ? 0 : silabas(versos[malo]) - 8;
  const mal = Math.abs(dif) === 1 ? 'una sílaba' : `${Math.abs(dif)} sílabas`;
  return (
    <MarcoPieza zona={zona} color="#8A1538" foto="djzar-jota" alt="Un grupo baila la jota con los brazos en alto sobre un escenario al aire libre" pos="60% 60%" titulo="Escribe una jota para los novios"
      creditos={<>Rondalla grabada en un {enlace('https://commons.wikimedia.org/wiki/File:Rondalla_jota_aragonesa_-_restaurado.wav', 'cilindro de cera')} de la Sociedad Fonográfica Española, del Museo de Historia de la Telecomunicación Vicente Miralles Segarra (CC BY-SA 4.0, recortada). El reparto de versos, en {enlace('https://es.wikipedia.org/wiki/Jota_aragonesa', 'Wikipedia')}. Foto: {enlace('https://commons.wikimedia.org/wiki/File:Baile_de_Jota_aragonesa.jpg', 'Azahara00')} (CC BY-SA 4.0), en Huesca.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Cuatro versos de ocho sílabas. El segundo y el cuarto, con rima. Toca un verso para cambiarlo.</p>
      <div className="grid gap-2 mt-5">
        {versos.map((v, i) => {
          const n = silabas(v), ahora = canta !== null && ORDEN_CANTO[canta] === i;
          return (
            <button key={i} type="button" onClick={() => cambia(i)} aria-label={`Cambiar el ${ORDINAL[i]} verso: ${v.texto}, ${n} sílabas`} className="flex items-center gap-3 text-left px-3 py-3 min-h-[3.75rem]" style={{ background: ahora ? '#FFD84D' : '#fff', color: '#161412' }}>
              <span className="shrink-0 w-9 h-9 grid place-items-center text-lg font-black" style={{ background: n === 8 ? '#166534' : '#B91C1C', color: '#fff' }}>{n}</span>
              <span className="flex-1 text-lg sm:text-xl font-bold leading-tight">{v.texto}</span>
              <RefreshCw aria-hidden className="shrink-0 w-5 h-5" style={{ color: '#6b7280' }} />
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="min-h-[7rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{canta !== null ? `Frase ${canta + 1} de 7` : lista ? 'Esta se puede cantar' : malo >= 0 ? `Al ${ORDINAL[malo]} verso le ${dif > 0 ? (dif === 1 ? 'sobra' : 'sobran') : (dif === -1 ? 'falta' : 'faltan')} ${mal}` : 'No riman el segundo y el cuarto'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{canta !== null ? 'Cuatro versos se cantan en siete frases: se empieza por el segundo y se repiten el segundo, el cuarto y el primero.' : lista ? 'Dásela escrita a quien cante, con una semana para aprenderla.' : malo >= 0 ? 'Cantando se juntan vocales: «se ha» es una sola. Y si acaba en aguda, suma una.' : 'Vale con que coincidan las dos últimas vocales: jota y boda, mañana y hermana.'}</p>
      </div>
      {canta !== null
        ? <button type="button" onClick={() => { callar(); setCanta(null); }} className="self-start flex items-center gap-2 px-5 py-3 text-lg font-black" style={{ border: '2px solid #fff' }}><Square aria-hidden /> Parar</button>
        : <button type="button" onClick={toca} disabled={!lista} className="self-start flex items-center gap-2 px-5 py-3 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}><Music aria-hidden /> Que toque la rondalla</button>}
    </MarcoPieza>
  );
}
