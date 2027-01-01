import { useState } from 'react';
import { ArrowRight, Check, Minus, Plus, RotateCcw } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
type Sitio = 'Badajoz' | 'Elvas';
/** dada y buena, en minutos. `mueve` es el reloj que pone el lector. */
const CASOS: { dada: number; mueve: Sitio; buena: number; que: string; bien: string; pista: string }[] = [
  { dada: 1080, mueve: 'Elvas', buena: 1020, que: 'La ceremonia en Badajoz es a las 18:00. ¿Qué hora marca entonces el móvil de tu tía en Elvas?', bien: 'Las 17:00. Si en la invitación pone solo «a las seis», ella llega una hora tarde.', pista: 'En Portugal siempre es una hora menos.' },
  { dada: 990, mueve: 'Badajoz', buena: 1080, que: 'El autobús sale de Elvas a las 16:30 de allí y tarda media hora. ¿Qué hora es en Badajoz cuando llega?', bien: 'Las 18:00. Una hora de reloj y media de camino.', pista: 'Suma la hora de diferencia y también el viaje.' },
  { dada: 180, mueve: 'Elvas', buena: 120, que: 'La música se corta a las 3:00 en Badajoz. ¿Qué hora ve el DJ portugués en su teléfono?', bien: 'Las 2:00. Si nadie se lo dice, pondrá una hora más de música. Y la cobrará.', pista: 'Cuenta una hora hacia atrás.' },
];
const hhmm = (m: number) => `${Math.floor(((m + 1440) % 1440) / 60)}:${String((m + 1440) % 60).padStart(2, '0')}`;

function Reloj({ sitio, min, marca }: { sitio: Sitio; min: number; marca?: boolean }) {
  const aguja = (g: number, largo: string, ancho: string) => <span aria-hidden className="absolute left-1/2 bottom-1/2 rounded-full transition-transform duration-300" style={{ width: ancho, height: largo, background: '#161412', transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${g}deg)` }} />;
  return (
    <div className="p-2 sm:p-4" style={{ background: marca ? '#FFD84D' : 'rgba(255,255,255,.16)', color: marca ? '#161412' : '#fff' }}>
      <div className="relative rounded-full overflow-hidden" role="img" aria-label={`Reloj de ${sitio}: ${hhmm(min)}`}>
        <img src="/images/blog/guias/djbad-reloj.jpg" alt="" width={550} height={550} className="w-full h-auto block" style={{ transform: 'scale(1.11)' }} />
        {aguja(min / 2, '25%', '4%')}{aguja(min * 6, '36%', '2.4%')}
        <span aria-hidden className="absolute left-1/2 top-1/2 w-[7%] h-[7%] rounded-full -translate-x-1/2 -translate-y-1/2" style={{ background: '#161412' }} />
      </div>
      <p className="flex flex-wrap items-baseline justify-between sm:justify-center gap-x-4 mt-2 font-black"><span className="text-base sm:text-2xl">{sitio}</span><span className="text-xl sm:text-4xl tabular-nums" data-hora={sitio}>{hhmm(min)}</span></p>
    </div>
  );
}

/** Badajoz y Elvas están al lado y tienen una hora de diferencia: tres líos de boda resueltos con dos relojes. */
export default function DosRelojes({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'dos_relojes');
  const [i, setI] = useState(0);
  const [puesto, setPuesto] = useState(CASOS[0].dada);
  const [res, setRes] = useState<'' | 'bien' | 'mal'>('');
  const c = CASOS[i], ultimo = i === CASOS.length - 1;
  const mueve = (d: number) => { setRes(''); setPuesto(p => p + d); };
  const vaya = (k: number) => { setI(k); setPuesto(CASOS[k].dada); setRes(''); };
  const mira = () => { const ok = puesto === c.buena; if (ok) sonar('/sounds/guias/pase-campana.mp3'); setRes(ok ? 'bien' : 'mal'); };
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#14532D" titulo="Dos relojes para una boda" pegada
      figura={<div className="grid grid-cols-2 gap-2 sm:gap-4 px-6 py-3 sm:p-8 lg:max-w-[46rem] lg:ml-auto">
        {(['Elvas', 'Badajoz'] as const).map(s => <Reloj key={s} sitio={s} min={c.mueve === s ? puesto : c.dada} marca={c.mueve === s} />)}
      </div>}
      creditos={<>Foto del reloj: {enlace('https://www.pexels.com/photo/a-wall-clock-on-a-white-wall-12132372/', 'Pexels')}. Las agujas son nuestras. Campanilla de {enlace('https://freesound.org/s/879808/', 'Qvantor')} (CC0). Hora de Portugal continental según la {enlace('https://es.wikipedia.org/wiki/Hora_de_Europa_Occidental', 'zona horaria de Europa Occidental')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3 font-bold"><span className="font-black" style={{ color: '#FFD84D' }}>{i + 1} de {CASOS.length}.</span> {c.que}</p>
      {res !== 'bien' ? <div className="grid grid-cols-2 gap-3 mt-5 sm:max-w-md">
        <button type="button" onClick={() => mueve(-30)} className="flex items-center justify-center gap-2 py-4 text-lg font-black touch-manipulation" style={{ background: '#fff', color: '#14532D' }}><Minus aria-hidden /> Media hora</button>
        <button type="button" onClick={() => mueve(30)} className="flex items-center justify-center gap-2 py-4 text-lg font-black touch-manipulation" style={{ background: '#fff', color: '#14532D' }}><Plus aria-hidden /> Media hora</button>
        <button type="button" onClick={mira} className="col-span-2 flex items-center justify-center gap-2 py-4 text-xl font-black" style={am}><Check aria-hidden /> Esa es la hora</button>
      </div> : <button type="button" onClick={() => vaya(ultimo ? 0 : i + 1)} className="self-start flex items-center gap-2 mt-5 px-6 py-5 text-xl font-black" style={am}>{ultimo ? <><RotateCcw aria-hidden /> Desde el principio</> : <>Siguiente lío <ArrowRight aria-hidden /></>}</button>}
      <div aria-live="polite" className="min-h-[7rem] mt-5">
        <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{res === 'bien' ? 'Correcto' : res === 'mal' ? 'Así pierde alguien el autobús' : `Mueve el reloj de ${c.mueve}`}</p>
        <p className="text-lg leading-snug font-bold mt-1">{res === 'bien' ? c.bien : res === 'mal' ? c.pista : 'Es el que está en amarillo.'}</p>
      </div>
    </MarcoLibre>
  );
}
