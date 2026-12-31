import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { CDJ, CORDOBA, MESES, temperatura } from '@/data/climaBodas';
import { enHora, puestaDeSol } from '@/lib/puestaDeSol';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;

/** Eliges mes y hora del baile en Córdoba: temperatura media, si queda sol y si el equipo del DJ lo aguanta. */
export default function LaMesaAlSol({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'mesa_al_sol');
  const [mes, setMes] = useState(6);
  const [hora, setHora] = useState(17 * 60);
  const grados = Math.round(temperatura(CORDOBA.max[mes], CORDOBA.min[mes], hora));
  const puesta = puestaDeSol(new Date(Date.UTC(2027, mes, 15)), CORDOBA.lat, CORDOBA.lon);
  const sol = hora < puesta;
  const pasa = grados > CDJ.tope;
  useEffect(() => { if (suena) { volumen('guitarra', pasa ? 0 : 0.8); volumen('grillos', sol ? 0 : 0.35); } }, [pasa, sol, suena, volumen]);

  const dice = pasa ? 'Por encima de 35 el fabricante no lo garantiza. El reproductor puede pararse a mitad de canción, y tus tías, antes.'
    : sol && grados >= 26 ? 'El aire aún lo aguanta. La mesa al sol, no: el metal negro se pone mucho más caliente. Sombra para el DJ o no hay baile.'
      : sol && grados >= 17 ? 'Se está bien. Poned al DJ de espaldas al sol, que si le da en la pantalla pincha a ciegas.'
        : sol ? 'Hace fresco para bailar fuera. Aprovechad el sol para el cóctel y llevaos la fiesta dentro.'
          : grados >= 24 ? 'Ya no hay sol. Calor de noche de Córdoba, barra con hielo y pista llena.'
            : grados >= 16 ? 'La hora buena. El patio ha soltado el calor y nadie se quiere ir.'
              : 'De noche refresca mucho. Dentro, o con estufas y una chaqueta para la novia.';
  
  const color = pasa ? '#FCA5A5' : sol ? '#FFD84D' : '#C7D2FE';
  return (
    <MarcoPieza zona={zona} derecha color="#9F1239" foto="cordobadj-1" alt="Un DJ con gafas de sol pincha al aire libre en una azotea" pos="55% 40%" titulo="¿A qué hora sale la pista al patio?"
      sobre={<>
        <span aria-hidden className="absolute inset-0 transition-opacity duration-500" style={{ background: sol ? 'linear-gradient(180deg,#F59E0B,#DC2626)' : '#1E1B4B', mixBlendMode: sol ? 'soft-light' : 'multiply', opacity: sol ? Math.min(1, Math.max(0, (grados - 18) / 18)) : 0.75 }} />
        <p className="absolute left-0 bottom-0 flex items-center gap-3 px-4 py-2 font-black tabular-nums" style={{ background: color, color: '#161412' }}>{sol ? <Sun /> : <Moon />}<span className="text-3xl sm:text-5xl">{grados} °C</span></p>
      </>}
      creditos={<>Temperatura aproximada, sacada de la media de máximas y mínimas de cada mes en {enlace(CORDOBA.url, 'Córdoba, AEMET 1981-2010')}: habrá días peores. Tope de 35 °C del {enlace(CDJ.url, 'CDJ-3000X')}, un reproductor de cabina. Puesta de sol del día 15 en 2027. Guitarra de {enlace('https://freesound.org/people/TheScriabin/sounds/404952/', 'TheScriabin')} y grillos de 2887679652, en Freesound (CC0). Foto: {enlace('https://www.pexels.com/photo/dj-performing-at-rooftop-party-during-daytime-28410351/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Mueve el mes y la hora del primer baile. El que peor lleva el calor no es tu abuela: es el equipo del DJ.</p>
      <label className="flex justify-between text-base font-bold mt-4" htmlFor="sol-mes"><span>Mes</span><span>{MESES[mes]}</span></label>
      <input id="sol-mes" type="range" min={0} max={11} value={mes} aria-valuetext={MESES[mes]} onChange={e => setMes(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <label className="flex justify-between text-base font-bold mt-2" htmlFor="sol-hora"><span>Empieza el baile</span><span className="tabular-nums">{enHora(hora)}</span></label>
      <input id="sol-hora" type="range" min={840} max={1560} step={30} value={hora} aria-valuetext={enHora(hora)} onChange={e => setHora(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="relative h-5 mt-3" style={{ background: 'linear-gradient(90deg,#93C5FD,#FDE68A 50%,#FB923C 75%,#DC2626)' }} aria-hidden>
        <span className="absolute -top-1.5 h-8 w-1.5 transition-[left] duration-300" style={{ left: `calc(${Math.min(100, Math.max(0, ((grados - 2) / 38) * 100))}% - 3px)`, background: '#fff', boxShadow: '0 0 0 2px #161412' }} />
        <span className="absolute top-6 text-xs font-bold whitespace-nowrap -translate-x-full" style={{ left: `${(33 / 38) * 100}%` }}>Tope del equipo: 35 °C ▸</span>
      </div>
      <div className="mt-11 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" onClick={() => suena ? callar() : void poner([{ id: 'guitarra', src: '/sounds/guias/guitarra-patio.mp3', volumen: pasa ? 0 : 0.8 }, { id: 'grillos', src: '/sounds/guias/villa-grillos.mp3', volumen: sol ? 0 : 0.35 }])} className="px-7 py-3 text-lg font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? 'Parar la música' : 'Con música'}</button>
        <p className="text-base font-bold">{sol ? `El sol se va a las ${enHora(puesta)}` : 'Ya es de noche'}{suena && pasa ? '. El equipo se ha parado.' : ''}</p>
      </div>
      <p className="text-lg leading-snug font-bold mt-3 min-h-[7rem]" aria-live="polite">{dice}</p>
    </MarcoPieza>
  );
}
