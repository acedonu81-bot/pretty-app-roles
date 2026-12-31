import { useState } from 'react';
import { Brush, Heart, Sparkles, Sunset } from 'lucide-react';
import { MESES } from '@/data/climaBodas';
import { enHora, puestaDeSol } from '@/lib/puestaDeSol';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

/** Minutos de partida, nuestros: se dicen en la pieza. */
const NOVIA = 75, OTRA = 40, ANTES = 60, HASTA_EL_SOL = 60;
const IBIZA = { lat: 38.98, lon: 1.3 };
/** Cuánto se tarda con una o dos maquilladoras repartiéndose a la gente. */
const minutos = (otras: number, manos: number) => {
  if (manos === 1) return NOVIA + otras * OTRA;
  let mejor = Infinity;
  for (let k = 0; k <= otras; k++) mejor = Math.min(mejor, Math.max(NOVIA + k * OTRA, (otras - k) * OTRA));
  return mejor;
};
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** De la puesta de sol hacia atrás: a qué hora empieza la primera persona en la silla. */
export default function LaPrimeraBrocha({ articulo }: { articulo: string }) {
  const { zona, poner, callar, suena } = useMezcla(articulo, 'primera_brocha');
  const [mes, setMes] = useState(5);
  const [otras, setOtras] = useState(3);
  const [manos, setManos] = useState(1);
  const sol = puestaDeSol(new Date(Date.UTC(2027, mes, 15)), IBIZA.lat, IBIZA.lon);
  const ceremonia = sol - HASTA_EL_SOL, lista = ceremonia - ANTES, empieza = lista - minutos(otras, manos);
  const filas = [
    { Icon: Brush, hora: empieza, que: 'Primera brocha', fuerte: true }, { Icon: Sparkles, hora: lista, que: 'Lista y vestida' },
    { Icon: Heart, hora: ceremonia, que: 'Ceremonia' }, { Icon: Sunset, hora: sol, que: 'El sol toca el mar' },
  ];
  const dice = empieza < 11 * 60 ? 'Es empezar por la mañana y llegar cansada al «sí». Una segunda maquilladora te devuelve la comida.'
    : empieza < 13 * 60 + 30 ? 'Te pilla la hora de comer. Que alguien traiga algo que no manche y una pajita.'
      : empieza < 16 * 60 ? 'Da tiempo a dormir, bañarse y desayunar. Casi un día normal.'
        : 'La tarde es tuya. Pero no la apures en la playa: con la piel quemada no hay base que valga.';
  return (
    <MarcoPieza zona={zona} color="#0E7490" foto="maqibz-1" alt="Una novia con velo mira el mar con el sol muy bajo" pos="35% 40%" titulo="El sol manda en la brocha"
      sobre={<p className="absolute left-0 bottom-0 flex items-center gap-3 px-4 py-2 font-black tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}><Sunset /><span className="text-3xl sm:text-5xl">{enHora(sol)}</span></p>}
      creditos={<>Puesta de sol en Ibiza el día 15 de cada mes de 2027, calculada con la fórmula de la NOAA. Los tiempos son de partida y los ponemos nosotros: novia {NOVIA} minutos, cada persona más {OTRA}, una hora para vestirse y las fotos, y la ceremonia una hora antes del sol. Mar de Ibiza grabado por {enlace('https://freesound.org/people/helenicglauc/sounds/790987/', 'helenicglauc')}, en Freesound (CC BY 4.0). Foto: {enlace('https://www.pexels.com/photo/romantic-sunset-beach-wedding-portrait-34294442/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Si os casáis mirando al mar, la hora la pone el sol. Ve hacia atrás y sabrás a qué hora citar a la maquilladora.</p>
      <label className="flex justify-between text-base font-bold mt-4" htmlFor="ibz-mes"><span>Mes</span><span>{MESES[mes]}</span></label>
      <input id="ibz-mes" type="range" min={3} max={9} value={mes} aria-valuetext={MESES[mes]} onChange={e => setMes(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <label className="flex justify-between text-base font-bold mt-2" htmlFor="ibz-otras"><span>También se maquillan</span><span>{otras === 0 ? 'nadie más' : otras === 1 ? '1 persona' : `${otras} personas`}</span></label>
      <input id="ibz-otras" type="range" min={0} max={8} value={otras} aria-valuetext={`${otras} personas más`} onChange={e => setOtras(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="flex flex-wrap gap-1.5 mt-2">
        {[1, 2].map(n => <button key={n} type="button" aria-pressed={manos === n} onClick={() => setManos(n)} className="px-4 py-3 text-base font-black" style={manos === n ? { background: '#fff', color: '#161412' } : { background: '#155E75', color: '#fff' }}>{n === 1 ? 'Una maquilladora' : 'Dos'}</button>)}
        <button type="button" onClick={() => suena ? callar() : void poner([{ id: 'mar', src: '/sounds/guias/mar-ibiza.mp3', volumen: 0.8 }])} className="px-4 py-3 text-base font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? 'Callar el mar' : 'Oír el mar'}</button>
      </div>
      <ol className="mt-5" aria-live="polite">{filas.map(({ Icon, hora, que, fuerte }) => (
        <li key={que} className="flex items-center gap-4 py-1.5 font-black"><Icon size={22} aria-hidden className="shrink-0" style={{ color: '#FFD84D' }} /><span className={`tabular-nums w-24 ${fuerte ? 'text-4xl' : 'text-xl'}`} style={{ color: fuerte ? '#FFD84D' : '#fff' }}>{enHora(hora)}</span><span className={fuerte ? 'text-2xl pl-3' : 'text-lg pl-3'}>{que}</span></li>))}</ol>
      <p className="text-lg leading-snug font-bold mt-3 min-h-[5.5rem]">{dice}</p>
    </MarcoPieza>
  );
}
