import { useState } from 'react';
import { Beer, GlassWater, RotateCcw } from 'lucide-react';
import { BARRA, cuentaBarra } from '@/data/menusBoda';
import { euros } from '@/data/tarifasDj';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Vas sirviendo rondas a toda la boda y ves cuándo los tickets pasan a la barra libre. */
export default function BarraOTickets({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'barra_tickets');
  const [n, setN] = useState(100);
  const [copas, setCopas] = useState(0);
  const [canas, setCanas] = useState(0);
  const { libre, tickets } = cuentaBarra(n, copas, canas);
  const tope = Math.max(libre, tickets) * 1.05, pasa = tickets > libre;
  const ronda = (f: () => void) => { f(); sonar('/sounds/guias/copa-hielo.mp3'); };
  const barra = (nombre: string, v: number, fondo: string) => (
    <div>
      <p className="flex justify-between text-base font-bold"><span>{nombre}</span><span className="tabular-nums">{euros(Math.round(v))} €</span></p>
      <div className="h-7 mt-1" style={{ background: 'rgba(255,255,255,.18)' }}><div className="h-full transition-[width] duration-500" style={{ width: `${(v / tope) * 100}%`, background: fondo }} /></div>
    </div>);
  return (
    <MarcoPieza zona={zona} color="#1E3A8A" foto="catbod-2" alt="Sirven tónica en una copa de balón con hielo y pomelo" pos="50% 45%" titulo="¿Barra libre o tickets?"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{copas + canas === 1 ? '1 ronda' : `${copas + canas} rondas`}</p>}
      creditos={<>Precios de {enlace(BARRA.url, 'un hotel de Pinto, Madrid, folleto de 2027')}, IVA incluido: barra libre de {BARRA.horas} horas a {BARRA.libre2h} € por persona. Tickets comprados 15 días antes, en tacos de {BARRA.taco}: combinado a {BARRA.combinado} € y cerveza o refresco a 2,50 €. Hielo de {enlace('https://freesound.org/people/ericlichtenberg/sounds/432349/', 'ericlichtenberg')}, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/bartender-pouring-drink-14344418/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Son las dos horas de después del banquete. Sirve rondas a toda la boda y mira cuál de las dos cuentas gana.</p>
      <label className="flex justify-between text-base font-bold mt-5" htmlFor="bt-n"><span>Invitados</span><span className="tabular-nums">{n} adultos</span></label>
      <input id="bt-n" type="range" min={30} max={200} step={10} value={n} aria-valuetext={`${n} adultos`} onChange={e => setN(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" disabled={copas >= 6} onClick={() => ronda(() => setCopas(copas + 1))} className="flex items-center gap-2 px-5 py-3 text-base font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}><GlassWater aria-hidden /> Ronda de copas</button>
        <button type="button" disabled={canas >= 6} onClick={() => ronda(() => setCanas(canas + 1))} className="flex items-center gap-2 px-5 py-3 text-base font-black disabled:opacity-50" style={{ background: '#fff', color: '#161412' }}><Beer aria-hidden /> Ronda de cañas</button>
        <button type="button" onClick={() => { setCopas(0); setCanas(0); }} aria-label="Empezar de cero" className="px-3 py-3" style={{ visibility: copas + canas ? 'visible' : 'hidden' }}><RotateCcw aria-hidden /></button>
      </div>
      <div className="space-y-3 mt-5">{barra('Barra libre', libre, '#93C5FD')}{barra('Tickets', tickets, pasa ? '#FCA5A5' : '#FFD84D')}</div>
      <div aria-live="polite" className="min-h-[8rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{!(copas + canas) ? 'Todavía no ha bebido nadie' : pasa ? `La barra libre ahorra ${euros(Math.round(tickets - libre))} €` : tickets === libre ? 'Empate' : `Los tickets ahorran ${euros(Math.round(libre - tickets))} €`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{!(copas + canas) ? 'La barra libre se paga igual, beban o no.' : pasa ? 'Con tres copas por cabeza ya compensa. En una boda joven y de tarde, seguramente llegan.' : 'Con gente mayor, muchos coches o una comida que acaba pronto, los tickets suelen quedarse aquí.'}</p>
      </div>
    </MarcoPieza>
  );
}
