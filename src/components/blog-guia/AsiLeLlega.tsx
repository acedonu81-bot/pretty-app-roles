import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const QUE = ['DJ', 'Fotógrafo', 'Camareros'] as const;
const CUANDO = ['Esta noche', 'Este sábado', 'El mes que viene'] as const;
const DICE: Record<typeof QUE[number], string> = {
  DJ: 'Hola, estoy libre. ¿El sitio tiene altavoces o los llevo yo?',
  Fotógrafo: 'Hola, ese día puedo. ¿Cuántas horas necesitas?',
  Camareros: 'Hola, podemos ir dos. ¿Hay que montar mesas también?',
};

/** Envías una solicitud y ves qué le llega al profesional en el móvil: el aviso, el «Me interesa» y su mensaje. */
export default function AsiLeLlega({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'asi_le_llega');
  const [que, setQue] = useState<typeof QUE[number]>('DJ');
  const [cuando, setCuando] = useState<typeof CUANDO[number]>('Este sábado');
  const [paso, setPaso] = useState(0);
  const espera = useRef<number>();
  useEffect(() => () => clearTimeout(espera.current), []);
  const envia = () => { setPaso(1); sonar('/sounds/guias/mensaje-sale.mp3'); espera.current = window.setTimeout(() => { setPaso(2); sonar('/sounds/guias/aviso-vibra.mp3'); }, 1100); };
  const interesa = () => { setPaso(3); sonar('/sounds/guias/mensaje-sale.mp3'); };
  const fila = <T extends string>(nombre: string, xs: readonly T[], v: NoInfer<T>, set: (x: NoInfer<T>) => void) => (
    <div role="group" aria-label={nombre} className="flex flex-wrap gap-2 mt-3">{xs.map(x => <button key={x} type="button" aria-pressed={v === x} onClick={() => { set(x); setPaso(0); clearTimeout(espera.current); }} className="px-4 py-2.5 text-base sm:text-lg font-black" style={v === x ? { background: '#fff', color: '#161412' } : { border: '2px solid rgba(255,255,255,.6)' }}>{x}</button>)}</div>
  );
  return (
    <MarcoPieza zona={zona} color="#1E40AF" foto="flash-2" alt="Un DJ con gafas de sol y auriculares, pinchando a oscuras" titulo="Así le llega a él"
      sobre={paso >= 2 && <div className="absolute inset-x-3 top-3 sm:inset-x-10 sm:top-10 rounded-2xl p-4 shadow-xl" style={{ background: '#fff', color: '#161412' }}>
        <p className="flex items-center gap-2 text-sm font-bold" style={{ color: '#1E40AF' }}><Bell className="w-4 h-4" /> XPEAK · ahora</p>
        <p className="text-lg sm:text-2xl font-black leading-tight mt-1">Buscan {que} cerca de ti</p>
        <p className="text-base">{cuando}. Cumpleaños, 60 personas.</p>
        {paso === 2 && <button type="button" onClick={interesa} className="mt-2 px-5 py-2.5 rounded-xl text-base font-black" style={{ background: '#FFD84D' }}>Me interesa</button>}
        {paso === 3 && <p className="text-base font-bold mt-1" style={{ color: '#047857' }}>Le has escrito.</p>}
      </div>}
      creditos={<>El aviso está simplificado y el mensaje es inventado. Lo que tarda uno de verdad depende de cuándo mire el móvil. Móvil sobre la mesa de badger98 y aviso de Froey_, en Freesound (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/dj-making-music-on-mixer" target="_blank" rel="noopener noreferrer">Burst</a>.</>}>
      {fila('Qué necesitas', QUE, que, setQue)}
      {fila('Cuándo', CUANDO, cuando, setCuando)}
      <div className="mt-4 min-h-[8rem]" aria-live="polite">
        {paso === 0 && <p className="text-lg sm:text-xl leading-snug">Un cumpleaños para sesenta. Elige qué y cuándo, y mándalo.</p>}
        {paso === 1 && <p className="text-2xl sm:text-3xl font-black" style={{ color: '#FFD84D' }}>Enviado. Va para los que están a menos de 150 km.</p>}
        {paso === 2 && <p className="text-lg sm:text-xl leading-snug">Le ha vibrado el móvil encima de la mesa. Ahora eres él: si puede ese día, toca <b>Me interesa</b>.</p>}
        {paso === 3 && <><p className="text-base font-bold">En tu chat:</p><p className="inline-block mt-1 rounded-2xl rounded-bl-none px-4 py-3 text-lg sm:text-xl font-bold" style={{ background: '#fff', color: '#161412' }}>{DICE[que]}</p></>}
      </div>
      <div className="mt-2"><button type="button" onClick={paso === 3 ? () => setPaso(0) : envia} disabled={paso === 1 || paso === 2} className="px-7 py-3.5 text-lg font-black disabled:opacity-50" style={{ background: '#FFD84D', color: '#161412' }}>{paso === 3 ? 'Mandar otra' : 'Enviar la solicitud'}</button></div>
    </MarcoPieza>
  );
}
