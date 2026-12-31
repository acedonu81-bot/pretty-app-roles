import { useState } from 'react';
import { Beer, CupSoda, GlassWater, Martini, Wine } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useSonidos } from './useSonidos';

const VASOS = [
  [8, 22, Wine], [27, 12, Beer], [46, 26, GlassWater], [66, 14, Martini], [86, 24, Wine], [15, 48, CupSoda],
  [36, 54, Wine], [57, 46, Beer], [78, 52, GlassWater], [92, 72, Martini], [24, 80, Wine], [62, 78, CupSoda],
] as const;
/** De verdad hay que andar, agacharse y vaciar: se cuenta cinco veces lo que tardas en la pantalla. */
const DE_VERDAD = 5;

/** Doce vasos por recoger, con reloj. Al acabar sale lo que tardarías con los de tu fiesta. */
export default function RecogeElSalon({ articulo }: { articulo: string }) {
  const { zona, sonar } = useSonidos(articulo, 'recoge_el_salon');
  const [quitados, setQuitados] = useState<number[]>([]);
  const [t, setT] = useState({ ini: 0, fin: 0 });
  const [gente, setGente] = useState(80);
  const fin = quitados.length === VASOS.length;
  const quita = (i: number) => {
    sonar('/sounds/guias/vidrio-tira.mp3', { solo: false, volumen: 0.6 });
    const ahora = performance.now();
    if (quitados.length === 0) setT({ ini: ahora, fin: 0 });
    if (quitados.length === VASOS.length - 1) setT(x => ({ ...x, fin: ahora }));
    setQuitados(q => [...q, i]);
  };
  const seg = Math.max(1, (t.fin - t.ini) / 1000);
  const minutos = Math.round((seg / (VASOS.length - 1)) * DE_VERDAD * gente * 4 / 60);
  return (
    <MarcoPieza zona={zona} color="#0F766E" foto="limpieza-2" alt="Una mesa llena de copas, decenas, mientras alguien sirve vino" titulo="Recoge tú el salón"
      sobre={VASOS.map(([x, y, Icono], i) => !quitados.includes(i) && (
        <button key={i} type="button" aria-label={`Recoger el vaso ${i + 1}`} onClick={() => quita(i)} className="absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 sm:w-16 sm:h-16 rounded-full grid place-items-center" style={{ left: `${x}%`, top: `${y}%`, background: '#FFD84D', color: '#161412' }}><Icono className="w-6 h-6 sm:w-9 sm:h-9" /></button>))}
      creditos={<>Cuenta nuestra: cuatro vasos por invitado y cinco veces lo que tardas aquí, porque en el salón hay que andar, agacharse y vaciarlos. Botella al contenedor grabada por giddster en Freesound (CC0). Foto: <a className="underline" href="https://commons.wikimedia.org/wiki/File:2024-09-04_Sommeranlass_metrobasel_032.jpg" target="_blank" rel="noopener noreferrer">Ahmet Düz</a>, CC BY-SA 4.0.</>}>
      <div className="mt-4 min-h-[12rem]" aria-live="polite">
        {!fin ? <>
          <p className="text-4xl sm:text-6xl font-black tabular-nums" style={{ color: '#FFD84D' }}>{quitados.length} de {VASOS.length}</p>
          <p className="text-lg sm:text-xl leading-snug mt-2">{quitados.length === 0 ? 'Hay doce vasos por la foto. Tócalos todos. El reloj empieza con el primero.' : quitados.length < 7 ? 'Venga, que son las cinco y mañana hay que devolver las llaves.' : 'Ya casi. Luego quedan los otros trescientos.'}</p>
        </> : <>
          <p className="text-4xl sm:text-6xl font-black" style={{ color: '#FFD84D' }}>{minutos >= 60 ? `${Math.floor(minutos / 60)} h ${minutos % 60} min` : `${minutos} minutos`}</p>
          <p className="text-lg sm:text-xl leading-snug mt-2">Solo de vasos, tú solo, con {gente} invitados. Has tardado {seg.toFixed(1).replace('.', ',')} segundos en doce. Faltan el suelo, los baños y la basura.</p>
        </>}
      </div>
      {fin && <>
        <label className="block text-lg font-black">{gente} invitados
          <input type="range" min={20} max={250} step={10} value={gente} onChange={e => setGente(Number(e.target.value))} className="block w-full h-10 accent-[#FFD84D]" /></label>
        <div className="mt-3"><button type="button" onClick={() => setQuitados([])} className="px-7 py-3.5 text-lg font-black" style={{ background: '#fff', color: '#161412' }}>Otra vez, más rápido</button></div>
      </>}
    </MarcoPieza>
  );
}
