import { useState } from 'react';
import { Check, Plus, RotateCcw } from 'lucide-react';
import { DIECIOCHO, MARGEN, TEMAS_ARROZ } from '@/data/temasArroz';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const canciones = (n: number) => (n === 1 ? '1 canción' : `${n} canciones`);

/** El arroz ya está dentro: eliges canciones hasta que sumen lo que tarda. */
export default function DieciochoMinutos({ articulo }: { articulo: string }) {
  const { zona, sonar, callar } = useSonidos(articulo, 'dieciocho_minutos');
  const [van, setVan] = useState<number[]>([]);
  const s = van.reduce((a, i) => a + TEMAS_ARROZ[i].s, 0), falta = DIECIOCHO - s;
  const punto = Math.abs(falta) <= MARGEN, pasado = falta < -MARGEN;
  const toca = (i: number) => { const n = van.includes(i) ? van.filter(x => x !== i) : [...van, i]; setVan(n); if (!n.length) callar(); else if (!van.length) sonar('/sounds/guias/sofrito.mp3', { bucle: true }); };
  return (
    <MarcoPieza zona={zona} color="#B45309" foto={punto ? 'djval-arroz' : 'djval-sofrito'} alt={punto ? 'Una paella con pollo y judías, recién hecha, vista desde arriba' : 'Una paella con el sofrito al fuego'} pos={punto ? '48% 50%' : '55% 70%'} titulo="Dieciocho minutos de arroz"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-3xl sm:text-5xl tabular-nums" style={{ background: pasado ? '#FCA5A5' : '#FFD84D', color: '#161412' }}>{reloj(s)}</p>}
      creditos={<>Duraciones de Apple Music: {TEMAS_ARROZ.map((t, i) => <span key={t.t}>{i ? ', ' : ''}{enlace(t.url, t.t)}</span>)}. Un arroz tarda entre 16 y 20 minutos según el grano; aquí van 18. Sartén de {enlace('https://freesound.org/people/GoatsheadCastle/sounds/741620/', 'GoatsheadCastle')}, en Freesound (CC0). Fotos: {enlace('https://www.pexels.com/photo/18115910/', 'Pexels')} y {enlace('https://www.pexels.com/photo/top-view-of-paella-24906297/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Acaban de echar el arroz y nadie lo puede parar. Elige canciones hasta llegar a 18 minutos justos.</p>
      <p className="flex justify-between text-lg font-black mt-5 tabular-nums"><span>{punto ? 'En su punto' : pasado ? `Pasado ${reloj(-falta)}` : `Faltan ${reloj(falta)}`}</span><span>{reloj(s)} de 18:00</span></p>
      <div className="h-4 mt-2 relative" style={{ background: 'rgba(255,255,255,.25)' }} aria-hidden><div className="h-full transition-[width] duration-500" style={{ width: `${Math.min(100, (s / 1320) * 100)}%`, background: pasado ? '#FCA5A5' : '#FFD84D' }} /><span className="absolute -top-1.5 h-7 w-1 bg-white" style={{ left: `${(DIECIOCHO / 1320) * 100}%` }} /></div>
      <div className="grid sm:grid-cols-2 gap-1.5 mt-5">
        {TEMAS_ARROZ.map((t, i) => { const si = van.includes(i); return (
          <button key={t.t} type="button" aria-pressed={si} onClick={() => toca(i)} className="flex items-center gap-2 px-3 py-2 text-left" style={si ? { background: '#FFD84D', color: '#161412' } : { background: 'rgba(0,0,0,.22)' }}>
            {si ? <Check aria-hidden size={18} className="shrink-0" /> : <Plus aria-hidden size={18} className="shrink-0" />}
            <span className="flex-1 min-w-0 leading-tight"><span className="block text-base font-black truncate">{t.t}</span><span className="block text-sm truncate">{t.de}</span></span>
            <span className="text-base font-bold tabular-nums">{reloj(t.s)}</span>
          </button>); })}
      </div>
      <div aria-live="polite" className="min-h-[7.5rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{!s ? 'El arroz está dentro' : punto ? 'A la mesa' : pasado ? 'Se pasa' : 'Todavía duro'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{!s ? 'Cinco canciones, más o menos. Cuáles, ya es cosa tuya.' : punto ? `${canciones(van.length)} justas. Así trabaja un DJ que habla con la cocina.` : pasado ? 'El arroz no espera a que acabe el estribillo. Quita una.' : falta < 170 ? 'No cabe otra entera. Cambia una por otra más larga.' : 'Si cortas ahora, cien personas mirando a la cocina.'}</p>
      </div>
      <div><button type="button" onClick={() => { setVan([]); callar(); }} className="flex items-center gap-2 px-4 py-2.5 text-base font-black" style={{ border: '2px solid #fff', visibility: s ? 'visible' : 'hidden' }}><RotateCcw aria-hidden /> Otro arroz</button></div>
    </MarcoPieza>
  );
}
