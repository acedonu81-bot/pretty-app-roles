import { useState } from 'react';
import { User, Volume2, VolumeX } from 'lucide-react';
import { useSonidos } from './useSonidos';

const hora = (min: number) => { const t = Math.round(21 * 60 + min); return `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, '0')}`; };

/** Cuándo come el último: invitados entre raciones, sin más. Los dos números los pone quien lee. */
export default function LaCola({ articulo }: { articulo: string }) {
  const { zona, sonar, callar, medir } = useSonidos(articulo, 'la_cola');
  const [gente, setGente] = useState(150);
  const [saca, setSaca] = useState(15);
  const [oye, setOye] = useState(false);
  const min = (gente / saca) * 10;
  const color = min <= 45 ? '#166534' : min <= 80 ? '#B45309' : '#B3261E';
  const dice = min <= 45 ? 'Va como la seda. Nadie llega a impacientarse.'
    : min <= 80 ? 'Se puede hacer, pero avisa: que haya algo de picar mientras y que salgan por mesas.'
      : 'El último cena cuando los primeros ya bailan. Acorta la carta, mete a otra persona o propón dos camiones.';
  return (
    <section ref={zona} aria-labelledby="pieza" style={{ background: '#FDBA3B', color: '#161412' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <h2 id="pieza" className="text-3xl sm:text-5xl font-black leading-tight">Abres a las nueve. ¿Cuándo come el último?</h2>
        <div className="grid lg:grid-cols-[1fr_1fr] gap-8 lg:gap-16 mt-8">
          <div className="space-y-7">
            <label className="block text-lg font-black">Invitados <span className="float-right text-3xl">{gente}</span>
              <input type="range" min={30} max={400} step={10} value={gente} onChange={e => { medir(); setGente(Number(e.target.value)); }} className="block w-full h-10" style={{ accentColor: '#161412' }} /></label>
            <label className="block text-lg font-black">Raciones que sacas en 10 minutos <span className="float-right text-3xl">{saca}</span>
              <input type="range" min={5} max={60} step={1} value={saca} onChange={e => { medir(); setSaca(Number(e.target.value)); }} className="block w-full h-10" style={{ accentColor: '#161412' }} /></label>
            <p className="text-base">¿No sabes cuántas sacas? Cuéntalas un día de mucho trabajo, con el reloj delante. Es el número que más te va a servir para vender.</p>
          </div>
          <div aria-live="polite">
            <p className="text-lg font-bold">El último come a las</p>
            <p className="text-8xl sm:text-9xl font-black leading-none tabular-nums" style={{ color }}>{hora(min)}</p>
            <p className="text-xl sm:text-2xl font-bold leading-snug mt-4 min-h-[6rem]">{dice}</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-[22rem_1fr] items-end mt-6">
          <img src="/images/blog/guias/foodtruck-1.jpg" alt="Food truck abierto y atendiendo" loading="lazy" className="w-full h-52 object-cover" />
          <div className="flex flex-wrap content-end gap-0.5 pt-4 sm:pl-3 sm:h-52 overflow-hidden" aria-hidden="true">{Array.from({ length: Math.round(gente / 5) }, (_, i) => <User key={i} className="w-[22px] h-[22px] sm:w-9 sm:h-9" fill="currentColor" style={{ color: i * 5 < (saca * 45) / 10 ? '#166534' : i * 5 < saca * 8 ? '#9A3412' : '#B3261E' }} />)}</div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
          <p className="text-sm">Cada figura son cinco personas. En verde, las que comen en los primeros tres cuartos de hora.</p>
          <button type="button" onClick={() => { if (oye) callar(); else sonar('/sounds/guias/cola-gente.mp3', { bucle: true, volumen: 0.8 }); setOye(!oye); }} className="inline-flex items-center gap-2 text-base font-black underline underline-offset-4">{oye ? <VolumeX size={18} /> : <Volume2 size={18} />}{oye ? 'Callar la cola' : 'Oír la cola'}</button>
        </div>
        <p className="text-xs mt-4">Ambiente de un festival, grabado por <a className="underline" href="https://freesound.org/people/BeeProductive/sounds/377311/" target="_blank" rel="noopener noreferrer">BeeProductive</a> (CC0). Foto de <a className="underline" href="https://commons.wikimedia.org/wiki/File:20250119_094102_Internationale_Gr%C3%BCne_Woche_Berlin_anagoria.jpg" target="_blank" rel="noopener noreferrer">Anagoria</a>, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
      </div>
    </section>
  );
}
