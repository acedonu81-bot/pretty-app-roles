import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import MarcoLibre from './MarcoLibre';
import { useSonidos } from './useSonidos';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const LISOS = 'https://www.boe.es/buscar/act.php?id=BOE-A-2000-15060';
const CASOS = [
  { x: 19, quien: 'Camarera por un día', papel: ['Contrato de un día, firmado contigo.', 'Sirve de siete a doce.', 'El alta en la Seguridad Social la haces el lunes.'], bien: false, por: 'El alta va antes de empezar, no después. Es el fallo más caro de los tres y se arregla la víspera, con una gestoría.' },
  { x: 48, quien: 'Viene con el catering', papel: ['Contrato y alta con la empresa del catering.', 'Tienes copia del alta.', 'La empresa te hace una sola factura.'], bien: true, por: 'Está todo. Pedir la copia del alta antes del día es lo que te cubre a ti.' },
  { x: 75, quien: 'Jefa de sala, autónoma', papel: ['Te hace factura.', 'El horario, el traje y las órdenes los pones tú.', 'Trabaja solo para ti, todos los fines de semana.'], bien: false, por: 'Con factura y todo, eso es una empleada. Si mandas tú y viene siempre, va con contrato.' },
];

/** Tres personas del evento con sus papeles: decides si están en regla antes de que entre el inspector. */
export default function QueVengaElInspector({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'inspector');
  const [dicho, setDicho] = useState<boolean[]>([]);
  const [mira, setMira] = useState(true);
  const i = dicho.length - (mira ? 0 : 1), fin = dicho.length === 3 && mira, c = CASOS[Math.min(i, 2)];
  const aciertos = dicho.filter((d, k) => d === CASOS[k].bien).length;
  const sella = (v: boolean) => { sonar('/sounds/guias/sello.mp3'); setDicho(d => [...d, v]); setMira(false); };
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoLibre zona={zona} color="#1E3A5F" titulo="Que venga el inspector" pegada
      figura={
        <div className="relative w-full overflow-hidden h-72 sm:h-[34rem] lg:h-[44rem]" style={{ overflow: 'hidden' }}>
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-full min-w-0" style={{ aspectRatio: '1100 / 1155' }}>
            <img src="/images/blog/guias/perso-equipo.jpg" alt="Dos camareras con delantal y una compañera con traje negro posan en la puerta de un restaurante" className="absolute inset-0 w-full h-full object-cover" />
            {CASOS.map((k, j) => (
              <span key={k.quien} aria-hidden className="absolute flex items-center justify-center rounded-full w-12 h-12 sm:w-20 sm:h-20 text-xl sm:text-3xl font-black -translate-x-1/2"
                style={{ left: `${k.x + 1}%`, top: '34%', border: '3px solid #fff', ...(j < dicho.length ? { background: k.bien ? '#166534' : '#B91C1C', color: '#fff' } : j === i && !fin ? am : { background: '#fff', color: '#1E3A5F' }) }}>
                {j < dicho.length ? (k.bien ? <Check /> : <X />) : j + 1}
              </span>))}
          </div>
        </div>}
      creditos={<>Los papeles son inventados y no tienen que ver con las personas de la foto. El alta tarde es falta grave, de 3.750 a 12.000 € por persona: artículos 22 y 40 de la {enlace(LISOS, 'ley de infracciones')}. Quién es empleado, en el {enlace('https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430', 'Estatuto de los Trabajadores')}. Esto orienta; tu caso lo mira una gestoría. Foto: {enlace('https://www.pexels.com/photo/restaurant-staff-posing-in-uniforms-outdoors-33934080/', 'Pexels')}. Sello de {enlace('https://freesound.org/s/362624/', 'kermite607')} (CC0).</>}>
      {fin ? (
        <div aria-live="polite" className="mt-4">
          <p className="text-5xl sm:text-7xl font-black leading-none" style={{ color: '#FFD84D' }}>{aciertos} de 3</p>
          <p className="text-xl font-bold leading-snug mt-3">{aciertos === 3 ? 'Se toma un café y se va. Arreglas los dos papeles esta tarde y a otra cosa.' : 'Mejor verlo aquí que el día del evento, con la sala llena y él en la puerta.'}</p>
          <p className="text-lg leading-snug mt-3">Una sola alta sin hacer cuesta de 3.750 a 12.000 €. Más que toda la cena.</p>
          <button type="button" onClick={() => { setDicho([]); setMira(true); }} className="flex items-center gap-2 px-6 py-4 mt-5 text-xl font-black" style={am}><RotateCcw aria-hidden /> Repasar otra vez</button>
        </div>
      ) : (
        <div className="mt-3">
          <p className="text-lg sm:text-xl leading-snug">Tu evento, tres personas y una carpeta. Mira los papeles antes que él.</p>
          <div className="mt-4 px-5 py-4" style={{ background: '#fff', color: '#1E3A5F' }}>
            <p className="text-2xl sm:text-3xl font-black">{i + 1}. {c.quien}</p>
            <ul className="mt-2">{c.papel.map(p => <li key={p} className="text-lg leading-snug py-2" style={{ borderTop: '1px solid #CBD5E1' }}>{p}</li>)}</ul>
          </div>
          {mira ? (
            <div className="flex gap-2 mt-3">
              <button type="button" onClick={() => sella(true)} className="flex-1 flex items-center justify-center gap-2 py-5 text-xl font-black" style={am}><Check aria-hidden /> Está bien</button>
              <button type="button" onClick={() => sella(false)} className="flex-1 flex items-center justify-center gap-2 py-5 text-xl font-black" style={am}><X aria-hidden /> Falta algo</button>
            </div>
          ) : (
            <div aria-live="polite" className="mt-4">
              <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>{dicho[i] === c.bien ? 'Bien visto' : c.bien ? 'Estaba bien' : 'Se te ha pasado'}</p>
              <p className="text-lg leading-snug font-bold mt-1">{c.por}</p>
              <button type="button" onClick={() => setMira(true)} className="px-6 py-4 mt-4 text-xl font-black" style={am}>{i === 2 ? 'Abrir la puerta' : 'Siguiente'}</button>
            </div>
          )}
        </div>
      )}
    </MarcoLibre>
  );
}
