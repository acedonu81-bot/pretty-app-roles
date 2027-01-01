import { useEffect, useRef, useState } from 'react';
import { Play, Sparkles, Square, Trash2 } from 'lucide-react';
import MarcoPieza from './MarcoPieza';
import { useMezcla } from './useMezcla';

const enlace = (href: string, t: string) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{t}</a>;
const DURA = 3.871, PASOS = 16, PASO = DURA / PASOS;
const TOCAN = [
  { id: 'vieira-seca', t: 'Vieiras', foto: 'djvig-vieira', pos: '48% 52%', zoom: '230%' },
  { id: 'vieira-aguda', t: 'Roce', foto: 'djvig-vieira', pos: '50% 55%', zoom: '420%' },
  { id: 'pandereta-golpe', t: 'Pandereta', foto: 'djvig-pandereta', pos: '36% 20%', zoom: '420%' },
];
const src = (i: number) => `/sounds/guias/${TOCAN[i].id}.mp3`;
const VACIO = TOCAN.map(() => Array<boolean>(PASOS).fill(false));
const RITMO = ['x..x..x.x..x..x.', '.xx.xx.x.xx.xx.x', '....x.......x.x.'].map(f => [...f].map(c => c === 'x'));

/** Tocas conchas y pandereta encima de una base de DJ; lo que tocas se queda dando vueltas. */
export default function TocaLasVieiras({ articulo }: { articulo: string }) {
  const { zona, poner, callar, segundos, suena, golpe } = useMezcla(articulo, 'toca_vieiras');
  const [notas, setNotas] = useState(VACIO);
  const [paso, setPaso] = useState(-1);
  const viva = useRef(notas); viva.current = notas;
  const puesto = useRef(-1);
  /** Golpes que acabas de dar tú: ya han sonado, no se repiten en esa vuelta. */
  const dados = useRef(new Set<string>());

  useEffect(() => {
    if (!suena) { setPaso(-1); puesto.current = -1; dados.current.clear(); return; }
    const t = setInterval(() => {
      const s = segundos(), hasta = Math.floor((s + 0.14) / PASO);
      if (puesto.current < 0) puesto.current = Math.floor(s / PASO) - (s < 0.05 ? 1 : 0);
      for (let n = puesto.current + 1; n <= hasta; n++) {
        viva.current.forEach((f, i) => { if (f[n % PASOS] && !dados.current.delete(`${i}-${n}`)) void golpe(src(i), 0.8, n * PASO); });
        puesto.current = n;
      }
      setPaso(Math.floor(s / PASO) % PASOS);
    }, 40);
    return () => clearInterval(t);
  }, [suena, segundos, golpe]);

  const arranca = () => poner([{ id: 'base', src: '/sounds/guias/vigo-base.mp3', volumen: 0.75 }]);
  const pon = (i: number, p: number, v?: boolean) => setNotas(n => n.map((f, j) => (j === i ? f.map((x, k) => (k === p ? v ?? !x : x)) : f)));
  const toca = async (i: number) => {
    if (!suena) await arranca();
    void golpe(src(i), 1);
    if (!suena) return;
    const n = Math.round(segundos() / PASO);
    if (!viva.current[i][n % PASOS] && n > puesto.current) dados.current.add(`${i}-${n}`);
    pon(i, n % PASOS, true);
  };
  const total = notas.flat().filter(Boolean).length;
  return (
    <MarcoPieza zona={zona} color="#0F766E" foto="djvig-vieira" alt="Una mano sostiene una concha de vieira junto al mar" pos="50% 50%" titulo="Ponle vieiras a la sesión"
      sobre={<p className="absolute left-0 bottom-0 px-4 py-2 font-black text-2xl sm:text-4xl tabular-nums" style={{ background: '#FFD84D', color: '#161412' }}>{total === 1 ? '1 golpe' : `${total} golpes`}</p>}
      creditos={<>Conchas de {enlace('https://freesound.org/people/renatinhaseguro/sounds/391983/', 'renatinhaseguro')}, pandereta de {enlace('https://freesound.org/people/Manol/sounds/514732/', 'Manol')} y base de {enlace('https://freesound.org/people/Teacoma/sounds/360375/', 'Teacoma')}, en Freesound (CC0). Fotos: {enlace('https://www.pexels.com/photo/woman-hand-holding-scallop-shell-12388947/', 'Pexels')} y {enlace('https://www.pexels.com/photo/a-woman-playing-tambourine-10434980/', 'Pexels')}.</>}>
      <p className="text-lg sm:text-xl leading-snug mt-3">Dos conchas frotadas son percusión en media Galicia. Suelta la base y toca encima: lo que toques se queda sonando.</p>
      <div className="grid grid-cols-3 gap-2 mt-5">
        {TOCAN.map((x, i) => (
          <button key={x.id} type="button" onPointerDown={() => void toca(i)} onKeyDown={e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); void toca(i); } }} className="relative h-28 sm:h-36 overflow-hidden active:scale-95 transition-transform select-none" style={{ touchAction: 'manipulation', backgroundImage: `url(/images/blog/guias/${x.foto}.jpg)`, backgroundSize: x.zoom, backgroundPosition: x.pos }}>
            <span className="absolute inset-x-0 bottom-0 py-1 text-base font-black" style={{ background: '#FFD84D', color: '#161412' }}>{x.t}</span>
          </button>))}
      </div>
      <div className="mt-4 space-y-1.5">
        {TOCAN.map((x, i) => (
          <div key={x.id} className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${PASOS}, minmax(0, 1fr))` }} role="group" aria-label={x.t}>
            {notas[i].map((si, p) => <button key={p} type="button" aria-pressed={si} aria-label={`${x.t}, tiempo ${p + 1}`} onClick={() => pon(i, p)} className="h-7" style={{ background: si ? '#FFD84D' : p % 4 ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.34)', outline: p === paso ? '2px solid #fff' : undefined }} />)}
          </div>))}
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={() => (suena ? callar() : void arranca())} className="flex items-center gap-2 px-5 py-3 text-base font-black" style={{ background: '#FFD84D', color: '#161412' }}>{suena ? <><Square aria-hidden /> Parar</> : <><Play aria-hidden /> Soltar la base</>}</button>
        <button type="button" onClick={() => { setNotas(RITMO); if (!suena) void arranca(); }} className="flex items-center gap-2 px-4 py-3 text-base font-black" style={{ border: '2px solid #fff' }}><Sparkles aria-hidden /> Ponme un ritmo</button>
        <button type="button" onClick={() => setNotas(VACIO)} aria-label="Borrar los golpes" className="px-3 py-3" style={{ visibility: total ? 'visible' : 'hidden' }}><Trash2 aria-hidden /></button>
      </div>
      <div aria-live="polite" className="min-h-[6.5rem] mt-5">
        <p className="text-2xl font-black" style={{ color: '#FFD84D' }}>{!total ? 'La base va sola' : total <= 20 ? 'Ya suena a Vigo' : 'Demasiadas manos'}</p>
        <p className="text-lg leading-snug font-bold mt-1">{!total ? 'Suena igual aquí que en cualquier sitio. Falta alguien de la mesa siete.' : total <= 20 ? 'Con un micro abierto, tu tía con dos conchas entra en la sesión y la gente se vuelve loca.' : 'Cuando todo el mundo toca a la vez, el DJ baja el micro. Quita unas cuantas.'}</p>
      </div>
    </MarcoPieza>
  );
}
