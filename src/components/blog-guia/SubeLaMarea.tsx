import { useState } from 'react';
import { Clock } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
/** Bajamar en minutos. Cada día la marea llega unos 50 minutos más tarde: en una semana se da la vuelta. */
const DIAS = [{ que: 'Este sábado', baja: 850 }, { que: 'El siguiente', baja: 1200 }];
const FILAS = [14, 19, 24, 29, 34], SUBE = 33;
const hhmm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const agua = (min: number, baja: number) => (1 - Math.cos((min - baja) / 745 * Math.PI * 2)) / 2;

/** Una boda en la playa vista desde arriba: la hora mueve la marea y el agua se lleva las sillas. */
export default function SubeLaMarea({ articulo }: { articulo: string }) {
  const { zona, sonar, medir } = useSonidos(articulo, 'sube_marea');
  const [hora, setHora] = useState(840);
  const [dia, setDia] = useState(0);
  const a = agua(hora, DIAS[dia].baja), orilla = 46 - a * SUBE;
  const mojadas = FILAS.filter(y => y > orilla + 1).length;
  const mueve = (h: number, d = dia) => { medir(); if (FILAS.filter(y => y > 47 - agua(h, DIAS[d].baja) * SUBE).length > mojadas) sonar('/sounds/guias/olas-playa.mp3'); setHora(h); setDia(d); };
  const dice = mojadas === 5 ? ['Boda submarina', 'El cura, el DJ y las cinco filas en remojo.'] : mojadas > 1 ? [`${mojadas} filas con los pies en el agua`, 'Y el cable del altavoz, también. Aquí se acaba la ceremonia.']
    : mojadas ? ['Se moja la última fila', 'Todavía se salva, pero la siguiente ola ya es de la pareja.'] : a > .45 ? ['Todos secos, por poco', 'Queda arena, aunque está subiendo. Acabad en media hora.'] : ['Sobra playa', hora > 1140 ? 'A esta hora y con esta luz. Es el día bueno.' : 'Buen momento para la marea. Para el sol y los tacones, regular.'];
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#0E6070" titulo="¿A qué hora sube la marea?" pegada
      figura={
        <div className="relative w-full overflow-hidden h-60 sm:h-[30rem] lg:h-[42rem]" role="img" aria-label={`Playa vista desde arriba con cinco filas de sillas. El agua cubre ${mojadas}`}>
          <div className="absolute inset-x-0 top-0" style={{ aspectRatio: '1100 / 1045', minHeight: '100%' }}>
            <img src="/images/blog/guias/djcad-playa.jpg" alt="" className="absolute inset-0 w-full h-full" />
            {FILAS.map(y => <div key={y} className="absolute left-1/2 -translate-x-1/2 flex justify-center gap-[9%] w-[62%]" style={{ top: `${y}%` }}>
              {[0, 1].map(l => <span key={l} className="flex gap-[6%] flex-1">{[0, 1, 2, 3, 4].map(s => <i key={s} className="flex-1 aspect-square" style={{ background: '#fff', borderRadius: '22%', boxShadow: '0 3px 4px rgba(60,40,10,.55), inset 0 -4px 0 #E3D9C2' }} />)}</span>)}
            </div>)}
            <div className="absolute left-1/2 -translate-x-1/2 w-[7%] aspect-square rounded-full" style={{ top: '5%', background: '#FFD84D', boxShadow: '0 3px 5px rgba(60,40,10,.5)' }} />
            <div data-orilla={orilla.toFixed(0)} className="absolute left-0 w-full transition-[top] duration-500" style={{ top: `${42.6 - a * SUBE}%`, height: '57.4%' }}>
              <img src="/images/blog/guias/djcad-agua.webp" alt="" className="absolute inset-0 w-full h-full" />
              {/* Al subir queda hueco por debajo: la misma agua del revés, para que no se vea el corte. */}
              <img src="/images/blog/guias/djcad-agua.webp" alt="" className="absolute left-0 top-[99.5%] w-full h-full -scale-y-100" />
            </div>
          </div>
          <p className="absolute left-3 bottom-3 px-3 py-1 text-2xl sm:text-4xl font-black tabular-nums" style={am}>{hhmm(hora)}</p>
        </div>}
      creditos={<>Foto: {enlace('https://www.pexels.com/photo/top-view-photo-of-seaside-1630128/', 'Pexels')}, no es de Cádiz; las sillas y el movimiento del agua son nuestros. Las horas de marea son un ejemplo. En Cádiz el agua puede subir cerca de tres metros, según {enlace('https://es.windfinder.com/tide/cadiz_boya', 'Windfinder')}. Olas de {enlace('https://freesound.org/people/amholma/sounds/376795/', 'amholma')} en Freesound (CC0).</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Las cinco filas ya están puestas. Mueve la hora de la ceremonia.</p>
      <div className="flex gap-2 mt-4" role="group" aria-label="Día de la boda">
        {DIAS.map((d, i) => <button key={d.que} type="button" aria-pressed={dia === i} onClick={() => mueve(hora, i)} className="px-4 py-3 text-base sm:text-lg font-black" style={dia === i ? am : { background: 'rgba(255,255,255,.18)', color: '#fff' }}>{d.que}</button>)}
      </div>
      <label htmlFor="hora-marea" className="flex items-center gap-2 mt-4 text-base font-black"><Clock aria-hidden /> Hora de la boda</label>
      <input id="hora-marea" type="range" min={780} max={1260} step={10} value={hora} onChange={e => mueve(+e.target.value)} aria-valuetext={`${hhmm(hora)}, ${dice[0]}`} className="w-full h-10 accent-[#FFD84D]" />
      <div aria-live="polite" className="min-h-[9rem] mt-2">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{dice[0]}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice[1]}</p>
        {hora > 1140 && <p className="text-lg leading-snug font-bold mt-2">{dia ? 'Hace una semana, a esta misma hora, aquí había agua.' : 'Prueba la misma hora el sábado siguiente.'}</p>}
      </div>
    </MarcoLibre>
  );
}
