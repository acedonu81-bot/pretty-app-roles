import { useEffect, useState } from 'react';
import { Play, Square } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const LAT = 38.98, LON = 1.3, INICIO = Date.UTC(2027, 3, 1), DIA = 864e5;
/** Puesta de sol en San Antonio, en minutos desde medianoche, hora de verano (UTC+2). Fórmula de la NOAA. */
function puestaIbiza(dia: number) {
  const d = new Date(INICIO + dia * DIA), n = Math.round((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / DIA) + 1;
  const g = 2 * Math.PI / 365 * (n - 1 + .75), r = Math.PI / 180;
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
  const h = Math.acos(Math.cos(90.833 * r) / (Math.cos(LAT * r) * Math.cos(dec)) - Math.tan(LAT * r) * Math.tan(dec)) / r;
  return Math.round(720 - 4 * (LON - h) - eq + 120);
}
const reloj = (m: number) => `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const cinco = (m: number) => Math.round(m / 5) * 5;
const TARDE = 12;

/** Eliges el día y la puesta de sol de Ibiza coloca la boda entera. Al darle, la tarde pasa en doce segundos. */
export default function AQueHoraSePone({ articulo }: { articulo: string }) {
  const { zona, poner, volumen, callar, segundos, suena } = useMezcla(articulo, 'hora_se_pone');
  const [dia, setDia] = useState(86);
  const [s, setS] = useState(0);
  const sol = puestaIbiza(dia), plan = [
    { m: cinco(sol - 110), que: 'Ceremonia', como: 'Con sol, pero ya de lado. Nadie guiña los ojos.' },
    { m: cinco(sol - 60), que: 'Cóctel', como: 'Música bajita y copas. El sol va bajando solo.' },
    { m: cinco(sol - 20), que: 'Los dos, a las rocas', como: 'Quince minutos de fotos. No hay segunda toma.' },
    { m: sol, que: 'Se pone el sol', como: 'Una canción, la vuestra, y nadie habla por el micro.' },
    { m: cinco(sol + 30), que: 'Cena', como: 'Con luces ya encendidas: en media hora no se ve el plato.' },
    { m: cinco(sol + 150), que: 'Baile', como: 'Mira a qué hora hay que bajar el volumen ahí fuera.' },
  ];
  useEffect(() => {
    if (!suena) { setS(0); return; }
    const id = setInterval(() => {
      const x = Math.min(TARDE, segundos()); setS(x);
      volumen('mar', x < 9 ? .9 : .3); volumen('club', x < 9.5 ? 0 : .9);
    }, 100);
    return () => clearInterval(id);
  }, [suena, segundos, volumen]);
  const paso = suena ? Math.min(5, Math.floor(s / 2)) : -1;
  const luz = suena ? 1.15 - .75 * Math.max(0, Math.min(1, (s - 4) / 6)) : 1;
  const fecha = new Date(INICIO + dia * DIA).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const am = { background: '#FFD84D', color: '#161412' };
  return (
    <MarcoPieza zona={zona} color="#9A3412" foto="djibi-mar" alt="Puesta de sol sobre el mar en San Antonio, Ibiza, con rocas en primer plano" pos="62% 50%" titulo="A qué hora se pone"
      sobre={<>
        <div className="absolute inset-0" style={{ background: '#101B3B', opacity: Math.max(0, 1 - luz) }} />
        <p className="absolute left-0 bottom-0 px-4 py-2 text-3xl sm:text-6xl font-black tabular-nums" style={am}>{paso >= 0 ? `${reloj(plan[paso].m)} ${plan[paso].que}` : reloj(sol)}</p>
      </>}
      creditos={<>Hora calculada para San Antonio con la fórmula de la {enlace('https://gml.noaa.gov/grad/solcalc/solareqns.PDF', 'NOAA')}; puede bailar un par de minutos. Foto: {enlace('https://commons.wikimedia.org/wiki/File:Ibiza_San_Antonio_sunset_at_Café_del_Mar_asv2023-04_img1.jpg', 'A.Savin')} (licencia FAL), en Wikimedia Commons. Olas de {enlace('https://freesound.org/people/amholma/sounds/376795/', 'amholma')} y club de {enlace('https://freesound.org/s/178016/', 'LampEight')}, en Freesound.</>}>
      <label className="block mt-4">
        <span className="text-lg sm:text-xl leading-snug">Elige el día de la boda: <b className="text-2xl sm:text-3xl" style={{ color: '#FFD84D' }}>{fecha}</b></span>
        <input type="range" min={0} max={212} value={dia} onChange={e => setDia(+e.target.value)} aria-valuetext={`${fecha}, el sol se pone a las ${reloj(sol)}`} className="w-full h-12 mt-2 accent-[#FFD84D]" />
      </label>
      <ol className="mt-2" aria-live="off">
        {plan.map((p, i) => (
          <li key={p.que} className="grid grid-cols-[4.5rem_1fr] gap-3 py-2 px-2 -mx-2" style={{ borderTop: '1px solid rgba(255,255,255,.3)', ...(i === paso ? am : {}) }}>
            <span className="text-xl sm:text-2xl font-black tabular-nums">{reloj(p.m)}</span>
            <span><b className="text-lg">{p.que}</b><span className="block leading-snug">{p.como}</span></span>
          </li>))}
      </ol>
      <button type="button" onClick={() => suena ? callar() : void poner([{ id: 'mar', src: '/sounds/guias/olas-playa.mp3', volumen: .9 }, { id: 'club', src: '/sounds/guias/club-fuera.mp3', volumen: 0 }])} className="self-start flex items-center gap-2 px-6 py-4 mt-4 text-xl font-black" style={{ background: '#fff', color: '#9A3412' }}>{suena ? <><Square aria-hidden /> Parar</> : <><Play aria-hidden /> Ver pasar la tarde</>}</button>
    </MarcoPieza>
  );
}
