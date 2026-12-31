import { useState } from 'react';
import { UserRound } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const EMPIEZAN = 12;
const EXCUSAS = [
  'Chicas, ese finde trabajo. Qué rabia.',
  'Al final me ha salido una boda ese mismo sábado.',
  '¿No era en junio? Yo tenía apuntado junio.',
  'Voy a la cena, pero a lo otro no. ¿Eso cuánto sería?',
  'El niño con fiebre. Contad conmigo para la próxima.',
  'Ando fatal de dinero este mes. Lo siento.',
];
const euros = (n: number) => `${Math.round(n).toLocaleString('es-ES')} €`;

/** Lo que no se reparte solo (local, DJ, autobús) entre las que quedan cada vez que alguien se cae. */
export default function SeCaeGente({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'se_cae_gente');
  const [fijo, setFijo] = useState(900);
  const [bajas, setBajas] = useState(0);
  const quedan = EMPIEZAN - bajas;
  const cae = () => { setBajas(b => b + 1); sonar('/sounds/guias/mensaje-llega.mp3'); };
  return (
    <MarcoPieza zona={zona} color="#9D174D" foto="despedida-3" alt="Varias manos chocan vasos de cóctel de colores sobre una mesa" titulo="Se cae gente"
      sobre={bajas > 0 && <p key={bajas} className="absolute left-3 right-10 bottom-3 sm:left-6 sm:bottom-6 sm:right-24 rounded-2xl rounded-bl-none px-4 py-3 text-base sm:text-xl font-bold" style={{ background: '#fff', color: '#161412' }}>{EXCUSAS[bajas - 1]}</p>}
      creditos={<>Las cifras son las que pones tú; las excusas, de todos los grupos. Aviso de mensaje hecho con la boca por Froey_ en Freesound (CC0). Foto: <a className="underline" href="https://burst.shopify.com/photos/fresh-cool-cheers-with-friends" target="_blank" rel="noopener noreferrer">Burst</a>.</>}>
      <label className="block mt-4 text-lg font-black">Local, DJ y autobús: {euros(fijo)}
        <input type="range" min={200} max={3000} step={50} value={fijo} onChange={e => setFijo(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
      <div className="flex gap-1 mt-1" aria-hidden="true">{Array.from({ length: EMPIEZAN }, (_, i) => <UserRound key={i} className="w-6 h-6 sm:w-8 sm:h-8" fill={i < quedan ? '#FFD84D' : 'none'} style={{ color: i < quedan ? '#FFD84D' : 'rgba(255,255,255,.35)' }} />)}</div>
      <div className="mt-3 min-h-[8.5rem]" aria-live="polite">
        <p className="text-4xl sm:text-6xl font-black leading-none" style={{ color: '#FFD84D' }}>{euros(fijo / quedan)}</p>
        <p className="text-lg sm:text-xl leading-snug mt-2">{bajas === 0 ? `cada una, si vais las ${EMPIEZAN} que habéis dicho que sí. Todavía falta un mes.` : `cada una de las ${quedan} que quedan. Eran ${euros(fijo / EMPIEZAN)}, y falta sumar la cena.`}</p>
      </div>
      <div className="flex flex-wrap gap-3 mt-2">
        <button type="button" onClick={cae} disabled={bajas === EXCUSAS.length} className="px-7 py-3.5 text-lg font-black disabled:opacity-50" style={{ background: '#fff', color: '#161412' }}>{bajas === EXCUSAS.length ? 'Ya vais las que vais' : 'Suena el grupo'}</button>
        {bajas > 0 && <button type="button" onClick={() => setBajas(0)} className="px-5 py-3.5 text-lg font-black underline underline-offset-4">Volver a ser {EMPIEZAN}</button>}
      </div>
    </MarcoPieza>
  );
}
