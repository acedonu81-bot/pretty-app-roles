import { useEffect, useState } from 'react';
import { Bus, Moon, TrainFront } from 'lucide-react';
import { NOCHE_MADRID, plusNoche, rangoPersonal } from '@/data/preciosOficios';
import { enHora } from '@/lib/puestaDeSol';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const CIERRE = 25 * 60 + 30;
const METRO = 'https://www.metromadrid.es/en/linea/linea-1';
const L6 = 'https://www.crtm.es/comunicacion/sala-de-prensa/noticias/noticias/10092026-diaz-ayuso-anuncia-que-la-linea-6-de-metro-estara-abierta-las-24-horas-los-fines-de-semana/';
const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const euro = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;

/** La hora a la que acaba la fiesta decide cómo vuelve a casa el equipo y cuánta noche se paga. */
export default function ElUltimoMetro({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, suena } = useMezcla(articulo, 'ultimo_metro');
  const [empieza, setEmpieza] = useState(18 * 60);
  const [acaba, setAcaba] = useState(25 * 60);
  const llegan = acaba + 30 <= CIERRE;
  const justo = !llegan && acaba < CIERRE;
  const horas = (acaba - empieza) / 60;
  const plus = plusNoche(empieza, acaba);
  const noche = (Math.min(acaba, 32 * 60) - Math.max(empieza, 22 * 60)) / 60;
  useEffect(() => { if (suena) volumen('metro', llegan ? 0.9 : justo ? 0.3 : 0); }, [llegan, justo, suena, volumen]);
  const dice = llegan ? 'Recogen, se cambian y llegan al andén. Nadie te va a pedir un taxi.'
    : justo ? 'Acaban con el Metro abierto, pero falta recoger. Suéltalos media hora antes o cuenta con un coche.'
      : acaba <= 28 * 60 ? 'El Metro ha cerrado. Quedan los búhos y el coche. Pregunta quién paga el taxi antes de firmar.'
        : 'A esta hora se paga taxi o se comparte coche. Si la finca está en la sierra, que uno del equipo venga con coche propio.';
  return (
    <MarcoPieza zona={zona} color="#1D4ED8" foto="cammad-1" alt="El andén vacío de la estación de La Gavia, en Madrid" pos="60% 50%" titulo="¿Llegan al último metro?" apagada={!llegan && !justo}
      sobre={<p className="absolute left-0 bottom-0 flex items-center gap-3 px-4 py-2 font-black tabular-nums" style={{ background: llegan ? '#FFD84D' : justo ? '#FED7AA' : '#C7D2FE', color: '#161412' }}>{llegan ? <TrainFront /> : justo ? <TrainFront /> : <Moon />}<span className="text-3xl sm:text-5xl">{enHora(acaba)}</span></p>}
      creditos={<>El Metro abre {enlace(METRO, 'de 6:00 a 1:30')}. La línea 6 abrirá toda la noche los fines de semana {enlace(L6, 'cuando circule sin conductor')}, previsto para la primavera de 2027. Plus de noche del {enlace(NOCHE_MADRID.url, 'convenio de hostelería de Madrid, artículo 27')}, para un camarero contratado y con las tablas de 2025. Metro grabado en Madrid por {enlace('https://freesound.org/people/av1985_/sounds/350643/', 'av1985_')}, en Freesound (CC BY 3.0). Foto: {enlace('https://www.pexels.com/photo/empty-la-gavia-subway-station-in-madrid-spain-19787587/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Tu equipo también tiene que volver a casa. En Madrid eso se decide a la una y media.</p>
      <label className="flex justify-between text-base font-bold mt-4" htmlFor="met-ini"><span>Empiezan a montar</span><span className="tabular-nums">{enHora(empieza)}</span></label>
      <input id="met-ini" type="range" min={11 * 60} max={21 * 60} step={30} value={empieza} aria-valuetext={enHora(empieza)} onChange={e => setEmpieza(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <label className="flex justify-between text-base font-bold mt-2" htmlFor="met-fin"><span>Se va el último invitado</span><span className="tabular-nums">{enHora(acaba)}</span></label>
      <input id="met-fin" type="range" min={22 * 60 + 30} max={30 * 60} step={30} value={acaba} aria-valuetext={enHora(acaba)} onChange={e => setAcaba(Number(e.target.value))} className="w-full h-8" style={{ accentColor: '#FFD84D' }} />
      <div className="relative h-8 mt-3" aria-hidden style={{ background: 'linear-gradient(90deg,#FDE68A,#93C5FD 35%,#1E1B4B 60%)' }}>
        <span className="absolute inset-y-0" style={{ left: `${((empieza - 660) / 1140) * 100}%`, right: `${100 - ((acaba - 660) / 1140) * 100}%`, background: '#FFD84D', opacity: 0.85 }} />
        <span className="absolute -inset-y-1.5 w-1" style={{ left: `${((CIERRE - 660) / 1140) * 100}%`, background: '#fff' }} />
        <span className="absolute top-9 text-xs font-bold -translate-x-1/2 whitespace-nowrap" style={{ left: `${((CIERRE - 660) / 1140) * 100}%` }}>Cierra el Metro</span>
      </div>
      <div aria-live="polite" className="mt-10 min-h-[12rem]">
        <p className="flex items-center gap-2 text-2xl font-black" style={{ color: '#FFD84D' }}>{!llegan && !justo && <Bus aria-hidden />}{llegan ? 'Llegan de sobra' : justo ? 'Por los pelos' : 'Ya no hay metro'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{dice}</p>
        <p className="text-base mt-2">Son {String(horas).replace('.', ',')} horas: {rangoPersonal(horas)} por persona con las tarifas de XPEAK. De noche, desde las diez, van {String(noche).replace('.', ',')}. Si contratas tú con nómina, el convenio suma {euro(plus)} de plus{noche >= NOCHE_MADRID.todaDesde ? ', porque con cinco horas de noche cuenta el turno entero' : ''}.</p>
      </div>
      <button type="button" onClick={() => suena ? callar() : void poner([{ id: 'metro', src: '/sounds/guias/metro-madrid.mp3', volumen: llegan ? 0.9 : justo ? 0.3 : 0 }])} className="self-start px-6 py-3 text-lg font-black mt-5" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? 'Salir del andén' : 'Bajar al andén'}</button>
    </MarcoPieza>
  );
}
